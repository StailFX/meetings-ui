/** Утилиты для ISO-дат YYYY-MM-DD без часовых поясов. */
export interface YMD {
  y: number;
  m: number; // 0..11
  d: number;
}

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(iso: string | null | undefined): YMD | null {
  if (!iso) return null;
  const m = ISO_RE.exec(iso);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  if (mo < 0 || mo > 11 || d < 1 || d > daysInMonth(y, mo)) return null;
  return { y, m: mo, d };
}

export function toIsoDate({ y, m, d }: YMD): string {
  return `${String(y).padStart(4, '0')}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
}

function toUtc({ y, m, d }: YMD): Date {
  return new Date(Date.UTC(y, m, d));
}
function fromUtc(dt: Date): YMD {
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth(), d: dt.getUTCDate() };
}

export function addDays(v: YMD, n: number): YMD {
  const dt = toUtc(v);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromUtc(dt);
}

/** Сдвиг на n месяцев с прижатием дня к концу месяца. */
export function addMonths(v: YMD, n: number): YMD {
  const total = v.y * 12 + v.m + n;
  const y = Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  return { y, m, d: Math.min(v.d, daysInMonth(y, m)) };
}

/** День недели, понедельник = 0 … воскресенье = 6. */
export function weekdayMon(v: YMD): number {
  return (toUtc(v).getUTCDay() + 6) % 7;
}

export function compareYmd(a: YMD, b: YMD): number {
  return a.y - b.y || a.m - b.m || a.d - b.d;
}

export function todayYmd(): YMD {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth(), d: now.getDate() };
}

export const RU_MONTHS = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];
export const RU_MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];
export const RU_WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const RU_WEEKDAYS = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];

/** «12 декабря 2026». */
export function formatRuDate(v: YMD): string {
  return `${v.d} ${RU_MONTHS_GENITIVE[v.m]} ${v.y}`;
}
