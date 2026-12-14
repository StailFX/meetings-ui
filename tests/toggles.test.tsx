import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox, Switch } from '../src';

describe('Checkbox', () => {
  it('role=checkbox без нативного input; Space и клик по подписи переключают', async () => {
    const onChange = jest.fn();
    render(<Checkbox label="Согласен" description="С условиями" onChange={onChange} />);
    const cb = screen.getByRole('checkbox', { name: 'Согласен' });
    expect(document.querySelector('input[type="checkbox"]')).toBeNull();
    expect(cb).toHaveAttribute('aria-checked', 'false');
    expect(cb).toHaveAccessibleDescription('С условиями');
    await userEvent.tab();
    expect(cb).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(cb).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByText('Согласен'));
    expect(cb).toHaveAttribute('aria-checked', 'false');
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it('Enter не переключает (APG)', async () => {
    render(<Checkbox label="A" />);
    screen.getByRole('checkbox').focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'false');
  });

  it('mixed → true; controlled', async () => {
    function C() {
      const [v, setV] = useState<boolean | 'mixed'>('mixed');
      return <Checkbox label="Все" checked={v} onChange={setV} />;
    }
    render(<C />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toHaveAttribute('aria-checked', 'mixed');
    await userEvent.click(cb);
    expect(cb).toHaveAttribute('aria-checked', 'true');
  });

  it('disabled: не фокусируется и не переключается', async () => {
    const onChange = jest.fn();
    render(<Checkbox label="A" disabled onChange={onChange} />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toHaveAttribute('aria-disabled', 'true');
    expect(cb).toHaveAttribute('tabindex', '-1');
    await userEvent.click(cb);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('name: скрытое поле только когда отмечено', async () => {
    render(<Checkbox label="A" name="agree" value="yes" />);
    expect(document.querySelector('input[name="agree"]')).toBeNull();
    await userEvent.click(screen.getByRole('checkbox'));
    expect(document.querySelector('input[name="agree"]')).toHaveValue('yes');
  });
});

describe('Switch', () => {
  it('role=switch, Space и Enter переключают', async () => {
    const onChange = jest.fn();
    render(<Switch label="Уведомления" onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Уведомления' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Enter}');
    expect(sw).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(screen.getByText('Уведомления'));
    expect(onChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('controlled и disabled', async () => {
    const onChange = jest.fn();
    const { rerender } = render(<Switch label="S" checked onChange={onChange} />);
    const sw = screen.getByRole('switch');
    await userEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(false);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    rerender(<Switch label="S" checked={false} disabled onChange={onChange} />);
    expect(sw).toBeDisabled();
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

    expect(cb).toHaveAttribute('aria-disabled', 'true');
    expect(cb).toHaveAttribute('tabindex', '-1');
    expect(sw).toBeDisabled();
    expect(sw.parentElement).toHaveAttribute('data-disabled', 'true');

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
    expect(cb).not.toHaveAttribute('aria-disabled');
    expect(cb).toHaveAttribute('tabindex', '0');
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
    expect(cb).toHaveAttribute('tabindex', '0');
    expect(sw).toBeEnabled();
    await userEvent.click(screen.getByText('Разрешить'));
    await userEvent.click(screen.getByText('Активен'));
    expect(onCheck).toHaveBeenCalledWith(true);
    expect(onSwitch).toHaveBeenCalledWith(true);
  });
});
