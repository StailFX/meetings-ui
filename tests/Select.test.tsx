import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, Select, type SelectOption } from '../src';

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
    await userEvent.click(cb);
    expect(cb).toHaveAttribute('aria-expanded', 'true');
    const lb = screen.getByRole('listbox', { name: 'Способ разбора' });
    expect(cb).toHaveAttribute('aria-controls', lb.id);
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('клавиатура: стрелки пропускают disabled, Enter выбирает, фокус остаётся', async () => {
    const onChange = jest.fn();
    render(<Select label="Способ" options={options} onChange={onChange} />);
    const cb = screen.getByRole('combobox');
    cb.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(cb).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[3].id);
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
          <Select label="С" options={options} value={v} onChange={setV} />
          <span data-testid="v">{v}</span>
        </>
      );
    }
    render(<C />);
    const cb = screen.getByRole('combobox');
    cb.focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByTestId('v')).toHaveTextContent('manual');
    expect(cb).toHaveTextContent('Вручную');
  });

  it('disabled: не фокусируется и не открывается', async () => {
    render(<Select label="С" options={options} disabled name="mode" defaultValue="live" />);
    const cb = screen.getByRole('combobox');
    expect(cb).toHaveAttribute('aria-disabled', 'true');
    expect(cb).toHaveAttribute('tabindex', '-1');
    await userEvent.click(cb);
    expect(cb).toHaveAttribute('aria-expanded', 'false');
    expect(document.querySelector('input[name="mode"]')).toHaveValue('live');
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

it('updates popover direction when the viewport is resized', async () => {
  render(<Select label="Кому" options={options} />);
  const trigger = screen.getByRole('combobox');
  const box = jest.spyOn(trigger, 'getBoundingClientRect');
  box.mockReturnValue({ top: 4, bottom: 48 } as DOMRect);
  await userEvent.click(trigger);
  expect(screen.getByRole('listbox')).toHaveAttribute('data-placement', 'bottom');
  box.mockReturnValue({ top: window.innerHeight - 60, bottom: window.innerHeight - 16 } as DOMRect);
  fireEvent(window, new Event('resize'));
  expect(screen.getByRole('listbox')).toHaveAttribute('data-placement', 'top');
  box.mockRestore();
});
