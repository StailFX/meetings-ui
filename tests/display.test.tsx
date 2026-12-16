import { useRef, useState } from 'react';
import { act, render, screen } from '@testing-library/react';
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
  toneForPercent,
  transition,
  useToast,
  motion,
  tokens,
} from '../src';

describe('tokens', () => {
  it('pine, светлый фон, pageTitle и motion токены/transition', () => {
    expect(tokens.color.pine).toBe('#103f36');
    expect(tokens.color.bg).toBe('#f4f6f2');
    expect(tokens.font.pageTitle).toBe('clamp(26px, 2.5vw, 32px)');
    expect(motion.press).toBe('80ms');
    expect(motion.hover).toBe('120ms');
    expect(motion.route).toBe('180ms');
    expect(motion.ms).toEqual({ fast: 160, base: 240, slow: 320 });
    expect(motion.easing).toBe('cubic-bezier(0.2, 0, 0, 1)');
    expect(transition('transform', 'press')).toBe('transform 80ms cubic-bezier(0.2, 0, 0, 1)');
    expect(transition(['background-color', 'color'], 'hover')).toBe(
      'background-color 120ms cubic-bezier(0.2, 0, 0, 1), color 120ms cubic-bezier(0.2, 0, 0, 1)',
    );
    expect(transition('opacity', 'route')).toBe('opacity 180ms cubic-bezier(0.2, 0, 0, 1)');
  });
});

describe('Spinner', () => {
  it('поддерживает a11y-режимы и отключает анимацию при prefers-reduced-motion: reduce', () => {
    const { container, rerender } = render(<Spinner size={20} />);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).toHaveStyle({ width: '20px', height: '20px' });

    const cssText = Array.from(document.querySelectorAll('style[data-emotion]'))
      .flatMap((node) => {
        const sheet = (node as HTMLStyleElement).sheet;
        const rules = sheet ? Array.from(sheet.cssRules).map((r) => r.cssText) : [];
        return node.textContent ? [...rules, node.textContent] : rules;
      })
      .join('\n');
    const spinnerClass = Array.from(el.classList).find((name) => name.startsWith('css-'));
    expect(spinnerClass).toBeDefined();
    expect(cssText).toMatch(
      new RegExp(`@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)[\\s\\S]*?\\.${spinnerClass}[^{]*\\{[^}]*animation:\\s*none\\s*!important`),
    );

    rerender(<Spinner size={18} label="Загружаем" />);
    const status = screen.getByRole('status', { name: 'Загружаем' });
    expect(status).not.toHaveAttribute('aria-hidden');
    expect(status).toHaveStyle({ width: '18px', height: '18px' });
  });
});

