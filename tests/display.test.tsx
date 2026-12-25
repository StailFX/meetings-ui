import { useRef, useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Button,
  Dialog,
  ConfirmDialog,
  ReplicaMark,
  Select,
  Disclosure,
  EmptyState,
  ErrorState,
  Meter,
  ProgressBar,
  Skeleton,
  Spinner,
  Tabs,
  ToastProvider,
  useToast,
  toneForPercent,
} from '../src';

describe('Spinner', () => {
  it('announces loading only when the caller provides a label', () => {
    const { rerender } = render(<Spinner />);
    expect(screen.queryByRole('status')).toBeNull();
    rerender(<Spinner label="Загружаем" />);
    expect(screen.getByRole('status', { name: 'Загружаем' })).toBeVisible();
  });
});

describe('ProgressBar / Meter', () => {
  it('changes tone at the warning and danger boundaries', () => {
    expect(toneForPercent(74.9)).toBe('pine');
    expect(toneForPercent(75)).toBe('amber');
    expect(toneForPercent(90)).toBe('coral');
  });

  it('announces aria-value* bounds, percentage changes, and clamps values outside the range', () => {
    const { rerender } = render(<ProgressBar label="Запись" value={1} max={4} />);
    const progress = () => screen.getByRole('progressbar', { name: 'Запись' });
    expect(progress()).toHaveAttribute('aria-valuenow', '1');
    expect(progress()).toHaveAttribute('aria-valuemin', '0');
    expect(progress()).toHaveAttribute('aria-valuemax', '4');
    expect(progress()).toHaveAttribute('aria-valuetext', '25%');
    rerender(<ProgressBar label="Запись" value={5} max={4} />);
    expect(progress()).toHaveAttribute('aria-valuetext', '100%');
    rerender(<ProgressBar label="Запись" value={-1} max={4} />);
    expect(progress()).toHaveAttribute('aria-valuetext', '0%');
  });

  it('неопределённый прогресс без aria-valuenow', () => {
    render(<ProgressBar aria-label="Ждём" />);
    const bar = screen.getByRole('progressbar', { name: 'Ждём' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('aria-busy', 'true');
  });

  it('meter показывает подпись и обновляет процент при изменении числа встреч', () => {
    const { rerender } = render(<Meter label="Встречи" value={8} max={10} valueText="8 из 10" />);
    expect(screen.getByRole('meter', { name: 'Встречи' })).toHaveAttribute('aria-valuetext', '8 из 10');
    expect(screen.getByText('8 из 10')).toBeVisible();
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '8');
    rerender(<Meter label="Встречи" value={10} max={10} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '10');
    rerender(<Meter label="Встречи" value={3} max={10} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '3');
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '30%');
    expect(screen.getByText('30%')).toBeVisible();
    rerender(<Meter label="Встречи" value={30} max={10} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '100%');
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '10');
  });
});

