/** Утилиты для ISO-дат YYYY-MM-DD без часовых поясов. */
export interface YMD {
    y: number;
    m: number;
    d: number;
}
export declare function parseIsoDate(iso: string | null | undefined): YMD | null;
export declare function toIsoDate({ y, m, d }: YMD): string;
export declare function daysInMonth(y: number, m: number): number;
export declare function addDays(v: YMD, n: number): YMD;
/** Сдвиг на n месяцев с прижатием дня к концу месяца. */
export declare function addMonths(v: YMD, n: number): YMD;
/** День недели, понедельник = 0 … воскресенье = 6. */
export declare function weekdayMon(v: YMD): number;
export declare function compareYmd(a: YMD, b: YMD): number;
export declare function todayYmd(): YMD;
export declare const RU_MONTHS: string[];
export declare const RU_MONTHS_GENITIVE: string[];
export declare const RU_WEEKDAYS_SHORT: string[];
export declare const RU_WEEKDAYS: string[];
/** «12 декабря 2026». */
export declare function formatRuDate(v: YMD): string;
