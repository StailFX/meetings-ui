import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TagInput } from '../src';

const tags = () => screen.queryAllByRole('listitem').map((li) => li.textContent);

describe('TagInput', () => {
  it('Enter и запятая добавляют, дубликаты игнорируются', async () => {
    const onChange = jest.fn();
    render(<TagInput label="Участники" onChange={onChange} />);
    const input = screen.getByLabelText('Участники');
    await userEvent.type(input, 'Анна{Enter}Борис,анна,');
    expect(tags()).toEqual(['Анна', 'Борис']);
    expect(input).toHaveValue('');
    expect(onChange).toHaveBeenLastCalledWith(['Анна', 'Борис']);
  });

  it('Backspace в пустом поле удаляет последний, кнопка удаляет конкретный', async () => {
    render(<TagInput label="У" defaultValue={['А', 'Б', 'В']} />);
    const input = screen.getByLabelText('У');
    await userEvent.click(input);
    await userEvent.keyboard('{Backspace}');
    expect(tags()).toEqual(['А', 'Б']);
    await userEvent.click(screen.getByRole('button', { name: 'Удалить А' }));
    expect(tags()).toEqual(['Б']);
    expect(input).toHaveFocus();
  });

  it('вставка списка через запятую/перевод строки', async () => {
    render(<TagInput label="У" />);
    const input = screen.getByLabelText('У');
    await userEvent.click(input);
    await userEvent.paste('Ира, Олег\nПётр');
    expect(tags()).toEqual(['Ира', 'Олег', 'Пётр']);
  });

  it('validate и max показывают ошибку с aria-invalid', async () => {
    render(<TagInput label="Email" max={1} validate={(t) => (t.includes('@') ? null : 'Нужен email')} />);
    const input = screen.getByLabelText('Email');
    await userEvent.type(input, 'плохо{Enter}');
    expect(tags()).toEqual([]);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Нужен email');
    expect(input).toHaveValue('плохо');
    await userEvent.clear(input);
    await userEvent.type(input, 'a@b.ru{Enter}c@d.ru{Enter}');
    expect(tags()).toEqual(['a@b.ru']);
    expect(screen.getByText('Не больше 1')).toBeInTheDocument();
  });

  it('добавляет черновик при уходе фокуса', async () => {
    render(<TagInput label="У" />);
    await userEvent.type(screen.getByLabelText('У'), 'Ольга');
    await userEvent.tab();
    expect(tags()).toEqual(['Ольга']);
  });

  it('controlled', async () => {
    function C() {
      const [v, setV] = useState<string[]>(['x']);
      return <TagInput label="У" value={v} onChange={(n) => setV(n.map((s) => s.toUpperCase()))} />;
    }
    render(<C />);
    await userEvent.type(screen.getByLabelText('У'), 'y{Enter}');
    expect(tags()).toEqual(['X', 'Y']);
  });

  it('disabled и скрытые поля не попадают в FormData', () => {
    const { rerender } = render(
      <form aria-label="Форма тегов">
        <TagInput label="У" name="members" defaultValue={['А']} disabled />
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>('form', { name: 'Форма тегов' });
    expect(screen.getByLabelText('У')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Удалить А' })).toBeDisabled();
    expect(new FormData(form).getAll('members')).toEqual([]);

    rerender(
      <form aria-label="Форма тегов">
        <TagInput label="У" name="members" defaultValue={['А']} />
      </form>,
    );
    expect(new FormData(form).getAll('members')).toEqual(['А']);
  });

  it('клик по удалению тега при набранном черновике не теряет ввод и сохраняет фокус', async () => {
    render(<TagInput label="Участники" defaultValue={['Анна', 'Борис']} />);
    const input = screen.getByLabelText('Участники');
    await userEvent.type(input, 'Виктор');
    await userEvent.click(screen.getByRole('button', { name: 'Удалить Анна' }));
    expect(tags()).toEqual(['Борис']);
    expect(input).toHaveValue('Виктор');
    expect(input).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(tags()).toEqual(['Борис', 'Виктор']);
  });

  it('блокирует мутации внутри fieldset disabled и восстанавливает при снятии', async () => {
    const onChange = jest.fn();
    const view = render(
      <fieldset disabled>
        <TagInput label="Участники" defaultValue={['Анна']} onChange={onChange} />
      </fieldset>,
    );
    const input = screen.getByRole('textbox', { name: 'Участники' });
    expect(input).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Удалить Анна' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Удалить Анна' }));
    expect(onChange).not.toHaveBeenCalled();

    view.rerender(
      <fieldset disabled={false}>
        <TagInput label="Участники" defaultValue={['Анна']} onChange={onChange} />
      </fieldset>,
    );
    expect(input).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Удалить Анна' }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
