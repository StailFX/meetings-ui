import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox, Switch } from '../src';

describe('Checkbox', () => {
  it('Space и клик по подписи переключают', async () => {
    const onChange = jest.fn();
    render(<Checkbox label="Согласен" description="С условиями" onChange={onChange} />);
    const cb = screen.getByRole('checkbox', { name: 'Согласен' });
    expect(cb).not.toBeChecked();
    expect(cb).toHaveAccessibleDescription('С условиями');
    await userEvent.tab();
    expect(cb).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(cb).toBeChecked();
    await userEvent.click(screen.getByText('Согласен'));
    expect(cb).not.toBeChecked();
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it('Enter не переключает (APG)', async () => {
    render(<Checkbox label="A" />);
    screen.getByRole('checkbox').focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('mixed → true; controlled', async () => {
    function C() {
      const [v, setV] = useState<boolean | 'mixed'>('mixed');
      return <Checkbox label="Все" checked={v} onChange={setV} />;
    }
    render(<C />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toBePartiallyChecked();
    await userEvent.click(cb);
    expect(cb).toBeChecked();
  });

  it('disabled: не фокусируется, не переключается и исключён из FormData', async () => {
    const onChange = jest.fn();
    render(
      <form aria-label="Отключённый чекбокс">
        <Checkbox label="A" name="agree" value="yes" defaultChecked disabled onChange={onChange} />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Отключённый чекбокс' });
    expect(new FormData(form).has('agree')).toBe(false);
    const cb = screen.getByRole('checkbox');
    await userEvent.tab();
    expect(cb).not.toHaveFocus();
    await userEvent.click(cb);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('форма отправляет согласие только при установленном флажке', async () => {
    render(<form aria-label="Согласие"><Checkbox label="Согласен" name="agree" value="yes" /></form>);
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Согласие' });
    const checkbox = screen.getByRole('checkbox', { name: 'Согласен' });
    expect(new FormData(form).has('agree')).toBe(false);
    await userEvent.click(checkbox);
    expect(new FormData(form).getAll('agree')).toEqual(['yes']);
    await userEvent.keyboard(' ');
    expect(new FormData(form).has('agree')).toBe(false);
  });
});

describe('Switch', () => {
  it('role=switch, Space и Enter переключают', async () => {
    const onChange = jest.fn();
    render(<Switch label="Уведомления" onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Уведомления' });
    expect(sw).not.toBeChecked();
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw).toBeChecked();
    await userEvent.keyboard('{Enter}');
    expect(sw).not.toBeChecked();
    await userEvent.click(screen.getByText('Уведомления'));
    expect(onChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('controlled и disabled', async () => {
    const onChange = jest.fn();
    const { rerender } = render(<Switch label="S" checked onChange={onChange} />);
    const sw = screen.getByRole('switch');
    await userEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(false);
    expect(sw).toBeChecked();
    rerender(
      <form aria-label="Отключённый свитч">
        <Switch label="S" name="notify" checked={false} disabled onChange={onChange} />
      </form>,
    );
    expect(new FormData(screen.getByRole<HTMLFormElement>('form', { name: 'Отключённый свитч' })).has('notify')).toBe(false);
    expect(screen.getByRole('switch')).toBeDisabled();
    await userEvent.click(screen.getByText('S'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('Checkbox and Switch inside disabled fieldset', () => {
  it('inherit fieldset disabled dynamically for both control and label clicks', async () => {
    const onCheck = jest.fn();
    const onSwitch = jest.fn();
    const view = render(
      <fieldset disabled>
        <Checkbox label="Подтвердить" onChange={onCheck} />
        <Switch label="Уведомлять" onChange={onSwitch} />
      </fieldset>,
    );
    const cb = screen.getByRole('checkbox', { name: 'Подтвердить' });
    const sw = screen.getByRole('switch', { name: 'Уведомлять' });

    await userEvent.tab();
    expect(cb).not.toHaveFocus();
    expect(sw).toBeDisabled();

    await userEvent.click(cb);
    await userEvent.click(screen.getByText('Подтвердить'));
    await userEvent.click(sw);
    await userEvent.click(screen.getByText('Уведомлять'));
    expect(onCheck).not.toHaveBeenCalled();
    expect(onSwitch).not.toHaveBeenCalled();

    view.rerender(
      <fieldset disabled={false}>
        <Checkbox label="Подтвердить" onChange={onCheck} />
        <Switch label="Уведомлять" onChange={onSwitch} />
      </fieldset>,
    );
    sw.focus();
    await userEvent.tab({ shift: true });
    expect(cb).toHaveFocus();
    expect(sw).toBeEnabled();
    await userEvent.click(screen.getByText('Подтвердить'));
    await userEvent.click(screen.getByText('Уведомлять'));
    expect(onCheck).toHaveBeenCalledWith(true);
    expect(onSwitch).toHaveBeenCalledWith(true);
  });

  it('stay enabled inside the first direct legend child of a disabled fieldset', async () => {
    const onCheck = jest.fn();
    const onSwitch = jest.fn();
    render(
      <fieldset disabled>
        <legend>
          <Checkbox label="Разрешить" onChange={onCheck} />
          <Switch label="Активен" onChange={onSwitch} />
        </legend>
      </fieldset>,
    );
    const cb = screen.getByRole('checkbox', { name: 'Разрешить' });
    const sw = screen.getByRole('switch', { name: 'Активен' });
    await userEvent.tab();
    expect(cb).toHaveFocus();
    expect(sw).toBeEnabled();
    await userEvent.click(screen.getByText('Разрешить'));
    await userEvent.click(screen.getByText('Активен'));
    expect(onCheck).toHaveBeenCalledWith(true);
    expect(onSwitch).toHaveBeenCalledWith(true);
  });
});
