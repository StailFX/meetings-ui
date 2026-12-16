import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActionPill, Button, ButtonBase, TagInput, tokens } from '../src';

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

  it('loading: aria-busy, текст для скринридера, блокирует мышь и клавиатуру', async () => {
    const onClick = jest.fn();
    const onSubmit = jest.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading loadingLabel="Сохраняем" onClick={onClick}>
          Сохранить
        </Button>
      </form>,
    );
    const btn = screen.getByRole('button');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toHaveAttribute('aria-disabled', 'true');
    expect(btn).toHaveAccessibleName(/Сохраняем/);
    expect(btn.querySelector('[data-progress]')).not.toBeNull();
    await userEvent.click(btn);
    btn.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('loading: сохраняет children и оборачивает примитивные iconLeft/iconRight для скрытия под [data-progress]', () => {
    render(
      <Button iconLeft="+" iconRight="→" loading loadingLabel="Сохраняем" size="sm">
        Добавить
      </Button>,
    );
    const btn = screen.getByRole('button');
    const bareTextNodes = Array.from(btn.childNodes).filter(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
    );
    expect(bareTextNodes).toHaveLength(0);

    const progress = btn.querySelector('[data-progress]') as HTMLElement;
    expect(progress).not.toBeNull();
    expect(progress.firstElementChild).toHaveStyle({ width: '14px', height: '14px' });

    const leftIcon = screen.getByText('+');
    const label = screen.getByText('Добавить');
    const rightIcon = screen.getByText('→');
    expect(leftIcon.parentElement).toBe(btn);
    expect(label.parentElement).toBe(btn);
    expect(rightIcon.parentElement).toBe(btn);
    expect(leftIcon).toHaveStyle({ opacity: '0' });
    expect(label).toHaveStyle({ opacity: '0' });
    expect(rightIcon).toHaveStyle({ opacity: '0' });
  });

  it('as="a" рендерит ссылку; disabled и loading ссылки без href и блокируют клик', async () => {
    const onClick = jest.fn();
    const { rerender } = render(
      <Button as="a" href="/x" variant="secondary" onClick={onClick}>
        Открыть
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Открыть' })).toHaveAttribute('href', '/x');
    rerender(
      <Button as="a" href="/x" disabled onClick={onClick}>
        Открыть
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Открыть' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    rerender(
      <Button as="a" href="/x" loading loadingLabel="Загрузка" onClick={onClick}>
        Открыть
      </Button>,
    );
    const loadingLink = screen.getByRole('link', { name: /Открыть.*Загрузка/ });
    expect(loadingLink).not.toHaveAttribute('href');
    expect(loadingLink).toHaveAttribute('tabindex', '0');
    expect(loadingLink).toHaveAttribute('aria-busy', 'true');
    expect(loadingLink).toHaveAttribute('aria-disabled', 'true');
    expect(loadingLink.querySelector('[data-progress]')).not.toBeNull();
    await userEvent.click(loadingLink);
    loadingLink.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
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
describe('Button and TagInput inside disabled fieldset', () => {
  it('applies disabled visuals and blocks Button inside fieldset disabled, except first legend', async () => {
    const onClick = jest.fn();
    const onLegendClick = jest.fn();
    const view = render(
      <fieldset disabled>
        <legend>
          <Button onClick={onLegendClick}>В легенде</Button>
        </legend>
        <Button onClick={onClick}>Сохранить</Button>
      </fieldset>,
    );
    const btn = screen.getByRole('button', { name: 'Сохранить' });
    const legendBtn = screen.getByRole('button', { name: 'В легенде' });

    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-disabled', 'true');
    expect(btn).toHaveStyle({ background: tokens.color.disabledBg, cursor: 'not-allowed' });
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();

    expect(legendBtn).toBeEnabled();
    expect(legendBtn).not.toHaveAttribute('aria-disabled');
    await userEvent.click(legendBtn);
    expect(onLegendClick).toHaveBeenCalledTimes(1);

    view.rerender(
      <fieldset disabled={false}>
        <legend>
          <Button onClick={onLegendClick}>В легенде</Button>
        </legend>
        <Button onClick={onClick}>Сохранить</Button>
      </fieldset>,
    );
    expect(btn).toBeEnabled();
    expect(btn).not.toHaveAttribute('aria-disabled');
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('marks TagInput container aria-disabled and blocks mutations inside fieldset disabled', async () => {
    const onChange = jest.fn();
    const view = render(
      <fieldset disabled>
        <TagInput label="Участники" defaultValue={['Анна']} onChange={onChange} />
      </fieldset>,
    );
    const input = screen.getByRole('textbox', { name: 'Участники' });
    const box = input.parentElement!;
    expect(input).toBeDisabled();
    expect(box).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Удалить Анна' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Удалить Анна' }));
    expect(onChange).not.toHaveBeenCalled();

    view.rerender(
      <fieldset disabled={false}>
        <TagInput label="Участники" defaultValue={['Анна']} onChange={onChange} />
      </fieldset>,
    );
    expect(input).toBeEnabled();
    expect(box).not.toHaveAttribute('aria-disabled');
    await userEvent.click(screen.getByRole('button', { name: 'Удалить Анна' }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
