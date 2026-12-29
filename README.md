# Индекс плагинов Moe для DeepSeek Harness

Каталог для штатного обновления плагинов DSH из GitHub. Адрес индекса:

```text
https://raw.githubusercontent.com/moe0men/dsh-plugins-index/main/index.json
```

## Установка и обновление

1. Откройте **Плагины → Discover → Управление источниками индекса** и добавьте адрес выше.
2. Установите нужный плагин из Discover. DSH сохранит его как Git-зависимость на закреплённом коммите GitHub.
3. Когда выйдет новая версия плагина и обновится индекс, в Discover у плагина появится статус **Доступно обновление** и кнопка **Обновить** — она заменит закреплённый коммит новым.

Сейчас в индексе:

- [dsh-spellcheck-menu](https://github.com/moe0men/dsh-spellcheck-menu) — подсказки орфографии для русского и английского языков;
- [dsh-session-delete](https://github.com/moe0men/dsh-session-delete) — удаление сессий из боковой панели DSH.
- [dsh-speech-to-text-tinyasr](https://github.com/moe0men/dsh-speech-to-text-tinyasr) — локальный голосовой ввод TinyASR для русского, английского и украинского языков.
- [dsh-deepseek-tariff](https://github.com/moe0men/dsh-deepseek-tariff) — индикатор тарифа DeepSeek с обратным отсчётом, расписанием по местному времени и балансом аккаунта в боковой панели.

## Как обновляется индекс

Файл `index.json` имеет формат 1 из документации DSH. Его собирает `scripts/update-index.mjs`: скрипт читает последний коммит `main` каждого репозитория, его `package.json`, версию, `engines.dsh` и время коммита. Для каждого плагина публикуется Git-источник с полным SHA коммита.

При выпуске новой версии запустите скрипт и отправьте обновлённый `index.json` в `main`:

```powershell
node .\scripts\update-index.mjs
```

Для выпуска новой версии плагина поднимите `version` в его `package.json` и отправьте изменения в `main`, затем обновите индекс. DSH увидит более высокую SemVer-версию и предложит её как обновление. Если `GITHUB_TOKEN` не задан, скрипт использует анонимный GitHub API; при исчерпании лимита задайте токен в переменной окружения.
