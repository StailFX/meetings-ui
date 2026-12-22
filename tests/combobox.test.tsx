import { useState, type FormEvent } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, getTimeZoneOptions, formatUtcOffset, timeZoneOffsetMinutes } from '../src';

const zones = [
  { value: 'Europe/Moscow', label: 'Europe/Moscow (UTC+03:00)', keywords: ['Москва'] },
  { value: 'Asia/Yekaterinburg', label: 'Asia/Yekaterinburg (UTC+05:00)', keywords: ['Екатеринбург'] },
  { value: 'Asia/Novosibirsk', label: 'Asia/Novosibirsk (UTC+07:00)' },
  { value: 'UTC', label: 'UTC (UTC+00:00)' },
];

describe('Combobox', () => {
  it('ARIA: role=combobox, aria-autocomplete=list, aria-expanded', async () => {
    render(<Combobox label="Часовой пояс" options={zones} />);
    const input = screen.getByRole('combobox', { name: 'Часовой пояс' });
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const list = screen.getByRole('listbox', { name: 'Часовой пояс' });
    expect(input).toHaveAttribute('aria-controls', list.id);
    expect(screen.getByRole('option', { name: /Moscow/ })).toBeVisible();
  });

  it('фильтрует по вводу и ключевым словам, ArrowDown + Enter выбирает', async () => {
    const onChange = jest.fn();
    render(<Combobox label="Пояс" options={zones} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'екат');
    const match = screen.getByRole('option', { name: /Yekaterinburg/ });
    expect(match).toBeVisible();
    expect(screen.queryByRole('option', { name: /Novosibirsk/ })).toBeNull();
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', match.id);
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('Asia/Yekaterinburg');
    expect(input).toHaveValue('Asia/Yekaterinburg (UTC+05:00)');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('находит пояс по словам из идентификатора и выбирает его по Enter', async () => {
    const onChange = jest.fn();
    const options = [
      { value: 'America/Los_Angeles', label: 'Лос-Анджелес' },
      { value: 'America/New_York', label: 'Нью-Йорк' },
    ];
    render(<Combobox label="Пояс" options={options} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'america new york');
    expect(screen.getByRole('option', { name: 'Нью-Йорк' })).toBeVisible();
    expect(screen.queryByRole('option', { name: 'Лос-Анджелес' })).toBeNull();
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('America/New_York');
    expect(input).toHaveValue('Нью-Йорк');
  });

  it('пустой результат показывает текст, Escape возвращает выбранное', async () => {
    render(<Combobox label="Пояс" options={zones} defaultValue="UTC" emptyText="Нет такого пояса" />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveValue('UTC (UTC+00:00)');
    await userEvent.clear(input);
    await userEvent.type(input, 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('Нет такого пояса');
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveValue('UTC (UTC+00:00)');
  });

  it('клик по варианту и controlled-значение', async () => {
    function C() {
      const [v, setV] = useState<string | null>(null);
      return (
        <>
          <Combobox label="Пояс" options={zones} value={v} onChange={setV} />
          <output>{v}</output>
        </>
      );
    }
    render(<C />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: /Novosibirsk/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Asia/Novosibirsk');
  });

  it('ArrowUp с закрытым списком открывает и ставит последний', async () => {
    render(<Combobox label="Пояс" options={zones} />);
    const input = screen.getByRole('combobox');
    input.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: /^UTC / }).id);
  });

  it('disabled и исключён из FormData', () => {
    render(
      <form aria-label="Пояс">
        <Combobox label="Пояс" name="tz" options={zones} defaultValue="UTC" disabled />
      </form>,
    );
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(new FormData(screen.getByRole<HTMLFormElement>('form', { name: 'Пояс' })).has('tz')).toBe(false);
  });

  it('ArrowDown и ArrowUp при закрытом списке с выбранным значением открывают на текущем, а не на первом', async () => {
    render(<Combobox label="Пояс" options={zones} defaultValue="Asia/Novosibirsk" />);
    const input = screen.getByRole('combobox');
    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: /Novosibirsk/ }).id);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: /^UTC / }).id);
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{ArrowUp}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: /Novosibirsk/ }).id);
  });

  it('Enter после ввода фильтра выбирает первый подходящий вариант и не отправляет форму', async () => {
    const onChange = jest.fn();
    const onSubmit = jest.fn((e: FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Combobox label="Пояс" options={zones} defaultValue="Europe/Moscow" onChange={onChange} />
        <button type="submit">Сохранить</button>
      </form>,
    );
    const input = screen.getByRole('combobox');
    await userEvent.clear(input);
    await userEvent.type(input, 'екат');
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('Asia/Yekaterinburg');
    expect(input).toHaveValue('Asia/Yekaterinburg (UTC+05:00)');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(onSubmit).not.toHaveBeenCalled();

    // Enter при пустом результате фильтра тоже не отправляет форму
    await userEvent.clear(input);
    await userEvent.type(input, 'zzz');
    await userEvent.keyboard('{Enter}');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('внешний сброс controlled value очищает несохранённый ввод (dirty)', async () => {
    const { rerender } = render(<Combobox label="Пояс" options={zones} value="UTC" />);
    const input = screen.getByRole('combobox');
    await userEvent.clear(input);
    await userEvent.type(input, 'незавершённый');
    expect(input).toHaveValue('незавершённый');
    rerender(<Combobox label="Пояс" options={zones} value={null} />);
    expect(input).toHaveValue('');
  });

  it('listbox получает доступное имя через aria-labelledby даже при ReactNode label', async () => {
    render(
      <Combobox
        label={<span>Часовой <strong>пояс</strong></span>}
        options={zones}
      />,
    );
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox', { name: 'Часовой пояс' })).toBeInTheDocument();
  });
});

describe('getTimeZoneOptions', () => {
  it('содержит IANA-зоны с UTC-смещением и отсортирован', () => {
    const at = new Date('2026-12-12T12:00:00Z');
    const list = getTimeZoneOptions(at);
    const msk = list.find((o) => o.value === 'Europe/Moscow');
    expect(msk?.label).toBe('Europe/Moscow (UTC+03:00)');
    expect(list.some((o) => o.value === 'UTC')).toBe(true);
    expect(timeZoneOffsetMinutes('Asia/Kolkata', at)).toBe(330);
    expect(formatUtcOffset(-210)).toBe('UTC−03:30');
    const offsets = list.map((o) => timeZoneOffsetMinutes(o.value, at));
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
  });
});
