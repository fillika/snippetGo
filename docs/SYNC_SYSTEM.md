# Система синхронизации хранилища

## Обзор

Расширение использует **двухуровневую систему хранения** с автоматической синхронизацией между устройствами через Chrome Storage API.

```
┌─────────────────────────────────────────────────────────┐
│              Chrome Storage Sync (облако)               │
│                    ~100 KB лимит                        │
│           Синхронизируется через Google аккаунт         │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼ автоматическая синхронизация
┌─────────────────────────────────────────────────────────┐
│              Chrome Storage Local (локально)            │
│                    10 MB лимит                          │
│           Всегда доступно, даже без интернета           │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼ чтение/запись
┌─────────────────────────────────────────────────────────┐
│              Background Service Worker                  │
│    sync.strategy.ts + snippets.storage.ts               │
└─────────────────────────────────────────────────────────┘
```

## Метаданные хранилища

Каждое хранилище содержит метаданные для отслеживания версий:

```typescript
meta: {
    lastSyncAt: number;   // Когда последний раз УСПЕШНО синхронизировались
    lastUpdAt: number;    // Когда последний раз ИЗМЕНЯЛИ данные
}
```

### Логика сравнения

| Состояние | Значение |
|-----------|----------|
| `lastUpdAt > lastSyncAt` | Есть локальные изменения, ожидающие синхронизации |
| `lastUpdAt === lastSyncAt` | Данные актуальны в облаке |
| `pendingSync = true` | Предыдущая попытка синхронизации не удалась |

## Сценарии синхронизации

### 1. Первый запуск на новом устройстве

```
1. Пользователь устанавливает расширение на Компьютер B
2. initializeStorage() читает облако (данные с Компьютера A)
3. Локальных данных нет → загружаем облачные в local
4. Готово! Данные синхронизированы
```

### 2. Работа без интернета (офлайн)

```
1. Пользователь создаёт/изменяет сниппет
2. updateStorage() обновляет lastUpdAt
3. updateSyncStorage() не удаётся (нет интернета)
4. Устанавливается pendingSync = true
5. Данные сохраняются в local
6. При появлении интернета → автоматическая retry
```

### 3. Конфликт изменений (два устройства)

```
Компьютер A: lastUpdAt = 100, отправил в облако
Компьютер B: lastUpdAt = 120, офлайн

При инициализации на Компьютере B:
1. compareStorages() обнаруживает конфликт
2. mergeStorages() объединяет данные:
   - Локальные изменения (lastUpdAt > lastSyncAt) сохраняются
   - Новые облачные сниппеты добавляются
   - Удалённые в облаке удаляются (если не изменены локально)
3. pendingSync = true для отправки merged в облако
```

## Стратегии разрешения конфликтов

В файле `sync.strategy.ts` реализованы три стратегии:

### LAST_WRITE_WINS
"Последняя запись побеждает" по `lastUpdAt`. Простая, но может потерять данные.

### MERGE_LOCAL_PRIORITY (используется по умолчанию)
- Локальные сниппеты с `lastUpdAt > lastSyncAt` сохраняются
- Новые облачные сниппеты добавляются
- Удалённые в облаке удаляются (если не изменены локально)

### MANUAL
При конфликте помечает сниппеты для ручного выбора в UI (не реализовано).

## API

### Основные функции

```typescript
// Инициализация при старте расширения
await initializeStorage();

// Обновление хранилища (после изменения сниппета)
await updateStorage(storage);

// Повторная синхронизация (кнопка "Sync now" или онлайн-событие)
const result = await retryPendingSync();
// { success: boolean, reason?: string }
```

### Сравнение хранилищ

```typescript
const comparison = compareStorages(localData, remoteData);
// {
//   hasLocalChanges: boolean,
//   hasRemoteChanges: boolean,
//   hasConflict: boolean,
//   newer: 'local' | 'remote' | 'same',
//   timeDiff: number
// }
```

### Слияние хранилищ

```typescript
const { merged, conflicts } = mergeStorages(local, remote);
// merged: SnippetsStorage
// conflicts: string[] (IDs сниппетов с конфликтами)
```

## UI компоненты

### Кнопка "Sync now" (`SyncButton.vue`)

Расположение: Настройки → Sync

Функции:
- Ручной запуск `retryPendingSync()`
- Отображение статуса (успех/ошибка/нет изменений)
- Индикатор "Pending changes" при наличии несохранённых изменений
- Время последней синхронизации

### Состояния кнопки

| Статус | Описание |
|--------|----------|
| Idle | Ожидание |
| Syncing... | Идёт синхронизация |
| ✓ Success | Успешно |
| ✗ Error | Ошибка (нет интернета) |
| No changes | Нечего синхронизировать |

## Обработчики событий

### Background Service Worker

```typescript
// При установке расширения
chrome.runtime.onInstalled.addListener(() => {
    init();
});

// При восстановлении соединения
chrome.runtime.onConnect.addListener((port) => {
    if (port.name === "connection-check") {
        port.onDisconnect.addListener(() => {
            retryPendingSync();
        });
    }
});

// Ручная синхронизация по запросу из UI
case MessageType.RETRY_SYNC: {
    retryPendingSync().then(sendResponse);
}
```

## Лимиты Chrome Storage API

| Тип | Лимит |
|-----|-------|
| `storage.sync` общий | ~100 KB |
| `storage.sync` элемент | 8 KB |
| `storage.sync` запись | 120 операций/мин |
| `storage.local` общий | 10 MB (можно `unlimitedStorage`) |

### Рекомендации

- ✅ Достаточно для ~50-100 сниппетов среднего размера
- ⚠️ Следите за заполнением в настройках (Progress.vue)
- ✅ Регулярно делайте экспорт JSON (резервная копия)

## Диагностика

### Проверка статуса синхронизации

В консоли расширения (background):

```javascript
// Проверить pendingSync флаг
chrome.storage.local.get(['pendingSync'], console.log);

// Проверить метаданные
chrome.storage.local.get(['snippets'], (r) => 
    console.log(r.snippets?.meta)
);
```

### Логи

Включение логов в `snippets.storage.ts`:

```typescript
console.log("[Storage] Remote is newer, pulling from cloud");
console.log("[Storage] Local has changes, will sync when online");
console.log("[Storage] Conflict detected, merging with local priority");
console.log("[Storage] Sync failed, data saved locally with pendingSync=true");
```

## Будущие улучшения

- [ ] Индикатор прогресса заполнения (80% → предупреждение)
- [ ] Автоматический retry с экспоненциальной задержкой
- [ ] Ручное разрешение конфликтов в UI
- [ ] История синхронизаций (лог)
- [ ] Сжатие данных перед отправкой в sync
