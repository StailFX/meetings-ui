import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchField, PasswordField, TextArea, TextField } from '../src';

describe('TextField', () => {
  it('связывает label, hint и error', () => {
    const { rerender } = render(<TextField label="Email" hint="Рабочий адрес" type="email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('type', 'email');
    expect(input).toHaveAccessibleDescription('Рабочий адрес');
    expect(input).not.toHaveAttribute('aria-invalid');
    rerender(<TextField label="Email" hint="Рабочий адрес" error="Неверный email" type="email" />);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Неверный email Рабочий адрес');
  });

  it('uncontrolled: onValueChange и onChange', async () => {
    const onValue = jest.fn();
    const onChange = jest.fn();
    render(<TextField label="Имя" defaultValue="" onValueChange={onValue} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Имя'), 'Ая');
    expect(onValue).toHaveBeenLastCalledWith('Ая', expect.anything());
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('controlled', async () => {
    function C() {
      const [v, setV] = useState('a');
      return <TextField label="Поле" value={v} onValueChange={(x) => setV(x.toUpperCase())} />;
    }
    render(<C />);
    await userEvent.type(screen.getByLabelText('Поле'), 'b');
    expect(screen.getByLabelText('Поле')).toHaveValue('AB');
  });

  it('disabled и required', () => {
    render(<TextField label="Поле" disabled required />);
    const input = screen.getByLabelText(/Поле/);
    expect(input).toBeDisabled();
    expect(input).toBeRequired();
  });
});

describe('PasswordField', () => {
  it('переключает видимость пароля с aria-pressed', async () => {
    render(<PasswordField label="Пароль" />);
    const input = screen.getByLabelText('Пароль');
    expect(input).toHaveAttribute('type', 'password');
    const toggle = screen.getByRole('button', { name: 'Показать пароль' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Скрыть пароль' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('disabled блокирует и кнопку показа', () => {
    render(<PasswordField label="Пароль" disabled />);
    expect(screen.getByRole('button', { name: 'Показать пароль' })).toBeDisabled();
  });
});

describe('TextArea', () => {
  it('uncontrolled ввод и onValueChange', async () => {
    const onValue = jest.fn();
    render(<TextArea label="Расшифровка" hint="Вставьте текст" onValueChange={onValue} />);
    const area = screen.getByLabelText('Расшифровка');
    expect(area.tagName).toBe('TEXTAREA');
    expect(area).toHaveAccessibleDescription('Вставьте текст');
    await userEvent.type(area, 'строка{Enter}вторая');
    expect(onValue).toHaveBeenLastCalledWith('строка\nвторая', expect.anything());
  });

  it('controlled и disabled', () => {
    render(<TextArea label="Т" value="abc" onChange={() => undefined} disabled />);
    expect(screen.getByLabelText('Т')).toHaveValue('abc');
    expect(screen.getByLabelText('Т')).toBeDisabled();
  });

  it('autosize задаёт высоту inline-стилем', () => {
    render(<TextArea label="Т" defaultValue="x" minRows={2} />);
    expect((screen.getByLabelText('Т') as HTMLTextAreaElement).style.height).not.toBe('');
  });
});

it('offers a labelled clear action only for editable, nonempty search and restores focus', async () => {
  function Search() {
    const [query, setQuery] = useState('');
    return <SearchField label="Поиск" value={query} onValueChange={setQuery} />;
  }
  const view = render(<Search />);
  const field = screen.getByRole('searchbox');
  const clear = () => screen.queryByRole('button', { name: 'Очистить поиск' });
  expect(clear()).toBeNull();
  await userEvent.type(field, 'Встреча');
  await userEvent.click(clear()!);
  expect(field).toHaveFocus();
  expect(field).toHaveValue('');
  expect(clear()).toBeNull();
  view.rerender(<SearchField label="Поиск" value="Анна" onValueChange={jest.fn()} disabled />);
  expect(clear()).toBeNull();
});

it('keeps focus in password on a pointer toggle and announces errors', async () => {
  render(<PasswordField label="Пароль" error="Неверный пароль" />);
  const field = screen.getByLabelText('Пароль');
  await userEvent.click(field);
  await userEvent.click(screen.getByRole('button', { name: 'Показать пароль' }));
  expect(field).toHaveFocus();
  expect(screen.getByText('Неверный пароль')).toHaveAttribute('aria-live', 'polite');
});
