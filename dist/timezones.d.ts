import type { ComboboxOption } from './components/Combobox';
/** Смещение зоны в минутах на дату `at`. */
export declare function timeZoneOffsetMinutes(timeZone: string, at?: Date): number;
export declare function formatUtcOffset(minutes: number): string;
/** Список IANA-зон для Combobox, отсортированный по смещению. */
export declare function getTimeZoneOptions(at?: Date): ComboboxOption[];
/** Текущая зона браузера или UTC. */
export declare function getLocalTimeZone(): string;
