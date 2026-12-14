import { useLayoutEffect, type Ref, type RefObject } from 'react';
export declare const useIsoLayoutEffect: typeof useLayoutEffect;
/** controlled/uncontrolled-состояние в стиле Radix. */
export declare function useControllableState<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void): [T, (next: T) => void];
export declare function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): (node: T | null) => void;
export declare function joinIds(...ids: Array<string | undefined | false>): string | undefined;
/** Закрытие по клику вне набора элементов. */
export declare function useOutsideClick(refs: Array<RefObject<HTMLElement | null>>, handler: () => void, enabled: boolean): void;
/** Открывать попап вверх, если снизу не хватает места. */
export declare function usePopoverPlacement(anchor: RefObject<HTMLElement | null>, open: boolean, estimatedHeight?: number): 'bottom' | 'top';
/** Type-ahead: накапливает символы 500 мс и ищет совпадение по префиксу. */
export declare function useTypeahead<T>(items: T[], getText: (item: T) => string, isDisabled: (item: T) => boolean): (char: string, fromIndex: number) => number;
export declare function isPrintableKey(e: {
    key: string;
    ctrlKey: boolean;
    metaKey: boolean;
    altKey: boolean;
}): boolean;
/**
 * Проверка наследования `disabled` от предка `<fieldset disabled>` по HTML Living Standard:
 * элементы внутри первого прямого `<legend>` отключённого fieldset не блокируются.
 */
export declare function isDisabledByFieldset(node: Element | null): boolean;
/** Отслеживает собственный `disabled` и динамическое наследование от `<fieldset disabled>`. */
export declare function useFieldsetDisabled(ref: RefObject<HTMLElement | null>, disabled?: boolean): boolean;
