import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError, ErrorBoundary, FieldError, InlineError, RequestState, getFieldError, stableKey, useMutation, useRequest } from '../src/api';

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((a, b) => {
    resolve = a;
    reject = b;
  });
  return { promise, resolve, reject };
}

describe('useRequest', () => {
  it('отбрасывает устаревший ответ и отменяет прошлый запрос при смене key', async () => {
    const calls: Array<{ id: string; d: ReturnType<typeof deferred<string>>; signal: AbortSignal }> = [];
    function C({ id }: { id: string }) {
      const r = useRequest([id], (signal) => {
        const d = deferred<string>();
        calls.push({ id, d, signal });
        return d.promise;
      });
      return <output>{r.status}:{r.data ?? ''}</output>;
    }
    const { rerender } = render(<C id="a" />);
    rerender(<C id="b" />);
    expect(calls[0].signal.aborted).toBe(true);
    await act(async () => calls[1].d.resolve('B'));
    await act(async () => calls[0].d.resolve('A'));
    expect(screen.getByRole('status')).toHaveTextContent('ready:B');
  });

  it('ошибка → status error, retry повторяет', async () => {
    let n = 0;
    function C() {
      const r = useRequest(['x'], async () => {
        n += 1;
        if (n === 1) throw new ApiError({ kind: 'network' });
        return 'ok';
      });
      return (
        <RequestState status={r.status} error={r.error} onRetry={r.retry} minHeight={120}>
          {() => <p>{r.data}</p>}
        </RequestState>
      );
    }
    render(<C />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Нет связи с сервером');
    expect(screen.queryByText('ok')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    expect(await screen.findByText('ok')).toBeInTheDocument();
  });

  it('enabled=false → idle без запроса', () => {
    const fn = jest.fn(async () => 1);
    function C() {
      const r = useRequest(['x'], fn, { enabled: false });
      return <output>{r.status}</output>;
    }
    render(<C />);
    expect(fn).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('idle');
  });

  it('переподписывается при смене функции subscribe', async () => {
    let triggerA: (() => void) | null = null;
    let triggerB: (() => void) | null = null;
    const unsubA = jest.fn();
    const unsubB = jest.fn();
    const subA = jest.fn((reload: () => void) => {
      triggerA = reload;
      return unsubA;
    });
    const subB = jest.fn((reload: () => void) => {
      triggerB = reload;
      return unsubB;
    });
    const fn = jest.fn(async () => 'ok');
    function C({ subscribe }: { subscribe: (reload: () => void) => () => void }) {
      const r = useRequest(['sub'], fn, { subscribe });
      return <output>{r.status}</output>;
    }
    const { rerender } = render(<C subscribe={subA} />);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('ready'));
    expect(subA).toHaveBeenCalledTimes(1);
    rerender(<C subscribe={subB} />);
    expect(unsubA).toHaveBeenCalledTimes(1);
    expect(subB).toHaveBeenCalledTimes(1);
    expect(triggerA).not.toBeNull();
    await act(async () => triggerB?.());
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('stableKey', () => {
  it('не помечает общие нециклические ссылки как [circular], безопасно обрабатывает циклы и undefined', () => {
    const shared = { x: 1, a: 2 };
    expect(stableKey([shared, shared])).toBe('[{"a":2,"x":1},{"a":2,"x":1}]');

    const cycArr: unknown[] = [1];
    cycArr.push(cycArr);
    expect(stableKey(cycArr)).toBe('[1,"[circular]"]');

    const cycObj: Record<string, unknown> = { k: 1 };
    cycObj.self = cycObj;
    expect(stableKey(cycObj)).toBe('{"k":1,"self":"[circular]"}');

    expect(stableKey(undefined)).toBe('undefined');
  });
});

describe('useMutation', () => {
  it('ref-lock: двойной клик даёт один вызов', async () => {
    const d = deferred<string>();
    const fn = jest.fn(() => d.promise);
    function C() {
      const m = useMutation(fn);
      return (
        <button type="button" onClick={() => void m.run({ a: 1 })}>
          {m.pending ? 'pending' : 'go'}
        </button>
      );
    }
    render(<C />);
    const btn = screen.getByRole('button');
    act(() => {
      btn.click();
      btn.click();
    });
    expect(fn).toHaveBeenCalledTimes(1);
    await act(async () => d.resolve('ok'));
    expect(btn).toHaveTextContent('go');
  });

  it('стабильный requestId при повторе после сетевого сбоя; новый — после успеха', async () => {
    const ids: string[] = [];
    let fail = true;
    let api!: ReturnType<typeof useMutation<{ v: number }, string>>;
    function C() {
      api = useMutation(async (_i: { v: number }, ctx) => {
        ids.push(ctx.requestId);
        if (fail) throw new ApiError({ kind: 'network' });
        return 'ok';
      });
      return null;
    }
    render(<C />);
    await act(async () => void (await api.run({ v: 1 })));
    fail = false;
    await act(async () => void (await api.run({ v: 1 })));
    await act(async () => void (await api.run({ v: 1 })));
    expect(ids[0]).toBe(ids[1]);
    expect(ids[2]).not.toBe(ids[1]);
  });

  it('optimistic + rollback, 409 → onConflict, 422 → fieldErrors', async () => {
    const rollback = jest.fn();
    const onConflict = jest.fn();
    let err: ApiError = new ApiError({ kind: 'conflict', status: 409 });
    function C() {
      const [items, setItems] = useState(['a']);
      const m = useMutation(
        async () => {
          throw err;
        },
        {
          optimistic: (x: string) => {
            setItems((s) => [...s, x]);
            return () => {
              rollback();
              setItems((s) => s.filter((i) => i !== x));
            };
          },
          onConflict,
        },
      );
      return (
        <>
          <button type="button" onClick={() => void m.run('b')}>
            run
          </button>
          <output>{items.join(',')}</output>
          <InlineError error={m.error} />
          <input aria-label="Дата встречи" aria-describedby="date-error"
            aria-invalid={Boolean(getFieldError(m.fieldErrors, 'meetingDate'))} />
          <FieldError id="date-error" name="meetingDate" error={m.error} />
        </>
      );
    }
    render(<C />);
    await userEvent.click(screen.getByRole('button', { name: 'run' }));
    await waitFor(() => expect(onConflict).toHaveBeenCalled());
    expect(rollback).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(/^a$/);
    expect(screen.getByRole('alert')).toHaveTextContent('Данные изменились в другой вкладке');
    err = new ApiError({ kind: 'validation', status: 422, fields: { meetingDate: 'Укажите дату' } });
    await userEvent.click(screen.getByRole('button', { name: 'run' }));
    const date = screen.getByRole('textbox', { name: 'Дата встречи' });
    await waitFor(() => expect(date).toHaveAccessibleDescription('Укажите дату'));
    expect(date).toBeInvalid();
    expect(screen.getByText('Укажите дату')).toHaveAttribute('aria-live', 'polite');
  });

  it('reset() во время выполнения снимает lock и игнорирует устаревшее завершение', async () => {
    const d1 = deferred<string>();
    const d2 = deferred<string>();
    const onSuccess = jest.fn();
    const onError = jest.fn();
    let call = 0;
    let api!: ReturnType<typeof useMutation<string, string>>;
    function C() {
      api = useMutation(
        () => (++call === 1 ? d1.promise : d2.promise),
        { onSuccess, onError },
      );
      return <output>{api.pending ? 'pending' : 'idle'}</output>;
    }
    render(<C />);
    let p1!: Promise<string | undefined>;
    act(() => {
      p1 = api.run('first');
    });
    expect(screen.getByRole('status')).toHaveTextContent('pending');

    act(() => {
      api.reset();
    });
    expect(screen.getByRole('status')).toHaveTextContent('idle');

    let p2!: Promise<string | undefined>;
    act(() => {
      p2 = api.run('second');
    });
    expect(call).toBe(2);
    expect(screen.getByRole('status')).toHaveTextContent('pending');

    // Устаревшее завершение первого запуска не должно ни сбрасывать состояние, ни вызывать колбэки.
    await act(async () => {
      d1.resolve('stale');
      await p1;
    });
    expect(onSuccess).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('pending');

    await act(async () => {
      d2.resolve('fresh');
      await p2;
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSuccess).toHaveBeenCalledWith('fresh', 'second');
    expect(onError).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('idle');
  });
});

describe('RequestState', () => {
  it('в состоянии idle не рендерит aria-busy и скелетон загрузки', () => {
    const { container, rerender } = render(<RequestState status="idle">Контент</RequestState>);
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    expect(screen.queryByText('Загрузка…')).toBeNull();
    expect(screen.queryByText('Контент')).toBeNull();

    rerender(
      <RequestState status="idle" idleFallback={<p>Ожидание выбора</p>}>
        Контент
      </RequestState>,
    );
    expect(screen.getByText('Ожидание выбора')).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();

    rerender(<RequestState status="loading">Контент</RequestState>);
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.getByText('Загрузка…')).toBeInTheDocument();
  });
});

describe('ErrorBoundary', () => {
  it('ловит ошибку рендера, «Повторить» ремоунтит детей', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    let boom = true;
    function Bad() {
      if (boom) throw new Error('render failed');
      return <p>Раздел работает</p>;
    }
    const onError = jest.fn();
    render(
      <ErrorBoundary onError={onError}>
        <Bad />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Раздел не отобразился');
    expect(screen.getByRole('link', { name: 'На главную' })).toHaveAttribute('href', '/');
    expect(onError).toHaveBeenCalled();
    boom = false;
    await userEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    expect(screen.getByText('Раздел работает')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('InlineError не показывает aborted', () => {
    render(<InlineError error={new ApiError({ kind: 'aborted' })} />);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
