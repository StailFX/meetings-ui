import { useRef, useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, DatePicker, Select, type SelectOption } from '../src';
import { useOutsideClick } from '../src/utils';

const options: SelectOption[] = [
  { value: 'live', label: 'GigaChat' },
  { value: 'manual', label: 'Вручную' },
  { value: 'mock', label: 'Демо', disabled: true },
  { value: 'mixed', label: 'Гибридный' },
];

describe('Select', () => {
  it('ARIA: combobox + listbox, label по aria-labelledby', async () => {
    render(<Select label="Способ разбора" options={options} />);
    const cb = screen.getByRole('combobox', { name: 'Способ разбора' });
    expect(cb).toHaveAttribute('aria-haspopup', 'listbox');
    expect(cb).toHaveAttribute('aria-expanded', 'false');
    expect(cb).not.toHaveAttribute('aria-controls');
    await userEvent.click(cb);
    expect(cb).toHaveAttribute('aria-expanded', 'true');
    const lb = screen.getByRole('listbox', { name: 'Способ разбора' });
    expect(cb).toHaveAttribute('aria-controls', lb.id);
    expect(within(lb).getByRole('option', { name: 'GigaChat' })).toBeVisible();
    expect(within(lb).getByRole('option', { name: 'Демо' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('клавиатура: стрелки пропускают disabled, Enter выбирает, фокус остаётся', async () => {
    const onChange = jest.fn();
    render(<Select label="Способ" options={options} onChange={onChange} />);
    const cb = screen.getByRole('combobox');
    cb.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'GigaChat' }).id);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Гибридный' }).id);
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('mixed');
    expect(cb).toHaveTextContent('Гибридный');
    expect(cb).toHaveAttribute('aria-expanded', 'false');
    expect(cb).toHaveFocus();
  });

  it('Home/End, Escape не меняет значение, Space открывает', async () => {
    const onChange = jest.fn();
    render(<Select label="С" options={options} defaultValue="manual" onChange={onChange} />);
    const cb = screen.getByRole('combobox');
    cb.focus();
    await userEvent.keyboard(' ');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Вручную' }).id);
    expect(screen.getByRole('option', { name: 'Вручную' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{End}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Гибридный' }).id);
    await userEvent.keyboard('{Home}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'GigaChat' }).id);
    await userEvent.keyboard('{Escape}');
    expect(cb).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).not.toHaveBeenCalled();
    expect(cb).toHaveTextContent('Вручную');
  });

  it('type-ahead по первой букве', async () => {
    render(<Select label="С" options={options} />);
    const cb = screen.getByRole('combobox');
    cb.focus();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('в');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Вручную' }).id);
    await userEvent.keyboard('{Escape}г');
    expect(cb).toHaveAttribute('aria-expanded', 'true');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Гибридный' }).id);
  });

  it('клик по варианту; клик по disabled ничего не делает', async () => {
    const onChange = jest.fn();
    render(<Select label="С" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Демо' }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('option', { name: 'Вручную' }));
    expect(onChange).toHaveBeenCalledWith('manual');
  });

  it('controlled: значение задаёт родитель', async () => {
    function C() {
      const [v, setV] = useState<string | null>('live');
      return (
        <>
          <form aria-label="Разбор">
            <Select label="С" name="mode" options={options} value={v} onChange={setV} />
          </form>
        </>
      );
    }
    render(<C />);
    const cb = screen.getByRole('combobox');
    cb.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Разбор' });
    expect(new FormData(form).get('mode')).toBe('manual');
    expect(cb).toHaveTextContent('Вручную');
  });

  it('disabled: не фокусируется, не открывается и не попадает в FormData', async () => {
    render(
      <form aria-label="Отключённый селект">
        <Select label="С" options={options} disabled name="mode" defaultValue="live" />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Отключённый селект' });
    const cb = screen.getByRole('combobox');
    expect(cb).toHaveAttribute('aria-disabled', 'true');
    expect(new FormData(form).has('mode')).toBe(false);
    await userEvent.tab();
    expect(cb).not.toHaveFocus();
    await userEvent.click(cb);
    expect(cb).toHaveAttribute('aria-expanded', 'false');
    expect(cb).toHaveTextContent('GigaChat');
  });

  it('если выбранная опция disabled, открывает на первой доступной; PageDown/PageUp перешагивают блоки disabled', async () => {
    const many: SelectOption[] = Array.from({ length: 16 }, (_, i) => ({
      value: `v${i}`,
      label: `Вариант ${i}`,
      disabled: i >= 1 && i <= 11,
    }));
    render(<Select label="Большой" options={many} defaultValue="v3" />);
    const cb = screen.getByRole('combobox');
    await userEvent.click(cb);
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Вариант 0' }).id);
    await userEvent.keyboard('{PageDown}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Вариант 12' }).id);
    await userEvent.keyboard('{PageUp}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Вариант 0' }).id);
  });

  it('error связан через aria-describedby', () => {
    render(<Select label="С" options={options} error="Выберите способ" />);
    const cb = screen.getByRole('combobox');
    expect(cb).toHaveAttribute('aria-invalid', 'true');
    expect(cb).toHaveAccessibleDescription('Выберите способ');
  });
});

it.each([Select, Combobox])('closes the list and blocks selection when disabled mid-interaction', async Control => {
  const onChange = jest.fn();
  const view = render(<Control label="Кому" options={options} onChange={onChange} />);
  const trigger = screen.getByRole('combobox');
  await userEvent.click(trigger);
  expect(screen.getByRole('listbox')).toBeVisible();
  view.rerender(<Control label="Кому" options={options} disabled onChange={onChange} />);
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(onChange).not.toHaveBeenCalled();
  view.rerender(<Control label="Кому" options={options} onChange={onChange} />);
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('does not silently assign a highlighted person on Tab', async () => {
  const onChange = jest.fn();
  render(<Select label="Кому" options={options} onChange={onChange} />);
  await userEvent.click(screen.getByRole('combobox'));
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.tab();
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.queryByRole('listbox')).toBeNull();
});

it('keeps the highlighted choice available for keyboard selection after resize', async () => {
  const onChange = jest.fn();
  render(<Select label="Кому" options={options} onChange={onChange} />);
  const trigger = screen.getByRole('combobox');
  const box = jest.spyOn(trigger, 'getBoundingClientRect');
  box.mockReturnValue({ top: 4, bottom: 48 } as DOMRect);
  await userEvent.click(trigger);
  await userEvent.keyboard('{End}');
  expect(trigger).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Гибридный' }).id);
  box.mockReturnValue({ top: window.innerHeight - 60, bottom: window.innerHeight - 16 } as DOMRect);
  fireEvent(window, new Event('resize'));
  const choice = screen.getByRole('option', { name: 'Гибридный' });
  expect(choice).toBeVisible();
  expect(trigger).toHaveAttribute('aria-activedescendant', choice.id);
  expect(onChange).not.toHaveBeenCalled();
  expect(trigger).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(onChange).toHaveBeenCalledWith('mixed');
  expect(trigger).toHaveTextContent('Гибридный');
  expect(screen.queryByRole('listbox')).toBeNull();
});

describe('Select inside disabled fieldset', () => {
  it('inherits disabled from ancestor fieldset, closes dynamically, and unlocks when enabled', async () => {
    const onChange = jest.fn();
    const view = render(
      <fieldset disabled>
        <Select label="Способ" options={options} onChange={onChange} />
      </fieldset>,
    );
    const cb = screen.getByRole('combobox', { name: 'Способ' });
    expect(cb).toHaveAttribute('aria-disabled', 'true');
    expect(cb).toHaveAttribute('tabindex', '-1');
    await userEvent.click(cb);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();

    view.rerender(
      <fieldset disabled={false}>
        <Select label="Способ" options={options} onChange={onChange} />
      </fieldset>,
    );
    expect(cb).not.toHaveAttribute('aria-disabled');
    expect(cb).toHaveAttribute('tabindex', '0');
    await userEvent.click(cb);
    expect(screen.getByRole('listbox')).toBeVisible();

    view.rerender(
      <fieldset disabled>
        <Select label="Способ" options={options} onChange={onChange} />
      </fieldset>,
    );
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(cb).toHaveAttribute('aria-disabled', 'true');
    expect(cb).toHaveAttribute('tabindex', '-1');
  });

  it('stays enabled inside the first direct legend child, but disabled in a second legend or nested div legend', async () => {
    const onLegendChange = jest.fn();
    const onSecondLegendChange = jest.fn();
    const onWrappedLegendChange = jest.fn();
    render(
      <fieldset disabled>
        <legend>
          <Select label="В первой легенде" options={options} onChange={onLegendChange} />
        </legend>
        <legend>
          <Select label="Во второй легенде" options={options} onChange={onSecondLegendChange} />
        </legend>
        <div>
          <legend>
            <Select label="Внутри div" options={options} onChange={onWrappedLegendChange} />
          </legend>
        </div>
      </fieldset>,
    );
    const first = screen.getByRole('combobox', { name: 'В первой легенде' });
    const second = screen.getByRole('combobox', { name: 'Во второй легенде' });
    const wrapped = screen.getByRole('combobox', { name: 'Внутри div' });

    expect(first).not.toHaveAttribute('aria-disabled');
    expect(first).toHaveAttribute('tabindex', '0');
    await userEvent.click(first);
    await userEvent.click(screen.getByRole('option', { name: 'Вручную' }));
    expect(onLegendChange).toHaveBeenCalledWith('manual');

    expect(second).toHaveAttribute('aria-disabled', 'true');
    expect(second).toHaveAttribute('tabindex', '-1');
    await userEvent.click(second);
    expect(screen.queryByRole('listbox')).toBeNull();

    expect(wrapped).toHaveAttribute('aria-disabled', 'true');
    expect(wrapped).toHaveAttribute('tabindex', '-1');
    await userEvent.click(wrapped);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('closes open Combobox and DatePicker when ancestor fieldset becomes disabled', async () => {
    const view = render(
      <fieldset disabled={false}>
        <Combobox label="Пояс" options={options} />
        <DatePicker label="Срок" today="2026-12-14" />
      </fieldset>,
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Пояс' }));
    expect(screen.getByRole('listbox')).toBeVisible();
    view.rerender(
      <fieldset disabled>
        <Combobox label="Пояс" options={options} />
        <DatePicker label="Срок" today="2026-12-14" />
      </fieldset>,
    );
    expect(screen.queryByRole('listbox')).toBeNull();

    view.rerender(
      <fieldset disabled={false}>
        <Combobox label="Пояс" options={options} />
        <DatePicker label="Срок" today="2026-12-14" />
      </fieldset>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Срок/ }));
    expect(screen.getByRole('dialog')).toBeVisible();
    view.rerender(
      <fieldset disabled>
        <Combobox label="Пояс" options={options} />
        <DatePicker label="Срок" today="2026-12-14" />
      </fieldset>,
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

it('allows selection when the browser refuses the top layer', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'showPopover');
  Object.defineProperty(HTMLElement.prototype, 'showPopover', {
    configurable: true, value: () => { throw new DOMException('inactive', 'InvalidStateError'); },
  });
  try {
    const onChange = jest.fn();
    render(<Select label="Кому" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeVisible();
    await userEvent.click(screen.getByRole('option', {name:'Вручную'}));
    expect(onChange).toHaveBeenCalledWith('manual');
  } finally {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, 'showPopover', descriptor);
    else Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
  }
});

it('useOutsideClick tracks updated refs without stale closures while enabled stays true', () => {
  const onOutside = jest.fn();
  function Harness({ includeSecond }: { includeSecond: boolean }) {
    const first = useRef<HTMLDivElement>(null);
    const second = useRef<HTMLDivElement>(null);
    useOutsideClick(includeSecond ? [first, second] : [first], onOutside, true);
    return (
      <div>
        <div ref={first}>First</div>
        <div ref={second}>Second</div>
        <div>Outside</div>
      </div>
    );
  }
  const { rerender } = render(<Harness includeSecond={false} />);
  fireEvent.mouseDown(screen.getByText('Second'));
  expect(onOutside).toHaveBeenCalledTimes(1);

  rerender(<Harness includeSecond={true} />);
  fireEvent.mouseDown(screen.getByText('Second'));
  expect(onOutside).toHaveBeenCalledTimes(1);

  fireEvent.mouseDown(screen.getByText('Outside'));
  expect(onOutside).toHaveBeenCalledTimes(2);
});
