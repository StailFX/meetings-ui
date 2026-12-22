import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { iconCss, surfaceCss } from './button.styles';

/** Для составных контролов с собственной раскладкой содержимого, например дней календаря. */
export const ButtonBase = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function ButtonBase({ type = 'button', ...props }, ref) {
    return <button type={type} {...props} ref={ref} css={surfaceCss} />;
  },
);

export const IconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { 'aria-label': string }
>(function IconButton(props, ref) {
  return <ButtonBase {...props} ref={ref} css={iconCss} />;
});
