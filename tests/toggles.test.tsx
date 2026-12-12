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
