import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FileDropzone, formatBytes, matchesAccept } from '../src';

const file = (name: string, type: string, size = 10) => {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

describe('FileDropzone', () => {
  it('кнопка выбора доступна с клавиатуры, подсказка из accept/maxSize', async () => {
    render(<FileDropzone accept=".mp3,audio/*" maxSize={50 * 1024 * 1024} onFiles={() => undefined} />);
    const btn = screen.getByRole('button', { name: 'Выбрать файл' });
    expect(btn).toHaveAccessibleDescription('Форматы: .mp3, audio/*, до 50 МБ');
    await userEvent.tab();
    expect(btn).toHaveFocus();
  });

  it('выбор через input: принимает и отклоняет по типу и размеру', async () => {
    const onFiles = jest.fn();
    const onReject = jest.fn();
    render(
      <><label htmlFor="recording">Запись</label>
      <FileDropzone id="recording" accept=".wav,audio/*" maxSize={100} multiple onFiles={onFiles} onReject={onReject} /></>,
    );
    const input = screen.getByLabelText('Запись');
    await userEvent.upload(input, [file('a.wav', 'audio/wav'), file('big.mp3', 'audio/mpeg', 500)], { applyAccept: false });
    expect(onFiles).toHaveBeenCalledWith([expect.objectContaining({ name: 'a.wav' })]);
    expect(onReject).toHaveBeenCalledWith([expect.objectContaining({ reason: 'size' })]);
    await userEvent.upload(input, file('doc.pdf', 'application/pdf'), { applyAccept: false });
    expect(onReject).toHaveBeenLastCalledWith([expect.objectContaining({ reason: 'type', message: 'Формат файла «doc.pdf» не поддерживается' })]);
  });

  it('drag and drop: подсветка и приём; без multiple лишние файлы отклоняются', () => {
    const onFiles = jest.fn();
    const onReject = jest.fn();
    render(<FileDropzone onFiles={onFiles} onReject={onReject} label="Перетащите запись" />);
    const zone = screen.getByText('Перетащите запись');
    const files = [file('1.mp3', 'audio/mpeg'), file('2.mp3', 'audio/mpeg')];
    fireEvent.dragEnter(zone, { dataTransfer: { files, types: ['Files'] } });
    expect(screen.getByText('Отпустите, чтобы загрузить')).toBeInTheDocument();
    fireEvent.drop(zone, { dataTransfer: { files, types: ['Files'] } });
    expect(screen.getByText('Перетащите запись')).toBeVisible();
    expect(onFiles).toHaveBeenCalledWith([files[0]]);
    expect(onReject).toHaveBeenCalledWith([expect.objectContaining({ reason: 'count' })]);
  });

  it('progress показывает progressbar и блокирует выбор', () => {
    const onFiles = jest.fn();
    render(<FileDropzone onFiles={onFiles} progress={42} progressLabel="Загружаем запись" />);
    expect(screen.getByRole('progressbar', { name: 'Загружаем запись' })).toHaveAttribute('aria-valuenow', '42');
    expect(screen.getByRole('button', { name: 'Выбрать файл' })).toHaveAttribute('aria-disabled', 'true');
    fireEvent.drop(screen.getByRole('button', { name: 'Выбрать файл' }), { dataTransfer: { files: [file('a.mp3', 'audio/mpeg')] } });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('disabled и error', () => {
    render(<FileDropzone onFiles={() => undefined} disabled error="Файл не загрузился" />);
    expect(screen.getByRole('button', { name: 'Выбрать файл' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Файл не загрузился');
    expect(screen.getByRole('button', { name: 'Выбрать файл' })).toHaveAccessibleDescription('Файл не загрузился');
  });

  it('утилиты', () => {
    expect(formatBytes(512)).toBe('512 Б');
    expect(formatBytes(1536)).toBe('1,5 КБ');
    expect(formatBytes(200 * 1024 * 1024)).toBe('200 МБ');
    expect(matchesAccept({ name: 'A.MP3', type: '' }, '.mp3')).toBe(true);
    expect(matchesAccept({ name: 'a.ogg', type: 'audio/ogg' }, 'audio/*')).toBe(true);
    expect(matchesAccept({ name: 'a.txt', type: 'text/plain' }, 'audio/*,.wav')).toBe(false);
  });

  it('inherits disabled from ancestor fieldset and blocks drop dynamically', () => {
    const onFiles = jest.fn();
    const view = render(
      <fieldset disabled>
        <FileDropzone onFiles={onFiles} label="Перетащите файл" />
      </fieldset>,
    );
    const zone = screen.getByText('Перетащите файл');
    fireEvent.drop(zone, { dataTransfer: { files: [file('a.mp3', 'audio/mpeg')] } });
    expect(onFiles).not.toHaveBeenCalled();

    view.rerender(
      <fieldset disabled={false}>
        <FileDropzone onFiles={onFiles} label="Перетащите файл" />
      </fieldset>,
    );
    fireEvent.drop(zone, { dataTransfer: { files: [file('a.mp3', 'audio/mpeg')] } });
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it('does not crash when click target is a non-Element Text node inside the dropzone', () => {
    render(<FileDropzone onFiles={() => undefined} label="Перетащите файл" />);
    const labelEl = screen.getByText('Перетащите файл');
    const textNode = labelEl.firstChild;
    expect(textNode?.nodeType).toBe(Node.TEXT_NODE);
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const clickSpy = jest.spyOn(input, 'click').mockImplementation(() => undefined);
    expect(() => fireEvent.click(textNode!)).not.toThrow();
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
