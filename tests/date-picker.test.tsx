import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DatePicker } from '../src';

const TODAY = '2026-12-12';

function cell(iso: string) {
  const date = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).formatToParts(new Date(iso))
    .filter(part => part.type !== 'literal')
    .map(part => part.value)
    .join(' ');
  return screen.getByRole('gridcell', { name: new RegExp('^' + date + ',') });
}

describe('DatePicker', () => {
  it('кнопка-триггер с aria-haspopup=dialog', () => {
    render(<DatePicker label="Дата встречи" today={TODAY} />);
    const trigger = screen.getByRole('button', { name: /Дата встречи/ });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Выберите дату');
  });

  it('открывает календарь: ru, неделя с понедельника, дни недели озвучены, фокус на сегодня', async () => {
    render(<DatePicker label="Дата" today={TODAY} />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    const dialog = screen.getByRole('dialog', { name: 'Декабрь 2026' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    const heads = within(dialog).getAllByRole('columnheader').map((h) => h.textContent);
    expect(heads).toEqual(['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']);
    expect(within(dialog).getByRole('grid')).toBeInTheDocument();
    expect(cell('2026-12-12')).toHaveFocus();
    expect(cell('2026-12-12')).toHaveAttribute('aria-current', 'date');
    expect(cell('2026-12-12')).toHaveAccessibleName('12 декабря 2026, суббота');
    expect(cell('2026-12-01')).toHaveAccessibleName('1 декабря 2026, вторник');
  });

  it('клавиатура: стрелки, Home/End, PageUp/PageDown, Shift+PageDown, Enter выбирает ISO', async () => {
    const onChange = jest.fn();
    render(<DatePicker label="Дата" today={TODAY} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    await userEvent.keyboard('{ArrowRight}');
    expect(cell('2026-12-13')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(cell('2026-12-20')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(cell('2026-12-14')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(cell('2026-12-20')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}');
    expect(cell('2026-12-12')).toHaveFocus();
    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('dialog', { name: 'Январь 2027' })).toBeInTheDocument();
    expect(cell('2027-01-12')).toHaveFocus();
    await userEvent.keyboard('{PageUp}{PageUp}');
    expect(cell('2026-11-12')).toHaveFocus();
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    expect(cell('2027-11-12')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('2027-11-12');
    expect(screen.queryByRole('dialog')).toBeNull();
    const trigger = screen.getByRole('button', { name: /Дата/ });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveTextContent('12 ноября 2027');
  });

  it('31 января + месяц → 28 февраля', async () => {
    render(<DatePicker label="Дата" today="2027-01-31" />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    await userEvent.keyboard('{PageDown}');
    expect(cell('2027-02-28')).toHaveFocus();
  });

  it('Escape закрывает и возвращает фокус', async () => {
    render(<DatePicker label="Дата" today={TODAY} />);
    const trigger = screen.getByRole('button', { name: /Дата/ });
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('«Сегодня» и «Очистить»', async () => {
    const onChange = jest.fn();
    render(
      <form aria-label="Встреча">
        <DatePicker label="Дата" today={TODAY} defaultValue="2026-12-01" onChange={onChange} name="date" />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Встреча' });
    const trigger = screen.getByRole('button', { name: /Дата/ });
    expect(trigger).toHaveAccessibleName('Дата 1 декабря 2026');
    await userEvent.click(trigger);
    expect(cell('2026-12-01')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Сегодня' }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-12');
    expect(new FormData(form).get('date')).toBe('2026-12-12');
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: 'Очистить' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(new FormData(form).get('date')).toBe('');
    expect(trigger).toHaveTextContent('Выберите дату');
  });

  it('min/max: даты вне диапазона aria-disabled и не выбираются, кнопки месяцев блокируются', async () => {
    const onChange = jest.fn();
    render(<DatePicker label="Дата" today={TODAY} min="2026-12-10" max="2026-12-20" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    expect(cell('2026-12-09')).toHaveAttribute('aria-disabled', 'true');
    expect(cell('2026-12-21')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Предыдущий месяц' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Следующий месяц' })).toBeDisabled();
    await userEvent.click(cell('2026-12-09'));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(cell('2026-12-15'));
    expect(onChange).toHaveBeenCalledWith('2026-12-15');
  });

  it('«Сегодня» недоступна вне диапазона', async () => {
    render(<DatePicker label="Дата" today={TODAY} min="2027-01-01" />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    expect(screen.getByRole('button', { name: 'Сегодня' })).toBeDisabled();
    expect(cell('2027-01-01')).toHaveFocus();
  });

  it('Tab циклится внутри календаря', async () => {
    render(<DatePicker label="Дата" today={TODAY} defaultValue="2026-12-05" />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    expect(cell('2026-12-05')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Сегодня' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Очистить' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Предыдущий месяц' })).toHaveFocus();
  });

  it('controlled', async () => {
    function C() {
      const [v, setV] = useState<string | null>('2026-12-03');
      return <DatePicker label="Дата" today={TODAY} value={v} onChange={setV} />;
    }
    render(<C />);
    const trigger = screen.getByRole('button', { name: /Дата/ });
    expect(trigger).toHaveTextContent('3 декабря 2026');
    await userEvent.click(trigger);
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(trigger).toHaveTextContent('4 декабря 2026');
  });

  it('disabled', async () => {
    render(
      <form aria-label="Форма даты">
        <DatePicker label="Дата" today={TODAY} defaultValue="2026-12-01" name="date" disabled error="Обязательно" />
      </form>,
    );
    const trigger = screen.getByRole('button', { name: /Дата/ });
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(new FormData(screen.getByRole<HTMLFormElement>('form', { name: 'Форма даты' })).has('date')).toBe(false);
    await userEvent.click(trigger);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('клавиатурная навигация в календаре не выходит за пределы min/max', async () => {
    render(<DatePicker label="Дата" today={TODAY} min="2026-12-10" max="2026-12-20" />);
    await userEvent.click(screen.getByRole('button', { name: /Дата/ }));
    expect(cell('2026-12-12')).toHaveFocus();

    await userEvent.keyboard('{PageUp}');
    expect(screen.getByRole('dialog', { name: 'Декабрь 2026' })).toBeInTheDocument();
    expect(cell('2026-12-10')).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(cell('2026-12-10')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(cell('2026-12-10')).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(cell('2026-12-10')).toHaveFocus();

    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('dialog', { name: 'Декабрь 2026' })).toBeInTheDocument();
    expect(cell('2026-12-20')).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(cell('2026-12-20')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(cell('2026-12-20')).toHaveFocus();

    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    expect(screen.getByRole('dialog', { name: 'Декабрь 2026' })).toBeInTheDocument();
    expect(cell('2026-12-20')).toHaveFocus();

    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}');
    expect(screen.getByRole('dialog', { name: 'Декабрь 2026' })).toBeInTheDocument();
    expect(cell('2026-12-10')).toHaveFocus();
  });

  it('поддерживает aria-label без видимого label', () => {
    render(<DatePicker aria-label="Срок задачи" today={TODAY} />);
    const trigger = screen.getByRole('button', { name: 'Срок задачи' });
    expect(trigger).toHaveAttribute('aria-label', 'Срок задачи');
    expect(trigger).not.toHaveAttribute('aria-labelledby');
  });
});

it('closes an open calendar when the form becomes locked', async () => {
  const change = jest.fn();
  const view = render(<DatePicker label="Срок" today={TODAY} onChange={change} />);
  await userEvent.click(screen.getByRole('button', { name: /Срок/ }));
  expect(screen.getByRole('dialog')).toBeVisible();
  view.rerender(<DatePicker label="Срок" today={TODAY} disabled onChange={change} />);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(change).not.toHaveBeenCalled();
  view.rerender(<DatePicker label="Срок" today={TODAY} onChange={change} />);
  expect(screen.queryByRole('dialog')).toBeNull();
});
