import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApiError, ErrorBoundary, FieldError, InlineError, RequestState, getFieldError, useMutation, useRequest } from '../src/api';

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
