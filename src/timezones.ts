import type { ComboboxOption } from './components/combobox/filter';

const FALLBACK_ZONES = [
  'UTC',
  'Europe/Kaliningrad',
  'Europe/Moscow',
  'Europe/Samara',
  'Asia/Yekaterinburg',
  'Asia/Omsk',
  'Asia/Novosibirsk',
  'Asia/Krasnoyarsk',
  'Asia/Irkutsk',
  'Asia/Yakutsk',
  'Asia/Vladivostok',
  'Asia/Magadan',
  'Asia/Kamchatka',
  'Europe/Minsk',
  'Europe/Kyiv',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Almaty',
  'Asia/Tbilisi',
  'Asia/Dubai',
  'America/New_York',
];

/** Смещение зоны в минутах на дату `at`. */
export function timeZoneOffsetMinutes(timeZone: string, at: Date = new Date()): number {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(at);
    const tz = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
    const m = /GMT([+-])(\d{1,2})(?::?(\d{2}))?/.exec(tz);
    if (!m) return 0;
    const sign = m[1] === '-' ? -1 : 1;
    return sign * (Number(m[2]) * 60 + Number(m[3] ?? 0));
  } catch {
    return 0;
  }
}

export function formatUtcOffset(minutes: number): string {
  const sign = minutes < 0 ? '−' : '+';
  const abs = Math.abs(minutes);
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

/** Список IANA-зон для Combobox, отсортированный по смещению. */
export function getTimeZoneOptions(at: Date = new Date()): ComboboxOption[] {
  let zones: string[] = FALLBACK_ZONES;
  try {
    const supportedValuesOf: unknown = Reflect.get(Intl, 'supportedValuesOf');
    if (typeof supportedValuesOf === 'function') {
      const candidate: unknown = supportedValuesOf.call(Intl, 'timeZone');
      if (Array.isArray(candidate) && candidate.every((item): item is string => typeof item === 'string')) {
        zones = candidate;
      }
    }
  } catch {
    /* оставить запасной список */
  }
  if (!zones.includes('UTC')) zones = ['UTC', ...zones];
  return zones
    .map((zone) => {
      const offset = timeZoneOffsetMinutes(zone, at);
      const off = formatUtcOffset(offset);
      return {
        value: zone,
        label: `${zone.replace(/_/g, ' ')} (${off})`,
        keywords: [off, off.replace('−', '-'), zone.split('/').pop() ?? zone],
        offset,
      };
    })
    .sort((a, b) => a.offset - b.offset || a.value.localeCompare(b.value))
    .map(({ offset: _o, ...o }) => o);
}

/** Текущая зона браузера или UTC. */
export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}
