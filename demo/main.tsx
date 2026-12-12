import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ActionPill, Button, Checkbox, Combobox, DatePicker, Dialog, Disclosure, EmptyState, ErrorState, FileDropzone,
  Meter, PasswordField, ProgressBar, ReplicaGlobalStyles, Select, Skeleton, Switch, Tabs, TagInput, TextArea,
  TextField, ToastProvider, getLocalTimeZone, getTimeZoneOptions, tokens, useToast,
} from '../src';
import { ErrorBoundary, RequestState } from '../src/api';

const tz = getTimeZoneOptions();

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section css={{ background: tokens.color.surface, borderRadius: tokens.radius.lg, boxShadow: tokens.shadow.sm, padding: 20, display: 'grid', gap: 14 }}>
      <h2 css={{ margin: 0, fontSize: 16, color: tokens.color.heading }}>{title}</h2>
      {children}
    </section>
  );
}

function Demo() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const upload = () => {
    let p = 0;
    setProgress(0);
    const t = setInterval(() => {
      p += 10;
      setProgress(p);
      if (p >= 100) {
        clearInterval(t);
        setProgress(null);
        toast.success('Файл загружен');
      }
    }, 200);
  };
  return (
    <main css={{ maxWidth: 960, margin: '0 auto', padding: '32px 16px', display: 'grid', gap: 20, fontFamily: tokens.font.sans, color: tokens.color.ink }}>
      <h1 css={{ margin: 0 }}>@replica/ui</h1>
      <Section title="Кнопки">
        <div css={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button size="sm">Small</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button as="a" href="#x" variant="secondary">Ссылка</Button>
          <ActionPill trailing="↗">К цитате</ActionPill>
          <ActionPill tone="neutral">В повестку</ActionPill>
        </div>
      </Section>
      <Section title="Форма разбора">
        <div css={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <TextField label="Название встречи" placeholder="Планёрка" hint="Видно всем участникам" />
          <PasswordField label="Пароль" />
          <DatePicker label="Дата встречи" value={date} onChange={setDate} />
          <Combobox label="Часовой пояс" options={tz} defaultValue={getLocalTimeZone()} />
          <Select label="Способ разбора" options={[{ value: 'live', label: 'GigaChat' }, { value: 'manual', label: 'Вручную' }, { value: 'mock', label: 'Демо', disabled: true }]} defaultValue="live" />
          <TagInput label="Участники" hint="Enter или запятая" defaultValue={['Анна', 'Борис']} />
        </div>
        <TextArea label="Расшифровка" placeholder="Вставьте текст встречи" error="Слишком короткий текст" />
        <div css={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <Checkbox label="Отправить участникам" description="По email после публикации" defaultChecked />
          <Checkbox label="Частично" checked="mixed" />
          <Switch label="Уведомления" defaultChecked />
        </div>
      </Section>
      <Section title="Прогресс и лимиты">
        <ProgressBar label="Загрузка" value={40} />
        <Meter label="Встречи в тарифе" value={8} max={10} valueText="8 из 10" />
        <Meter label="Лимит" value={95} />
      </Section>
      <Section title="Раскрытие, вкладки, диалог, уведомления">
        <Disclosure summary="Подробнее о тарифе">Free: 10 встреч в месяц. Pro: без ограничений.</Disclosure>
        <Tabs aria-label="Разделы" items={[{ value: 'p', label: 'Протокол', content: 'Протокол встречи' }, { value: 't', label: 'Поручения', badge: 3, content: 'Список поручений' }, { value: 'a', label: 'Архив', disabled: true, content: '' }]} />
        <div css={{ display: 'flex', gap: 8 }}>
          <Button onClick={() => setOpen(true)}>Открыть диалог</Button>
          <Button variant="secondary" onClick={() => toast.info('Сохранено', 'Протокол опубликован')}>Toast</Button>
          <Button variant="secondary" onClick={() => toast.error('Не удалось сохранить')}>Toast-ошибка</Button>
        </div>
        <Dialog open={open} onClose={() => setOpen(false)} title="Удалить встречу?" description="Действие нельзя отменить." footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Отмена</Button><Button variant="danger" onClick={() => setOpen(false)}>Удалить</Button></>} />
      </Section>
      <Section title="Загрузка файла">
        <FileDropzone accept=".mp3,.wav,.m4a,audio/*" maxSize={500 * 1024 * 1024} onFiles={upload} onReject={(r) => toast.error(r[0].message)} progress={progress} />
      </Section>
      <Section title="Состояния">
        <Skeleton height={16} lines={3} />
        <RequestState status="loading" minHeight={80} />
        <EmptyState title="Поручений пока нет" description="Разберите встречу, чтобы они появились." icon="✓" action={<Button size="sm">Разобрать</Button>} />
        <ErrorState onRetry={() => toast.info('Повторяем')} />
        <ErrorBoundary>
          <p>Содержимое под ErrorBoundary</p>
        </ErrorBoundary>
      </Section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <ToastProvider>
    <ReplicaGlobalStyles />
    <Demo />
  </ToastProvider>,
);
