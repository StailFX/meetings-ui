# Компоненты Реплики

Установка в приложениях с React 18 и Emotion 11

```sh
npm install ./vendor/replica-ui-0.1.2.tgz
```

Для ввода используйте TextField, PasswordField, TextArea, TagInput и FileDropzone. Вместо стандартных контролов браузера используйте Select, Combobox, DatePicker, Checkbox, Switch и Disclosure. DatePicker принимает дату в формате YYYY-MM-DD. Для действий и обратной связи есть Button, ActionPill, ProgressBar, Dialog, ToastProvider, Skeleton и ErrorState.

Клиент запросов и обработка ошибок доступны в `@replica/ui/api`. Команды `npm run typecheck`, `npm test` и `npm run build` проверяют типы, поведение и собирают ESM, CommonJS и декларации TypeScript.

## Общие действия и проверка приложения

Для стандартных действий используйте Button. Для собственных составных раскладок с прямыми дочерними элементами используйте ButtonBase. IconButton требует доступное имя. SearchField получает value и onValueChange и возвращает фокус при очистке. ConfirmDialog открывается с фокусом на безопасном действии. Закрытие по Escape или нажатию на фон вызывает onClose.

Для сборки локального пакета выполните npm ci, npm run typecheck, npm test, npm run build и npm pack. В приложениях используйте один и тот же архив. Команда `replica-ui-guard --app src` дополнительно проверяет распространённые нативные контролы, диалоги и styled.button. Внутри самого кита используется базовая проверка без --app. Системные разрешения, выбор файла и beforeunload остаются за браузером.
