import { useState } from 'react';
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
    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(4);
  });

  it('фильтрует по вводу и ключевым словам, ArrowDown + Enter выбирает', async () => {
    const onChange = jest.fn();
    render(<Combobox label="Пояс" options={zones} onChange={onChange} />);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'екат');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('Asia/Yekaterinburg');
    expect(input).toHaveValue('Asia/Yekaterinburg (UTC+05:00)');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('поиск по слову из value (с подчёркиванием/слэшем)', async () => {
    render(<Combobox label="Пояс" options={zones} />);
    await userEvent.type(screen.getByRole('combobox'), 'asia novo');
    expect(screen.getAllByRole('option')).toHaveLength(1);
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
    expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[3].id);
  });

  it('disabled', () => {
    render(<Combobox label="Пояс" options={zones} disabled />);
    expect(screen.getByRole('combobox')).toBeDisabled();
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