describe('Disclosure', () => {
  it('ссылка в панели доступна только после раскрытия с клавиатуры', async () => {
    const onOpenChange = jest.fn();
    render(
      <Disclosure summary="Подробнее" onOpenChange={onOpenChange}>
        <a href="#x">Ссылка внутри</a>
      </Disclosure>,
    );
    const btn = screen.getByRole('button', { name: 'Подробнее' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Ссылка внутри' })).toBeNull();
    btn.focus();
    await userEvent.keyboard('{Enter}');
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('region', { name: 'Подробнее' });
    expect(btn).toHaveAttribute('aria-controls', panel.id);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Ссылка внутри' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('link', { name: 'Ссылка внутри' })).toBeNull();
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('controlled, defaultOpen, disabled, headingLevel и fieldset disabled', async () => {
    const { rerender, unmount } = render(
      <Disclosure summary="S" open={false} headingLevel={3}>
        x
      </Disclosure>,
    );
    expect(screen.getByRole('heading', { level: 3 })).toContainElement(screen.getByRole('button'));
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    rerender(
      <Disclosure summary="S" open headingLevel={3}>
        x
      </Disclosure>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    unmount();

    render(
      <fieldset disabled>
        <Disclosure summary="S2" defaultOpen>
          x
        </Disclosure>
      </fieldset>,
    );
    const btn = screen.getByRole('button', { name: 'S2' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Tabs', () => {
  const items = [
    { value: 'a', label: 'Протокол', content: 'Панель A' },
    { value: 'b', label: 'Поручения', content: 'Панель B', badge: 3 },
    { value: 'c', label: 'Архив', content: 'Панель C', disabled: true },
    { value: 'd', label: 'Вопросы', content: 'Панель D' },
  ];

  it('ARIA и roving tabindex; стрелки активируют, disabled пропускается, Home/End', async () => {
    const onChange = jest.fn();
    render(<Tabs aria-label="Разделы" items={items} onChange={onChange} />);
    expect(screen.getByRole('tablist', { name: 'Разделы' })).toBeInTheDocument();
    const a = screen.getByRole('tab', { name: 'Протокол' });
    const b = screen.getByRole('tab', { name: /Поручения/ });
    const d = screen.getByRole('tab', { name: 'Вопросы' });
    expect(a).toHaveAttribute('aria-selected', 'true');
    expect(a).toHaveAttribute('aria-controls');
    expect(b).not.toHaveAttribute('aria-controls');
    expect(a).toHaveAttribute('tabindex', '0');
    expect(b).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tabpanel', { name: 'Протокол' })).toHaveTextContent('Панель A');
    await userEvent.tab();
    expect(a).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(b).toHaveFocus();
    expect(b).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(d).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(a).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(d).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(a).toHaveFocus();
    expect(onChange.mock.calls.map((c) => c[0])).toEqual(['b', 'd', 'a', 'd', 'a']);
  });

  it('manual activation: стрелки только двигают фокус', async () => {
    render(<Tabs items={items} activation="manual" />);
    const a = screen.getByRole('tab', { name: 'Протокол' });
    const b = screen.getByRole('tab', { name: /Поручения/ });
    a.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(b).toHaveFocus();
    expect(b).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel', { name: 'Протокол' })).toHaveTextContent('Панель A');
    await userEvent.keyboard('{Enter}');
    expect(b).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: /Поручения/ })).toHaveTextContent('Панель B');
  });

  it('controlled', async () => {
    function C() {
      const [v, setV] = useState('d');
      return <Tabs items={items} value={v} onChange={setV} />;
    }
    render(<C />);
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Панель D');
    await userEvent.click(screen.getByRole('tab', { name: /Поручения/ }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Панель B');
  });

  it('сохраняет достижимость с клавиатуры, если активная вкладка disabled или удалена', async () => {
    const { rerender } = render(<Tabs aria-label="Разделы" items={items} value="c" />);
    expect(screen.getByRole('tab', { name: 'Архив' })).toBeDisabled();
    expect(screen.getByRole('tab', { name: 'Архив' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: 'Протокол' })).toHaveAttribute('tabindex', '0');
    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'Протокол' })).toHaveFocus();

    rerender(
      <Tabs
        aria-label="Разделы"
        items={[
          { value: 'a', label: 'Протокол', content: 'Панель A', disabled: true },
          { value: 'b', label: 'Поручения', content: 'Панель B' },
        ]}
        value="a"
      />,
    );
    expect(screen.getByRole('tab', { name: 'Протокол' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: 'Поручения' })).toHaveAttribute('tabindex', '0');

    rerender(
      <Tabs
        aria-label="Разделы"
        items={[
          { value: 'b', label: 'Поручения', content: 'Панель B' },
          { value: 'd', label: 'Вопросы', content: 'Панель D' },
        ]}
        value="removed"
      />,
    );
    expect(screen.getByRole('tab', { name: 'Поручения' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Вопросы' })).toHaveAttribute('tabindex', '-1');
  });
});

describe('Dialog', () => {
  function Demo({ onClose = () => undefined }: { onClose?: () => void }) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLButtonElement>(null);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Открыть
        </button>
        <Dialog
          open={open}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
          title="Удалить встречу?"
          description="Действие нельзя отменить"
          initialFocusRef={ref}
          footer={
            <>
              <Button ref={ref} variant="secondary" onClick={() => setOpen(false)}>
                Отмена
              </Button>
              <Button variant="danger">Удалить</Button>
            </>
          }
        />
      </>
    );
  }

  it('role=dialog, aria-modal, имя/описание, начальный фокус, focus trap, Esc и возврат фокуса', async () => {
    const onClose = jest.fn();
    render(<Demo onClose={onClose} />);
    const opener = screen.getByRole('button', { name: 'Открыть' });
    await userEvent.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'Удалить встречу?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription('Действие нельзя отменить');
    expect(screen.getByRole('button', { name: 'Отмена' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Удалить' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Удалить' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('кнопка «Закрыть»', async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    await userEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('focus trap пропускает inert, hidden, display:none, visibility:hidden и fieldset[disabled]', async () => {
    render(
      <Dialog open title="Фильтрация фокуса" onClose={() => undefined}>
        <div {...({ inert: '' } as Record<string, string>)}>
          <button type="button">Первый в inert</button>
        </div>
        <button type="button">Первый</button>
        <div {...({ inert: '' } as Record<string, string>)}>
          <button type="button">В inert</button>
        </div>
        <button type="button" hidden>
          Скрыт hidden
        </button>
        <div style={{ display: 'none' }}>
          <button type="button">В display none</button>
        </div>
        <button type="button" style={{ visibility: 'hidden' }}>
          Скрыт visibility
        </button>
        <fieldset disabled>
          <button type="button">В disabled fieldset</button>
        </fieldset>
        <button type="button">Последний</button>
      </Dialog>,
    );
    expect(screen.getByRole('button', { name: 'Первый' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Последний' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Закрыть' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Первый' })).toHaveFocus();
  });

  it('вложенные диалоги: Escape закрывает только верхний и сохраняет блокировку прокрутки body', async () => {
    function Nested() {
      const [outer, setOuter] = useState(true);
      const [inner, setInner] = useState(true);
      return (
        <Dialog open={outer} onClose={() => setOuter(false)} title="Внешний">
          <button type="button" onClick={() => setInner(true)}>
            Внутренняя кнопка
          </button>
          <Dialog open={inner} onClose={() => setInner(false)} title="Внутренний">
            <button type="button">ОК</button>
          </Dialog>
        </Dialog>
      );
    }
    render(<Nested />);
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('dialog', { name: 'Внешний' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Внутренний' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Внутренний' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Внешний' })).toBeInTheDocument();
    expect(document.body.style.overflow).toBe('hidden');

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Внешний' })).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('не закрывается при выделении текста с выходом на подложку, закрывается прямым кликом и поддерживает portalContainer', async () => {
    const portal = document.createElement('div');
    document.body.appendChild(portal);
    const onClose = jest.fn();
    try {
      render(
        <Dialog open onClose={onClose} title="Подложка" portalContainer={portal}>
          <p>Текст</p>
        </Dialog>,
      );
      const dialog = within(portal).getByRole('dialog', { name: 'Подложка' });
      const backdrop = dialog.parentElement!;

      // Перетаскивание из панели на подложку не должно закрывать диалог
      fireEvent.mouseDown(dialog);
      fireEvent.mouseUp(backdrop);
      fireEvent.click(backdrop);
      expect(onClose).not.toHaveBeenCalled();

      // Прямой клик по подложке закрывает диалог
      fireEvent.mouseDown(backdrop);
      fireEvent.mouseUp(backdrop);
      fireEvent.click(backdrop);
      expect(onClose).toHaveBeenCalledTimes(1);
    } finally {
      portal.remove();
    }
  });

  it('фокус-трап пропускает элементы с tabIndex=-1, включая неактивные вкладки Tabs', async () => {
    render(
      <Dialog open title="С вкладками" onClose={() => undefined}>
        <Tabs
          aria-label="Разделы диалога"
          items={[
            { value: 'a', label: 'Первая', content: <button type="button">Внутри</button> },
            { value: 'b', label: 'Вторая', content: <span>Панель 2</span> },
          ]}
        />
        <button type="button" tabIndex={-1}>
          Программный фокус
        </button>
      </Dialog>,
    );
    const closeBtn = screen.getByRole('button', { name: 'Закрыть' });
    const firstTab = screen.getByRole('tab', { name: 'Первая' });
    const secondTab = screen.getByRole('tab', { name: 'Вторая' });
    const insideBtn = screen.getByRole('button', { name: 'Внутри' });
    const negBtn = screen.getByRole('button', { name: 'Программный фокус' });

    expect(secondTab).toHaveAttribute('tabindex', '-1');
    const tabPanel = screen.getByRole('tabpanel');
    closeBtn.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(firstTab).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(tabPanel).toHaveFocus();
    expect(secondTab).not.toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(insideBtn).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeBtn).toHaveFocus();
    expect(negBtn).not.toHaveFocus();
  });
});

describe('Toast', () => {
  function Trigger() {
    const toast = useToast();
    return (
      <>
        <button type="button" onClick={() => toast.success('Сохранено', 'Протокол опубликован')}>
          ok
        </button>
        <button type="button" onClick={() => toast.error('Ошибка')}>
          err
        </button>
        <button type="button" onClick={() => toast.warning('Внимание', 'Проверьте дату')}>
          warn
        </button>
        <button type="button" onClick={() => toast.show({ id: 'shared', title: 'Обновление 1', duration: 1000 })}>
          same1
        </button>
        <button type="button" onClick={() => toast.show({ id: 'shared', title: 'Обновление 2', duration: 1000 })}>
          same2
        </button>
        <button type="button" onClick={() => toast.show({ title: 'Пауза', duration: 1000 })}>
          short
        </button>
      </>
    );
  }

  it('status для обычных, alert для ошибок, закрытие кнопкой', async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'ok' }));
    expect(screen.getByRole('status')).toHaveTextContent('СохраненоПротокол опубликован');
    await userEvent.click(screen.getByRole('button', { name: 'err' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ошибка');
    await userEvent.click(within(screen.getByRole('status')).getByRole('button', { name: 'Закрыть уведомление' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ошибка');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('автоскрытие по duration', async () => {
    jest.useFakeTimers();
    try {
      render(
        <ToastProvider>
          <Trigger />
        </ToastProvider>,
      );
      act(() => {
        screen.getByRole('button', { name: 'short' }).click();
      });
      expect(screen.getByRole('status')).toHaveTextContent('Пауза');
      act(() => {
        jest.advanceTimersByTime(1100);
      });
      expect(screen.queryByRole('status')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('useToast без провайдера бросает понятную ошибку', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Trigger />)).toThrow(/ToastProvider/);
    spy.mockRestore();
  });

  it('warning() показывает предупреждение, а повторный show с тем же id сбрасывает таймер', () => {
    jest.useFakeTimers();
    const portal = document.createElement('div');
    document.body.appendChild(portal);
    try {
      render(
        <ToastProvider portalContainer={portal}>
          <Trigger />
        </ToastProvider>,
      );
      act(() => {
        screen.getByRole('button', { name: 'warn' }).click();
      });
      const warn = within(portal).getByRole('status');
      expect(warn).toHaveAttribute('data-tone', 'warning');
      expect(warn).toHaveTextContent('ВниманиеПроверьте дату');

      act(() => {
        screen.getByRole('button', { name: 'same1' }).click();
      });
      act(() => {
        jest.advanceTimersByTime(700);
      });
      act(() => {
        screen.getByRole('button', { name: 'same2' }).click();
      });
      act(() => {
        jest.advanceTimersByTime(600);
      });
      // После обновления прошло 600 мс из новых 1000 мс — уведомление ещё видно
      expect(within(portal).getByText('Обновление 2')).toBeInTheDocument();
      act(() => {
        jest.advanceTimersByTime(500);
      });
      expect(within(portal).queryByText('Обновление 2')).toBeNull();
    } finally {
      portal.remove();
      jest.useRealTimers();
    }
  });

  it('пауза по hover и focus отслеживается раздельно и не сбрасывается при переходе фокуса внутри тоста', () => {
    jest.useFakeTimers();
    try {
      function ActionToast() {
        const toast = useToast();
        return (
          <button
            type="button"
            onClick={() => toast.show({ title: 'С действием', duration: 1000, action: { label: 'Отменить', onClick: () => undefined } })}
          >
            action
          </button>
        );
      }
      render(
        <ToastProvider>
          <ActionToast />
        </ToastProvider>,
      );
      act(() => {
        screen.getByRole('button', { name: 'action' }).click();
      });
      const item = screen.getByRole('status');
      const actionBtn = within(item).getByRole('button', { name: 'Отменить' });
      const closeBtn = within(item).getByRole('button', { name: 'Закрыть уведомление' });

      fireEvent.mouseEnter(item);
      fireEvent.focus(actionBtn);
      fireEvent.mouseLeave(item);
      // Фокус ещё внутри тоста — таймер остаётся на паузе
      act(() => {
        jest.advanceTimersByTime(1500);
      });
      expect(screen.getByRole('status')).toBeInTheDocument();

      // Переход фокуса между кнопками внутри тоста не снимает паузу
      fireEvent.blur(actionBtn, { relatedTarget: closeBtn });
      act(() => {
        jest.advanceTimersByTime(1500);
      });
      expect(screen.getByRole('status')).toBeInTheDocument();

      // Уход фокуса наружу возобновляет таймер
      fireEvent.blur(closeBtn, { relatedTarget: document.body });
      act(() => {
        jest.advanceTimersByTime(1100);
      });
      expect(screen.queryByRole('status')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('Skeleton, EmptyState, ErrorState', () => {
  it.each([1, 3])('Skeleton with %i lines leaves the loading announcement to its host', lines => {
    const { container } = render(<div role="status">Загружаем встречи<Skeleton height={14} lines={lines} /></div>);
    expect(container.querySelector('[aria-hidden="true"]')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(/^Загружаем встречи$/);
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('EmptyState показывает заголовок, описание и действие, и корректно скрывает опциональные поля', () => {
    const { rerender } = render(<EmptyState title="Поручений нет" description="Разберите встречу" action={<Button>Разобрать</Button>} />);
    expect(screen.getByRole('heading', { name: 'Поручений нет' })).toBeInTheDocument();
    expect(screen.getByText('Разберите встречу')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Разобрать' })).toBeInTheDocument();
    rerender(<EmptyState title="Пусто" />);
    expect(screen.getByRole('heading', { name: 'Пусто' })).toBeInTheDocument();
    expect(screen.queryByText('Разберите встречу')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('ErrorState: role=alert и «Повторить»', async () => {
    const onRetry = jest.fn();
    const { rerender } = render(<ErrorState onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось загрузить данные');
    await userEvent.click(screen.getByRole('button', { name: 'Повторить' }));
    expect(onRetry).toHaveBeenCalled();
    rerender(<ErrorState onRetry={onRetry} retrying />);
    expect(screen.getByRole('button', { name: /Повторить/ })).toHaveAttribute('aria-busy', 'true');
  });
});

it('Escape dismisses the active menu before dismissing its dialog', async () => {
  const close = jest.fn();
  render(<Dialog open title="Назначение" onClose={close}>
    <Select label="Кому" options={[{ value: 'a', label: 'Анна' }]} />
  </Dialog>);
  await userEvent.click(screen.getByRole('combobox'));
  await userEvent.keyboard('{Escape}');
  expect(screen.queryByRole('listbox')).toBeNull();
  expect(close).not.toHaveBeenCalled();
  await userEvent.keyboard('{Escape}');
  expect(close).toHaveBeenCalledTimes(1);
});

it('destructive confirmations start on the safe action and never submit on cancellation', async () => {
  const confirm = jest.fn();
  const close = jest.fn();
  render(<ConfirmDialog open title="Выйти?" confirmLabel="Выйти" onClose={close} onConfirm={confirm} />);
  expect(screen.getByRole('alertdialog')).toHaveAccessibleName('Выйти?');
  expect(screen.getByRole('button', { name: 'Отмена' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(close).toHaveBeenCalledTimes(1);
  expect(confirm).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Выйти' }));
  expect(confirm).toHaveBeenCalledTimes(1);
});

it('the mark stays decorative so the home link keeps its accessible name', async () => {
  render(<a href="/"><ReplicaMark />Реплика</a>);
  await userEvent.tab();
  const home = screen.getByRole('link', { name: 'Реплика' });
  expect(home).toHaveFocus();
  expect(home.querySelector('[aria-hidden="true"]')).toBeVisible();
  expect(screen.queryByRole('img')).toBeNull();
});
