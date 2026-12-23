import { badgeCss, listCss, panelCss, tabCss } from './tabs.styles';
import { useTabsState, type TabItem } from './useTabsState';

export type { TabItem } from './useTabsState';

export interface TabsProps<V extends string = string> {
  items: ReadonlyArray<TabItem<V>>;
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  /** automatic — вкладка активируется стрелками; manual — Enter/Space. */
  activation?: 'automatic' | 'manual';
  'aria-label'?: string;
  className?: string;
  /** Не размонтировать неактивные панели (сохранить состояние). */
  keepMounted?: boolean;
}

/** Вкладки (APG Tabs): стрелки, Home/End, roving tabindex. */
export function Tabs<V extends string = string>({
  items, value, defaultValue, onChange, activation = 'automatic',
  'aria-label': ariaLabel, className, keepMounted = false,
}: TabsProps<V>) {
  const s = useTabsState({ items, value, defaultValue, onChange, activation });

  return (
    <div className={className}>
      <div role="tablist" aria-label={ariaLabel} css={listCss}>
        {items.map((item, i) => {
          const selected = item.value === s.current;
          return (
            <button
              key={item.value}
              ref={(el) => {
                s.refs.current[i] = el;
              }}
              id={s.tabId(i)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={keepMounted || selected ? s.panelId(i) : undefined}
              tabIndex={!item.disabled && item.value === s.tabbableValue ? 0 : -1}
              disabled={item.disabled}
              css={tabCss}
              onClick={() => s.setCurrent(item.value)}
              onKeyDown={(e) => s.onKeyDown(e, i)}
            >
              {item.label}
              {item.badge != null && <span css={badgeCss}>{item.badge}</span>}
            </button>
          );
        })}
      </div>
      {items.map((item, i) => {
        const selected = item.value === s.current;
        if (!selected && !keepMounted) return null;
        return (
          <div key={item.value} id={s.panelId(i)} role="tabpanel" aria-labelledby={s.tabId(i)} tabIndex={0} hidden={!selected} css={panelCss}>
            {item.content}
          </div>
        );
      })}
    </div>
  );
}
