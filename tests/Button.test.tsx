import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActionPill, Button, ButtonBase } from '../src';

describe('Button', () => {
  it('кликается мышью и клавиатурой', async () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Сохранить</Button>);
    const btn = screen.getByRole('button', { name: 'Сохранить' });
    expect(btn).toHaveAttribute('type', 'button');
    await userEvent.click(btn);
    btn.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('disabled: aria-disabled, остаётся в фокусе, не вызывает onClick и не сабмитит', async () => {
    const onClick = jest.fn();
    const onSubmit = jest.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" disabled onClick={onClick}>
          Отправить
        </Button>
      </form>,
    );
    const btn = screen.getByRole('button', { name: 'Отправить' });
    expect(btn).toHaveAttribute('aria-disabled', 'true');
    await userEvent.tab();
    expect(btn).toHaveFocus();
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('loading: aria-busy, текст для скринридера, блокирует', async () => {
    const onClick = jest.fn();
    render(
      <Button loading loadingLabel="Сохраняем" onClick={onClick}>
        Сохранить
      </Button>,
    );
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toHaveAccessibleName(/Сохраняем/);
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('as="a" рендерит ссылку; disabled-ссылка без href', () => {
    const { rerender } = render(
      <Button as="a" href="/x" variant="secondary">
        Открыть
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Открыть' })).toHaveAttribute('href', '/x');
    rerender(
      <Button as="a" href="/x" disabled>
        Открыть
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Открыть' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
  });

  it.each(['primary', 'secondary', 'ghost', 'danger'] as const)('вариант %s рендерится', (variant) => {
    render(<Button variant={variant} size="sm">X</Button>);
    expect(screen.getByRole('button', { name: 'X' })).toBeInTheDocument();
  });
});

describe('ActionPill', () => {
  it('кнопка с декоративной стрелкой вне имени', async () => {
    const onClick = jest.fn();
    render(
      <ActionPill trailing="↗" onClick={onClick}>
        К цитате
      </ActionPill>,
    );
    const btn = screen.getByRole('button', { name: 'К цитате' });
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalled();
  });

  it('ссылка при href', () => {
    render(<ActionPill href="#q1">В повестку</ActionPill>);
    expect(screen.getByRole('link', { name: 'В повестку' })).toHaveAttribute('href', '#q1');
  });

  it('disabled кнопка', () => {
    render(<ActionPill disabled>В повестку</ActionPill>);
    expect(screen.getByRole('button', { name: 'В повестку' })).toBeDisabled();
  });
});

it('ButtonBase preserves direct children, keyboard action and disabled semantics', async () => {
  const onClick = jest.fn();
  const view = render(<ButtonBase aria-pressed={false} onClick={onClick}><strong>День</strong></ButtonBase>);
  const el = screen.getByRole('button', { name: 'День' });
  expect(el.firstElementChild?.tagName).toBe('STRONG');
  expect(el).toHaveAttribute('type', 'button');
  expect(el).toHaveAttribute('aria-pressed', 'false');
  el.focus();
  await userEvent.keyboard('{Enter} ');
  expect(onClick).toHaveBeenCalledTimes(2);
  view.rerender(<ButtonBase disabled onClick={onClick}>День</ButtonBase>);
  await userEvent.click(el);
  expect(onClick).toHaveBeenCalledTimes(2);
});

it('keeps an icon-only action centered without a spare text span', () => {
  render(<Button iconLeft={<svg />} aria-label="Далее" />);
  expect(screen.getByRole('button').childElementCount).toBe(1);
});