describe('ProgressBar / Meter', () => {
  it('uses the true fill fraction and keeps a stable track when the value changes', () => {
    const { rerender } = render(<ProgressBar label="Запись" value={1} max={4} />);
    const track = screen.getByRole('progressbar');
    expect(track.firstElementChild).toHaveStyle({ transform: 'scaleX(0.25)' });
    rerender(<ProgressBar label="Запись" value={5} max={4} />);
    expect(track.firstElementChild).toHaveStyle({ transform: 'scaleX(1)' });
    rerender(<ProgressBar label="Запись" value={0} />);
    expect(track.firstElementChild).toHaveStyle({ transform: 'scaleX(0)' });
  });
  it('progressbar: aria-value*, подпись', () => {
    render(<ProgressBar label="Загрузка" value={40} />);
    const bar = screen.getByRole('progressbar', { name: 'Загрузка' });
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuetext', '40%');
    expect(bar).toHaveStyle({ height: '12px' });
  });

  it('неопределённый прогресс без aria-valuenow', () => {
    render(<ProgressBar aria-label="Ждём" />);
    const bar = screen.getByRole('progressbar', { name: 'Ждём' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('aria-busy', 'true');
  });

  it('meter: цвет по порогам 75/90%', () => {
    expect(toneForPercent(74.9)).toBe('pine');
    expect(toneForPercent(75)).toBe('amber');
    expect(toneForPercent(90)).toBe('coral');
    const { container, rerender } = render(<Meter label="Встречи" value={8} max={10} valueText="8 из 10" />);
    expect(screen.getByRole('meter', { name: 'Встречи' })).toHaveAttribute('aria-valuetext', '8 из 10');
    expect(container.firstChild).toHaveAttribute('data-tone', 'amber');
    rerender(<Meter label="Встречи" value={10} max={10} />);
    expect(container.firstChild).toHaveAttribute('data-tone', 'coral');
    rerender(<Meter label="Встречи" value={3} max={10} />);
    expect(container.firstChild).toHaveAttribute('data-tone', 'pine');
    rerender(<Meter label="Встречи" value={30} max={10} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '10');
  });
});

describe('Disclosure', () => {
  it('кнопка с aria-expanded/aria-controls; панель inert, пока закрыта; без details', async () => {
    const onOpenChange = jest.fn();
    const { container } = render(
      <Disclosure summary="Подробнее" onOpenChange={onOpenChange}>
        <a href="#x">Ссылка внутри</a>
      </Disclosure>,
    );
    expect(container.querySelector('details')).toBeNull();
    const btn = screen.getByRole('button', { name: 'Подробнее' });
    const panel = document.getElementById(btn.getAttribute('aria-controls')!)!;
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(panel).toHaveAttribute('inert');
    expect(panel).toHaveAttribute('data-open', 'false');
    btn.focus();
    await userEvent.keyboard('{Enter}');
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(panel).not.toHaveAttribute('inert');
    expect(screen.getByRole('region', { name: 'Подробнее' })).toBe(panel);
    await userEvent.keyboard(' ');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('controlled, defaultOpen, disabled, headingLevel', async () => {
    const { rerender } = render(
      <Disclosure summary="S" open={false} headingLevel={3}>
        x
      </Disclosure>,
    );
    expect(screen.getByRole('heading', { level: 3 })).toContainElement(screen.getByRole('button'));
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
    rerender(
      <Disclosure summary="S" defaultOpen disabled>
        x
      </Disclosure>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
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
    const [a, b, , d] = screen.getAllByRole('tab');
    expect(a).toHaveAttribute('aria-selected', 'true');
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
    const [a, b] = screen.getAllByRole('tab');
    a.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(b).toHaveFocus();
    expect(b).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard('{Enter}');
    expect(b).toHaveAttribute('aria-selected', 'true');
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
    const tabs = screen.getAllByRole('tab');
    expect(tabs[2]).toBeDisabled();
    expect(tabs[2]).toHaveAttribute('tabindex', '-1');
    expect(tabs[0]).toHaveAttribute('tabindex', '0');
    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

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
    const updated = screen.getAllByRole('tab');
    expect(updated[0]).toHaveAttribute('tabindex', '-1');
    expect(updated[1]).toHaveAttribute('tabindex', '0');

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
    const afterRemove = screen.getAllByRole('tab');
    expect(afterRemove[0]).toHaveAttribute('tabindex', '0');
    expect(afterRemove[1]).toHaveAttribute('tabindex', '-1');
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
    expect(document.body.style.overflow).toBe('hidden');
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
    expect(document.body.style.overflow).toBe('');
  });

  it('кнопка «Закрыть»', async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Открыть' }));
    await userEvent.click(screen.getByRole('button', { name: 'Закрыть' }));
    expect(screen.queryByRole('dialog')).toBeNull();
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
    const closes = screen.getAllByRole('button', { name: 'Закрыть уведомление' });
    await userEvent.click(closes[0]);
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
});

describe('Skeleton, EmptyState, ErrorState', () => {
  it('Skeleton резервирует высоту и скрыт от a11y', () => {
    const { container } = render(<Skeleton height={120} width={300} />);
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).toHaveStyle({ height: '120px', width: '300px' });
    const { container: c2 } = render(<Skeleton height={14} lines={3} />);
    expect((c2.firstChild as HTMLElement).children).toHaveLength(3);
  });

  it('EmptyState', () => {
    render(<EmptyState title="Поручений нет" description="Разберите встречу" action={<Button>Разобрать</Button>} />);
    expect(screen.getByRole('heading', { name: 'Поручений нет' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Разобрать' })).toBeInTheDocument();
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

it('uses one decorative mark on light and dark brand surfaces', () => {
  const view = render(<ReplicaMark size={36} />);
  const mark = view.container.querySelector('svg')!;
  expect(mark).toHaveAttribute('aria-hidden', 'true');
  expect(mark).toHaveAttribute('width', '36');
  const shape = mark.innerHTML;
  view.rerender(<ReplicaMark inverted size={30} />);
  expect(view.container.querySelector('svg')!.innerHTML).toBe(shape);
});
