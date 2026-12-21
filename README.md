# timeweb_cloud_api

TimewebCloudApi - JavaScript client for timeweb_cloud_api
# Введение
API Timeweb Cloud позволяет вам управлять ресурсами в облаке программным способом с использованием обычных HTTP-запросов.

Множество функций, которые доступны в панели управления Timeweb Cloud, также доступны через API, что позволяет вам автоматизировать ваши собственные сценарии.

В этой документации сперва будет описан общий дизайн и принципы работы API, а после этого конкретные конечные точки. Также будут приведены примеры запросов к ним.


## Запросы
Запросы должны выполняться по протоколу `HTTPS`, чтобы гарантировать шифрование транзакций. Поддерживаются следующие методы запроса:
|Метод|Применение|
|--- |--- |
|GET|Извлекает данные о коллекциях и отдельных ресурсах.|
|POST|Для коллекций создает новый ресурс этого типа. Также используется для выполнения действий с конкретным ресурсом.|
|PUT|Обновляет существующий ресурс.|
|PATCH|Некоторые ресурсы поддерживают частичное обновление, то есть обновление только части атрибутов ресурса, в этом случае вместо метода PUT будет использован PATCH.|
|DELETE|Удаляет ресурс.|

Методы `POST`, `PUT` и `PATCH` могут включать объект в тело запроса с типом содержимого `application/json`.

### Параметры в запросах
Некоторые коллекции поддерживают пагинацию, поиск или сортировку в запросах. В параметрах запроса требуется передать:
- `limit` — обозначает количество записей, которое необходимо вернуть
 - `offset` — указывает на смещение, относительно начала списка
 - `search` — позволяет указать набор символов для поиска
 - `sort` — можно задать правило сортировки коллекции

## Ответы
Запросы вернут один из следующих кодов состояния ответа HTTP:

|Статус|Описание|
|--- |--- |
|200 OK|Действие с ресурсом было выполнено успешно.|
|201 Created|Ресурс был успешно создан. При этом ресурс может быть как уже готовым к использованию, так и находиться в процессе запуска.|
|204 No Content|Действие с ресурсом было выполнено успешно, и ответ не содержит дополнительной информации в теле.|
|400 Bad Request|Был отправлен неверный запрос, например, в нем отсутствуют обязательные параметры и т. д. Тело ответа будет содержать дополнительную информацию об ошибке.|
|401 Unauthorized|Ошибка аутентификации.|
|403 Forbidden|Аутентификация прошла успешно, но недостаточно прав для выполнения действия.|
|404 Not Found|Запрашиваемый ресурс не найден.|
|409 Conflict|Запрос конфликтует с текущим состоянием.|
|423 Locked|Ресурс из запроса заблокирован от применения к нему указанного метода.|
|429 Too Many Requests|Был достигнут лимит по количеству запросов в единицу времени.|
|500 Internal Server Error|При выполнении запроса произошла какая-то внутренняя ошибка. Чтобы решить эту проблему, лучше всего создать тикет в панели управления.|

### Структура успешного ответа
Все конечные точки будут возвращать данные в формате `JSON`. Ответы на `GET`-запросы будут иметь на верхнем уровне следующую структуру атрибутов: 
|Название поля|Тип|Описание|
|--- |--- |--- |
|[entity_name]|object, object[], string[], number[], boolean|Динамическое поле, которое будет меняться в зависимости от запрашиваемого ресурса и будет содержать все атрибуты, необходимые для описания этого ресурса. Например, при запросе списка баз данных будет возвращаться поле `dbs`, а при запросе конкретного облачного сервера `server`. Для некоторых конечных точек в ответе может возвращаться сразу несколько ресурсов.|
|meta|object|Опционально. Объект, который содержит вспомогательную информацию о ресурсе. Чаще всего будет встречаться при запросе коллекций и содержать поле `total`, которое будет указывать на количество элементов в коллекции.|
|response_id|string|Опционально. В большинстве случаев в ответе будет содержаться ID ответа в формате UUIDv4, который однозначно указывает на ваш запрос внутри нашей системы. Если вам потребуется задать вопрос нашей поддержке, приложите к вопросу этот ID— так мы сможем найти ответ на него намного быстрее. Также вы можете использовать этот ID, чтобы убедиться, что это новый ответ на запрос и результат не был получен из кэша.|

Пример запроса на получение списка SSH-ключей:
```
    HTTP/2.0 200 OK
    {
      \"ssh_keys\":[
          {
            \"body\":\"ssh-rsa AAAAB3NzaC1sdfghjkOAsBwWhs= example@device.local\",
            \"created_at\":\"2021-09-15T19:52:27Z\",
            \"expired_at\":null,
            \"id\":5297,
            \"is_default\":false,
            \"name\":\"example@device.local\",
            \"used_at\":null,
            \"used_by\":[]
          }
      ],
      \"meta\":{
          \"total\":1
      },
      \"response_id\":\"94608d15-8672-4eed-8ab6-28bd6fa3cdf7\"
    }
```

### Структура ответа с ошибкой
|Название поля|Тип|Описание|
|--- |--- |--- |
|status_code|number|Короткий числовой идентификатор ошибки.|
|error_code|string|Короткий текстовый идентификатор ошибки, который уточняет числовой идентификатор и удобен для программной обработки. Самый простой пример — это код `not_found` для ошибки 404.|
|message|string, string[]|Опционально. В большинстве случаев в ответе будет содержаться человекочитаемое подробное описание ошибки или ошибок, которые помогут понять, что нужно исправить.|
|response_id|string|Опционально. В большинстве случае в ответе будет содержаться ID ответа в формате UUIDv4, который однозначно указывает на ваш запрос внутри нашей системы. Если вам потребуется задать вопрос нашей поддержке, приложите к вопросу этот ID — так мы сможем найти ответ на него намного быстрее.|

Пример:
```
    HTTP/2.0 403 Forbidden
    {
      \"status_code\": 403,
      \"error_code\":  \"forbidden\",
      \"message\":     \"You do not have access for the attempted action\",
      \"response_id\": \"94608d15-8672-4eed-8ab6-28bd6fa3cdf7\"
    }
```

## Статусы ресурсов
Важно учесть, что при создании большинства ресурсов внутри платформы вам будет сразу возвращен ответ от сервера со статусом `200 OK` или `201 Created` и ID созданного ресурса в теле ответа, но при этом этот ресурс может быть ещё в *состоянии запуска*.

Для того чтобы понять, в каком состоянии сейчас находится ваш ресурс, мы добавили поле `status` в ответ на получение информации о ресурсе.

Список статусов будет отличаться в зависимости от типа ресурса. Увидеть поддерживаемый список статусов вы сможете в описании каждого конкретного ресурса.

 

## Ограничение скорости запросов (Rate Limiting)
Чтобы обеспечить стабильность для всех пользователей, Timeweb Cloud защищает API от всплесков входящего трафика, анализируя количество запросов c каждого аккаунта к каждой конечной точке.

Если ваше приложение отправляет более 20 запросов в секунду на одну конечную точку, то для этого запроса API может вернуть код состояния HTTP `429 Too Many Requests`.


## Аутентификация
Доступ к API осуществляется с помощью JWT-токена. Токенами можно управлять внутри панели управления Timeweb Cloud в разделе *API и Terraform*.

Токен необходимо передавать в заголовке каждого запроса в формате:
```
  Authorization: Bearer $TIMEWEB_CLOUD_TOKEN
```

## Формат примеров API
Примеры в этой документации описаны с помощью `curl`, HTTP-клиента командной строки. На компьютерах `Linux` и `macOS` обычно по умолчанию установлен `curl`, и он доступен для загрузки на всех популярных платформах, включая `Windows`.

Каждый пример разделен на несколько строк символом `\\`, который совместим с `bash`. Типичный пример выглядит так:
```
  curl -X PATCH 
    -H \"Content-Type: application/json\" 
    -H \"Authorization: Bearer $TIMEWEB_CLOUD_TOKEN\" 
    -d '{\"name\":\"Cute Corvus\",\"comment\":\"Development Server\"}' 
    \"https://api.timeweb.cloud/api/v1/dedicated/1051\"
```
- Параметр `-X` задает метод запроса. Для согласованности метод будет указан во всех примерах, даже если он явно не требуется для методов `GET`.
- Строки `-H` задают требуемые HTTP-заголовки.
- Примеры, для которых требуется объект JSON в теле запроса, передают требуемые данные через параметр `-d`.

Чтобы использовать приведенные примеры, не подставляя каждый раз в них свой токен, вы можете добавить токен один раз в переменные окружения в вашей консоли. Например, на `Linux` это можно сделать с помощью команды:

```
TIMEWEB_CLOUD_TOKEN=\"token\"
```

После этого токен будет автоматически подставляться в ваши запросы.

Обратите внимание, что все значения в этой документации являются примерами. Не полагайтесь на IDы операционных систем, тарифов и т.д., используемые в примерах. Используйте соответствующую конечную точку для получения значений перед созданием ресурсов.


## Версионирование
API построено согласно принципам [семантического версионирования](https://semver.org/lang/ru). Это значит, что мы гарантируем обратную совместимость всех изменений в пределах одной мажорной версии.

Мажорная версия каждой конечной точки обозначается в пути запроса, например, запрос `/api/v1/servers` указывает, что этот метод имеет версию 1.
This SDK is automatically generated by the [OpenAPI Generator](https://openapi-generator.tech) project:

- API version: 1.0.0
- Package version: 1.0.0
- Build package: org.openapitools.codegen.languages.JavascriptClientCodegen

## Installation

### For [Node.js](https://nodejs.org/)

#### npm

To publish the library as a [npm](https://www.npmjs.com/), please follow the procedure in ["Publishing npm packages"](https://docs.npmjs.com/getting-started/publishing-npm-packages).

Then install it via:

```shell
npm install timeweb_cloud_api --save
```

Finally, you need to build the module:

```shell
npm run build
```

##### Local development

To use the library locally without publishing to a remote npm registry, first install the dependencies by changing into the directory containing `package.json` (and this README). Let's call this `JAVASCRIPT_CLIENT_DIR`. Then run:

```shell
npm install
```

Next, [link](https://docs.npmjs.com/cli/link) it globally in npm with the following, also from `JAVASCRIPT_CLIENT_DIR`:

```shell
npm link
```

To use the link you just defined in your project, switch to the directory you want to use your timeweb_cloud_api from, and run:

```shell
npm link /path/to/<JAVASCRIPT_CLIENT_DIR>
```

Finally, you need to build the module:

```shell
npm run build
```

#### git

If the library is hosted at a git repository, e.g.https://github.com/GIT_USER_ID/GIT_REPO_ID
then install it via:

```shell
    npm install GIT_USER_ID/GIT_REPO_ID --save
```

### For browser

The library also works in the browser environment via npm and [browserify](http://browserify.org/). After following
the above steps with Node.js and installing browserify with `npm install -g browserify`,
perform the following (assuming *main.js* is your entry file):

```shell
browserify main.js > bundle.js
```

Then include *bundle.js* in the HTML pages.

### Webpack Configuration

Using Webpack you may encounter the following error: "Module not found: Error:
Cannot resolve module", most certainly you should disable AMD loader. Add/merge
the following section to your webpack config:

```javascript
module: {
  rules: [
    {
      parser: {
        amd: false
      }
    }
  ]
}
```

## Getting Started

Please follow the [installation](#installation) instruction and execute the following JS code:

```javascript
var TimewebCloudApi = require('timeweb_cloud_api');

var defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
var Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

var api = new TimewebCloudApi.AIAgentIntegrationsApi()
var createMaxBot = new TimewebCloudApi.CreateMaxBot(); // {CreateMaxBot} 
var callback = function(error, data, response) {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
};
api.createAgentBotMaxBot(createMaxBot, callback);

```

## Documentation for API Endpoints

All URIs are relative to *https://api.timeweb.cloud*

Class | Method | HTTP request | Description
------------ | ------------- | ------------- | -------------
*TimewebCloudApi.AIAgentIntegrationsApi* | [**createAgentBotMaxBot**](docs/AIAgentIntegrationsApi.md#createAgentBotMaxBot) | **POST** /api/v1/cloud-ai/max-bots | Подключение бота MAX к агенту
*TimewebCloudApi.AIAgentIntegrationsApi* | [**createAgentBotTelegramBot**](docs/AIAgentIntegrationsApi.md#createAgentBotTelegramBot) | **POST** /api/v1/cloud-ai/bots | Подключение Telegram-бота к агенту
*TimewebCloudApi.AIAgentIntegrationsApi* | [**createAgentIntegrationCrisp**](docs/AIAgentIntegrationsApi.md#createAgentIntegrationCrisp) | **POST** /api/v1/cloud-ai/agent/{agent_id}/crisp | Подключение агента к Crisp
*TimewebCloudApi.AIAgentIntegrationsApi* | [**createAgentIntegrationJivo**](docs/AIAgentIntegrationsApi.md#createAgentIntegrationJivo) | **POST** /api/v1/cloud-ai/agent/{agent_id}/jivo | Подключение агента к Jivo
*TimewebCloudApi.AIAgentIntegrationsApi* | [**deleteAgentBotMaxBot**](docs/AIAgentIntegrationsApi.md#deleteAgentBotMaxBot) | **DELETE** /api/v1/cloud-ai/max-bots/{bot_id} | Отключение бота MAX
*TimewebCloudApi.AIAgentIntegrationsApi* | [**deleteAgentBotTelegramBot**](docs/AIAgentIntegrationsApi.md#deleteAgentBotTelegramBot) | **DELETE** /api/v1/cloud-ai/bots/{bot_id} | Отключение Telegram-бота
*TimewebCloudApi.AIAgentIntegrationsApi* | [**deleteAgentIntegrationCrisp**](docs/AIAgentIntegrationsApi.md#deleteAgentIntegrationCrisp) | **DELETE** /api/v1/cloud-ai/agent/{agent_id}/crisp | Отключение агента от Crisp
*TimewebCloudApi.AIAgentIntegrationsApi* | [**deleteAgentIntegrationJivo**](docs/AIAgentIntegrationsApi.md#deleteAgentIntegrationJivo) | **DELETE** /api/v1/cloud-ai/agent/{agent_id}/jivo | Отключение агента от Jivo
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentBotMaxBot**](docs/AIAgentIntegrationsApi.md#getAgentBotMaxBot) | **GET** /api/v1/cloud-ai/max-bots/{bot_id} | Получение информации о боте MAX
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentBotMaxBots**](docs/AIAgentIntegrationsApi.md#getAgentBotMaxBots) | **GET** /api/v1/cloud-ai/max-bots | Получение списка ботов MAX
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentBotMaxBotsByAgent**](docs/AIAgentIntegrationsApi.md#getAgentBotMaxBotsByAgent) | **GET** /api/v1/cloud-ai/agents/{agent_id}/max-bots | Получение списка ботов MAX агента
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentBotTelegramBot**](docs/AIAgentIntegrationsApi.md#getAgentBotTelegramBot) | **GET** /api/v1/cloud-ai/bots/{bot_id} | Получение информации о Telegram-боте
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentBotTelegramBots**](docs/AIAgentIntegrationsApi.md#getAgentBotTelegramBots) | **GET** /api/v1/cloud-ai/bots | Получение списка Telegram-ботов
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentBotTelegramBotsByAgent**](docs/AIAgentIntegrationsApi.md#getAgentBotTelegramBotsByAgent) | **GET** /api/v1/cloud-ai/agents/{agent_id}/bots | Получение списка Telegram-ботов агента
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentIntegrationCrisp**](docs/AIAgentIntegrationsApi.md#getAgentIntegrationCrisp) | **GET** /api/v1/cloud-ai/agent/{agent_id}/crisp | Получение интеграции агента с Crisp
*TimewebCloudApi.AIAgentIntegrationsApi* | [**getAgentIntegrationJivo**](docs/AIAgentIntegrationsApi.md#getAgentIntegrationJivo) | **GET** /api/v1/cloud-ai/agent/{agent_id}/jivo | Получение интеграции агента с Jivo
*TimewebCloudApi.AIAgentIntegrationsApi* | [**updateAgentBotMaxBot**](docs/AIAgentIntegrationsApi.md#updateAgentBotMaxBot) | **PATCH** /api/v1/cloud-ai/max-bots/{bot_id} | Изменение бота MAX
*TimewebCloudApi.AIAgentIntegrationsApi* | [**updateAgentBotTelegramBot**](docs/AIAgentIntegrationsApi.md#updateAgentBotTelegramBot) | **PATCH** /api/v1/cloud-ai/bots/{bot_id} | Изменение Telegram-бота
*TimewebCloudApi.AIAgentSkillsApi* | [**applyAgentSkillCatalogUpdate**](docs/AIAgentSkillsApi.md#applyAgentSkillCatalogUpdate) | **POST** /api/v1/cloud-ai/skills/{skill_id}/apply-catalog-update | Применение обновления навыка из каталога
*TimewebCloudApi.AIAgentSkillsApi* | [**connectAgentSkillsToAgent**](docs/AIAgentSkillsApi.md#connectAgentSkillsToAgent) | **POST** /api/v1/cloud-ai/agents/{agent_id}/skills/connect | Подключение нескольких навыков к агенту
*TimewebCloudApi.AIAgentSkillsApi* | [**createAgentSkill**](docs/AIAgentSkillsApi.md#createAgentSkill) | **POST** /api/v1/cloud-ai/skills | Создание навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**deleteAgentSkill**](docs/AIAgentSkillsApi.md#deleteAgentSkill) | **DELETE** /api/v1/cloud-ai/skills/{skill_id} | Удаление навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**disconnectAgentSkillFromAgent**](docs/AIAgentSkillsApi.md#disconnectAgentSkillFromAgent) | **DELETE** /api/v1/cloud-ai/agents/{agent_id}/skills/{skill_id} | Отключение навыка от агента
*TimewebCloudApi.AIAgentSkillsApi* | [**duplicateAgentSkill**](docs/AIAgentSkillsApi.md#duplicateAgentSkill) | **POST** /api/v1/cloud-ai/skills/{skill_id}/duplicate | Копирование навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**getAgentSkill**](docs/AIAgentSkillsApi.md#getAgentSkill) | **GET** /api/v1/cloud-ai/skills/{skill_id} | Получение навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**getAgentSkillCatalog**](docs/AIAgentSkillsApi.md#getAgentSkillCatalog) | **GET** /api/v1/cloud-ai/skill-catalog | Получение каталога навыков
*TimewebCloudApi.AIAgentSkillsApi* | [**getAgentSkillLibrary**](docs/AIAgentSkillsApi.md#getAgentSkillLibrary) | **GET** /api/v1/cloud-ai/skills | Получение списка навыков
*TimewebCloudApi.AIAgentSkillsApi* | [**getAgentSkillVersion**](docs/AIAgentSkillsApi.md#getAgentSkillVersion) | **GET** /api/v1/cloud-ai/skills/{skill_id}/versions/{version} | Получение версии навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**getAgentSkillVersions**](docs/AIAgentSkillsApi.md#getAgentSkillVersions) | **GET** /api/v1/cloud-ai/skills/{skill_id}/versions | Получение истории версий навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**getAgentSkillsForAgent**](docs/AIAgentSkillsApi.md#getAgentSkillsForAgent) | **GET** /api/v1/cloud-ai/agents/{agent_id}/skills | Получение навыков агента
*TimewebCloudApi.AIAgentSkillsApi* | [**installAgentSkillFromCatalog**](docs/AIAgentSkillsApi.md#installAgentSkillFromCatalog) | **POST** /api/v1/cloud-ai/skill-catalog/{catalog_item_id}/install | Установка навыка из каталога
*TimewebCloudApi.AIAgentSkillsApi* | [**installAndConnectAgentSkill**](docs/AIAgentSkillsApi.md#installAndConnectAgentSkill) | **POST** /api/v1/cloud-ai/agents/{agent_id}/skills/install-and-connect | Установка навыка из каталога и включение у агента
*TimewebCloudApi.AIAgentSkillsApi* | [**rollbackAgentSkillVersion**](docs/AIAgentSkillsApi.md#rollbackAgentSkillVersion) | **POST** /api/v1/cloud-ai/skills/{skill_id}/versions/{version}/rollback | Переключение навыка на версию из истории
*TimewebCloudApi.AIAgentSkillsApi* | [**setAgentSkillForAgent**](docs/AIAgentSkillsApi.md#setAgentSkillForAgent) | **PUT** /api/v1/cloud-ai/agents/{agent_id}/skills/{skill_id} | Включение и выключение навыка у агента
*TimewebCloudApi.AIAgentSkillsApi* | [**syncAgentSkillAgentsVersions**](docs/AIAgentSkillsApi.md#syncAgentSkillAgentsVersions) | **POST** /api/v1/cloud-ai/skills/{skill_id}/agents/sync-versions | Перевод всех агентов навыка на текущую версию
*TimewebCloudApi.AIAgentSkillsApi* | [**syncAgentSkillVersionsForAgent**](docs/AIAgentSkillsApi.md#syncAgentSkillVersionsForAgent) | **POST** /api/v1/cloud-ai/agents/{agent_id}/skills/sync-versions | Перевод всех навыков агента на текущие версии
*TimewebCloudApi.AIAgentSkillsApi* | [**updateAgentSkill**](docs/AIAgentSkillsApi.md#updateAgentSkill) | **PATCH** /api/v1/cloud-ai/skills/{skill_id} | Изменение навыка
*TimewebCloudApi.AIAgentSkillsApi* | [**updateAgentSkillVersionForAgent**](docs/AIAgentSkillsApi.md#updateAgentSkillVersionForAgent) | **POST** /api/v1/cloud-ai/agents/{agent_id}/skills/{skill_id}/update-version | Перевод агента на текущую версию навыка
*TimewebCloudApi.AIAgentsApi* | [**addAdditionalTokenPackage**](docs/AIAgentsApi.md#addAdditionalTokenPackage) | **POST** /api/v1/cloud-ai/agents/{id}/add-additional-token-package | Добавление дополнительного пакета токенов
*TimewebCloudApi.AIAgentsApi* | [**changeAgentModel**](docs/AIAgentsApi.md#changeAgentModel) | **PATCH** /api/v1/cloud-ai/agents/{id}/model | Смена модели AI агента
*TimewebCloudApi.AIAgentsApi* | [**createAgent**](docs/AIAgentsApi.md#createAgent) | **POST** /api/v1/cloud-ai/agents | Создание AI агента
*TimewebCloudApi.AIAgentsApi* | [**createAgentEntityLimit**](docs/AIAgentsApi.md#createAgentEntityLimit) | **POST** /api/v1/cloud-ai/agents/{id}/entity-limits | Создание лимита агента
*TimewebCloudApi.AIAgentsApi* | [**createAgentV2**](docs/AIAgentsApi.md#createAgentV2) | **POST** /api/v2/cloud-ai/agents | Создание AI агента
*TimewebCloudApi.AIAgentsApi* | [**deleteAgent**](docs/AIAgentsApi.md#deleteAgent) | **DELETE** /api/v1/cloud-ai/agents/{id} | Удаление AI агента
*TimewebCloudApi.AIAgentsApi* | [**deleteAgentEntityLimit**](docs/AIAgentsApi.md#deleteAgentEntityLimit) | **DELETE** /api/v1/cloud-ai/agents/{id}/entity-limits/{limit_id} | Удаление лимита агента
*TimewebCloudApi.AIAgentsApi* | [**exportAgentChatsCsv**](docs/AIAgentsApi.md#exportAgentChatsCsv) | **GET** /api/v1/cloud-ai/agents/{id}/chats/docs | Выгрузка чатов агента в CSV
*TimewebCloudApi.AIAgentsApi* | [**getAgent**](docs/AIAgentsApi.md#getAgent) | **GET** /api/v1/cloud-ai/agents/{id} | Получение AI агента
*TimewebCloudApi.AIAgentsApi* | [**getAgentChatList**](docs/AIAgentsApi.md#getAgentChatList) | **GET** /api/v1/cloud-ai/agents/{id}/chat-list | Получение списка чатов агента
*TimewebCloudApi.AIAgentsApi* | [**getAgentChatMessages**](docs/AIAgentsApi.md#getAgentChatMessages) | **GET** /api/v1/cloud-ai/agents/{id}/chat-list/{chat_id}/messages | Получение сообщений чата агента
*TimewebCloudApi.AIAgentsApi* | [**getAgentEntityLimit**](docs/AIAgentsApi.md#getAgentEntityLimit) | **GET** /api/v1/cloud-ai/agents/{id}/entity-limits/{limit_id} | Получение лимита агента
*TimewebCloudApi.AIAgentsApi* | [**getAgentEntityLimits**](docs/AIAgentsApi.md#getAgentEntityLimits) | **GET** /api/v1/cloud-ai/agents/{id}/entity-limits | Получение лимитов агента
*TimewebCloudApi.AIAgentsApi* | [**getAgentStatistics**](docs/AIAgentsApi.md#getAgentStatistics) | **GET** /api/v1/cloud-ai/agents/{id}/statistic | Получение статистики использования токенов агента
*TimewebCloudApi.AIAgentsApi* | [**getAgentV3**](docs/AIAgentsApi.md#getAgentV3) | **GET** /api/v3/cloud-ai/agents/{id} | Получение AI агента (v3)
*TimewebCloudApi.AIAgentsApi* | [**getAgents**](docs/AIAgentsApi.md#getAgents) | **GET** /api/v1/cloud-ai/agents | Получение списка AI агентов
*TimewebCloudApi.AIAgentsApi* | [**getAgentsV3**](docs/AIAgentsApi.md#getAgentsV3) | **GET** /api/v3/cloud-ai/agents | Получение списка AI агентов (v3)
*TimewebCloudApi.AIAgentsApi* | [**syncAgentEntityLimits**](docs/AIAgentsApi.md#syncAgentEntityLimits) | **PUT** /api/v1/cloud-ai/agents/{id}/entity-limits/sync | Синхронизация лимитов агента за период
*TimewebCloudApi.AIAgentsApi* | [**updateAgent**](docs/AIAgentsApi.md#updateAgent) | **PATCH** /api/v1/cloud-ai/agents/{id} | Обновление AI агента
*TimewebCloudApi.AIAgentsApi* | [**updateAgentEntityLimit**](docs/AIAgentsApi.md#updateAgentEntityLimit) | **PATCH** /api/v1/cloud-ai/agents/{id}/entity-limits/{limit_id} | Изменение лимита агента
*TimewebCloudApi.AIGatewayApi* | [**createAiKey**](docs/AIGatewayApi.md#createAiKey) | **POST** /api/v1/cloud-ai/ai-keys | Создание ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**createAiKeyLimit**](docs/AIGatewayApi.md#createAiKeyLimit) | **POST** /api/v1/cloud-ai/ai-keys/{key_id}/entity-limits | Создание лимита ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**deleteAiKey**](docs/AIGatewayApi.md#deleteAiKey) | **DELETE** /api/v1/cloud-ai/ai-keys/{key_id} | Удаление ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**deleteAiKeyLimit**](docs/AIGatewayApi.md#deleteAiKeyLimit) | **DELETE** /api/v1/cloud-ai/ai-keys/{key_id}/entity-limits/{limit_id} | Удаление лимита ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**getAiKeyCallsStatistic**](docs/AIGatewayApi.md#getAiKeyCallsStatistic) | **GET** /api/v1/cloud-ai/ai-keys/statistic/calls | Получение статистики запросов ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**getAiKeyLimit**](docs/AIGatewayApi.md#getAiKeyLimit) | **GET** /api/v1/cloud-ai/ai-keys/{key_id}/entity-limits/{limit_id} | Получение лимита ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**getAiKeyLimits**](docs/AIGatewayApi.md#getAiKeyLimits) | **GET** /api/v1/cloud-ai/ai-keys/{key_id}/entity-limits | Получение списка лимитов ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**getAiKeyModelsStatistic**](docs/AIGatewayApi.md#getAiKeyModelsStatistic) | **GET** /api/v1/cloud-ai/ai-keys/statistic/models | Получение списка моделей, использованных ключом AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**getAiKeyTokenUsageStatistic**](docs/AIGatewayApi.md#getAiKeyTokenUsageStatistic) | **GET** /api/v1/cloud-ai/ai-keys/statistic/token-usage | Получение статистики расхода токенов ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**getAiKeys**](docs/AIGatewayApi.md#getAiKeys) | **GET** /api/v1/cloud-ai/ai-keys | Получение списка ключей AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**regenerateAiKey**](docs/AIGatewayApi.md#regenerateAiKey) | **PUT** /api/v1/cloud-ai/ai-keys/{key_id}/regenerate | Перевыпуск ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**syncAiKeyLimits**](docs/AIGatewayApi.md#syncAiKeyLimits) | **PUT** /api/v1/cloud-ai/ai-keys/{key_id}/entity-limits/sync | Синхронизация лимитов ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**updateAiKey**](docs/AIGatewayApi.md#updateAiKey) | **PATCH** /api/v1/cloud-ai/ai-keys/{key_id} | Изменение ключа AI Gateway
*TimewebCloudApi.AIGatewayApi* | [**updateAiKeyLimit**](docs/AIGatewayApi.md#updateAiKeyLimit) | **PATCH** /api/v1/cloud-ai/ai-keys/{key_id}/entity-limits/{limit_id} | Изменение лимита ключа AI Gateway
*TimewebCloudApi.AIGatewayInferenceApi* | [**cancelAiGatewayBatch**](docs/AIGatewayInferenceApi.md#cancelAiGatewayBatch) | **POST** /v1/batches/{batch_id}/cancel | Отмена батча
*TimewebCloudApi.AIGatewayInferenceApi* | [**cancelAiGatewayResponse**](docs/AIGatewayInferenceApi.md#cancelAiGatewayResponse) | **POST** /v1/responses/{response_id}/cancel | Отмена фонового ответа (Responses API)
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayBatch**](docs/AIGatewayInferenceApi.md#createAiGatewayBatch) | **POST** /v1/batches | Создание батча
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayChatCompletion**](docs/AIGatewayInferenceApi.md#createAiGatewayChatCompletion) | **POST** /v1/chat/completions | Генерация ответа в диалоге (Chat Completions)
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayCompletion**](docs/AIGatewayInferenceApi.md#createAiGatewayCompletion) | **POST** /v1/completions | Продолжение текста (Completions)
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayEmbedding**](docs/AIGatewayInferenceApi.md#createAiGatewayEmbedding) | **POST** /v1/embeddings | Получение эмбеддингов
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayImage**](docs/AIGatewayInferenceApi.md#createAiGatewayImage) | **POST** /v1/images/generations | Генерация изображений
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayImageEdit**](docs/AIGatewayInferenceApi.md#createAiGatewayImageEdit) | **POST** /v1/images/edits | Редактирование изображений
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayResponse**](docs/AIGatewayInferenceApi.md#createAiGatewayResponse) | **POST** /v1/responses | Создание ответа (Responses API)
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewaySpeech**](docs/AIGatewayInferenceApi.md#createAiGatewaySpeech) | **POST** /v1/audio/speech | Синтез речи
*TimewebCloudApi.AIGatewayInferenceApi* | [**createAiGatewayTranscription**](docs/AIGatewayInferenceApi.md#createAiGatewayTranscription) | **POST** /v1/audio/transcriptions | Распознавание речи
*TimewebCloudApi.AIGatewayInferenceApi* | [**deleteAiGatewayFile**](docs/AIGatewayInferenceApi.md#deleteAiGatewayFile) | **DELETE** /v1/files/{file_id} | Удаление файла
*TimewebCloudApi.AIGatewayInferenceApi* | [**deleteAiGatewayResponse**](docs/AIGatewayInferenceApi.md#deleteAiGatewayResponse) | **DELETE** /v1/responses/{response_id} | Удаление ответа (Responses API)
*TimewebCloudApi.AIGatewayInferenceApi* | [**downloadAiGatewayFileContent**](docs/AIGatewayInferenceApi.md#downloadAiGatewayFileContent) | **GET** /v1/files/{file_id}/content | Скачивание файла
*TimewebCloudApi.AIGatewayInferenceApi* | [**getAiGatewayBatch**](docs/AIGatewayInferenceApi.md#getAiGatewayBatch) | **GET** /v1/batches/{batch_id} | Получение батча
*TimewebCloudApi.AIGatewayInferenceApi* | [**getAiGatewayBatches**](docs/AIGatewayInferenceApi.md#getAiGatewayBatches) | **GET** /v1/batches | Получение списка батчей
*TimewebCloudApi.AIGatewayInferenceApi* | [**getAiGatewayFile**](docs/AIGatewayInferenceApi.md#getAiGatewayFile) | **GET** /v1/files/{file_id} | Получение информации о файле
*TimewebCloudApi.AIGatewayInferenceApi* | [**getAiGatewayModels**](docs/AIGatewayInferenceApi.md#getAiGatewayModels) | **GET** /v1/models | Получение списка моделей AI Gateway
*TimewebCloudApi.AIGatewayInferenceApi* | [**getAiGatewayResponse**](docs/AIGatewayInferenceApi.md#getAiGatewayResponse) | **GET** /v1/responses/{response_id} | Получение ответа (Responses API)
*TimewebCloudApi.AIGatewayInferenceApi* | [**uploadAiGatewayFile**](docs/AIGatewayInferenceApi.md#uploadAiGatewayFile) | **POST** /v1/files | Загрузка файла
*TimewebCloudApi.AIModelsApi* | [**getAgentsTokenPackages**](docs/AIModelsApi.md#getAgentsTokenPackages) | **GET** /api/v1/cloud-ai/token-packages/agents | Получение списка пакетов токенов для агентов
*TimewebCloudApi.AIModelsApi* | [**getAiModelParameters**](docs/AIModelsApi.md#getAiModelParameters) | **GET** /api/v3/cloud-ai/model-parameters | Получение справочника характеристик моделей
*TimewebCloudApi.AIModelsApi* | [**getAiModelTokenPackages**](docs/AIModelsApi.md#getAiModelTokenPackages) | **GET** /api/v1/cloud-ai/models/{id}/token-packages | Получение пакетов токенов модели
*TimewebCloudApi.AIModelsApi* | [**getAiProvider**](docs/AIModelsApi.md#getAiProvider) | **GET** /api/v1/cloud-ai/providers/{id} | Получение провайдера моделей
*TimewebCloudApi.AIModelsApi* | [**getAiProviders**](docs/AIModelsApi.md#getAiProviders) | **GET** /api/v1/cloud-ai/providers | Получение списка провайдеров моделей
*TimewebCloudApi.AIModelsApi* | [**getKnowledgebasesTokenPackages**](docs/AIModelsApi.md#getKnowledgebasesTokenPackages) | **GET** /api/v1/cloud-ai/token-packages/knowledge-bases | Получение списка пакетов токенов для баз знаний
*TimewebCloudApi.AIModelsApi* | [**getModels**](docs/AIModelsApi.md#getModels) | **GET** /api/v1/cloud-ai/models | Получение списка моделей (v1)
*TimewebCloudApi.AIModelsApi* | [**getModelsV3**](docs/AIModelsApi.md#getModelsV3) | **GET** /api/v3/cloud-ai/models | Получение списка моделей
*TimewebCloudApi.AISolutionsApi* | [**addAiSolutionTelegramBot**](docs/AISolutionsApi.md#addAiSolutionTelegramBot) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/telegram/bots | Подключение Telegram-бота к AI-решению
*TimewebCloudApi.AISolutionsApi* | [**approveAiSolutionTelegramPairing**](docs/AISolutionsApi.md#approveAiSolutionTelegramPairing) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/telegram/bots/{account_key}/pairing/approve | Подтверждение владельца Telegram-бота AI-решения
*TimewebCloudApi.AISolutionsApi* | [**createAiSolution**](docs/AISolutionsApi.md#createAiSolution) | **POST** /api/v1/cloud-ai/solutions | Создание AI-решения
*TimewebCloudApi.AISolutionsApi* | [**deleteAiSolution**](docs/AISolutionsApi.md#deleteAiSolution) | **DELETE** /api/v1/cloud-ai/solutions/{solution_id} | Удаление AI-решения
*TimewebCloudApi.AISolutionsApi* | [**getAiSolution**](docs/AISolutionsApi.md#getAiSolution) | **GET** /api/v1/cloud-ai/solutions/{solution_id} | Получение AI-решения
*TimewebCloudApi.AISolutionsApi* | [**getAiSolutionChatFullHistory**](docs/AISolutionsApi.md#getAiSolutionChatFullHistory) | **GET** /api/v1/cloud-ai/solutions/{solution_id}/chat/history | Получение всей истории чата AI-решения
*TimewebCloudApi.AISolutionsApi* | [**getAiSolutionChatHistory**](docs/AISolutionsApi.md#getAiSolutionChatHistory) | **GET** /api/v1/cloud-ai/solutions/{solution_id}/chat/conversations/{conversation_id}/messages | Получение истории разговора AI-решения
*TimewebCloudApi.AISolutionsApi* | [**getAiSolutionChatStatus**](docs/AISolutionsApi.md#getAiSolutionChatStatus) | **GET** /api/v1/cloud-ai/solutions/{solution_id}/chat/status | Получение статуса чата AI-решения
*TimewebCloudApi.AISolutionsApi* | [**getAiSolutionMainChatHistory**](docs/AISolutionsApi.md#getAiSolutionMainChatHistory) | **GET** /api/v1/cloud-ai/solutions/{solution_id}/chat/messages | Получение истории основного разговора AI-решения
*TimewebCloudApi.AISolutionsApi* | [**listAiSolutionConversations**](docs/AISolutionsApi.md#listAiSolutionConversations) | **GET** /api/v1/cloud-ai/solutions/{solution_id}/chat/conversations | Получение списка разговоров AI-решения
*TimewebCloudApi.AISolutionsApi* | [**listAiSolutionTelegramBots**](docs/AISolutionsApi.md#listAiSolutionTelegramBots) | **GET** /api/v1/cloud-ai/solutions/{solution_id}/telegram/bots | Получение списка Telegram-ботов AI-решения
*TimewebCloudApi.AISolutionsApi* | [**listAiSolutionTypes**](docs/AISolutionsApi.md#listAiSolutionTypes) | **GET** /api/v1/cloud-ai/solutions/types | Получение списка типов AI-решений
*TimewebCloudApi.AISolutionsApi* | [**listAiSolutions**](docs/AISolutionsApi.md#listAiSolutions) | **GET** /api/v1/cloud-ai/solutions | Получение списка AI-решений
*TimewebCloudApi.AISolutionsApi* | [**regenerateAiSolutionAiKey**](docs/AISolutionsApi.md#regenerateAiSolutionAiKey) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/ai-key/regenerate | Перевыпуск ключа AI Gateway решения
*TimewebCloudApi.AISolutionsApi* | [**removeAiSolutionTelegramBot**](docs/AISolutionsApi.md#removeAiSolutionTelegramBot) | **DELETE** /api/v1/cloud-ai/solutions/{solution_id}/telegram/bots/{account_key} | Отключение Telegram-бота от AI-решения
*TimewebCloudApi.AISolutionsApi* | [**resetAiSolutionChat**](docs/AISolutionsApi.md#resetAiSolutionChat) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/chat/reset | Сброс контекста разговора AI-решения
*TimewebCloudApi.AISolutionsApi* | [**sendAiSolutionMessage**](docs/AISolutionsApi.md#sendAiSolutionMessage) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/chat/messages | Отправка сообщения агенту AI-решения
*TimewebCloudApi.AISolutionsApi* | [**shutdownAiSolution**](docs/AISolutionsApi.md#shutdownAiSolution) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/shutdown | Выключение AI-решения
*TimewebCloudApi.AISolutionsApi* | [**startAiSolution**](docs/AISolutionsApi.md#startAiSolution) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/start | Запуск AI-решения
*TimewebCloudApi.AISolutionsApi* | [**stopAiSolutionChat**](docs/AISolutionsApi.md#stopAiSolutionChat) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/chat/stop | Остановка хода агента AI-решения
*TimewebCloudApi.AISolutionsApi* | [**streamAiSolutionChat**](docs/AISolutionsApi.md#streamAiSolutionChat) | **POST** /api/v1/cloud-ai/solutions/{solution_id}/chat/stream | Отправка сообщения агенту AI-решения с потоковым ответом
*TimewebCloudApi.AISolutionsApi* | [**updateAiSolution**](docs/AISolutionsApi.md#updateAiSolution) | **PATCH** /api/v1/cloud-ai/solutions/{solution_id} | Изменение AI-решения
*TimewebCloudApi.AccountApi* | [**addCountriesToAllowedList**](docs/AccountApi.md#addCountriesToAllowedList) | **POST** /api/v1/auth/access/countries | Добавление стран в список разрешенных
*TimewebCloudApi.AccountApi* | [**addIPsToAllowedList**](docs/AccountApi.md#addIPsToAllowedList) | **POST** /api/v1/auth/access/ips | Добавление IP-адресов в список разрешенных
*TimewebCloudApi.AccountApi* | [**deleteCountriesFromAllowedList**](docs/AccountApi.md#deleteCountriesFromAllowedList) | **DELETE** /api/v1/auth/access/countries | Удаление стран из списка разрешенных
*TimewebCloudApi.AccountApi* | [**deleteIPsFromAllowedList**](docs/AccountApi.md#deleteIPsFromAllowedList) | **DELETE** /api/v1/auth/access/ips | Удаление IP-адресов из списка разрешенных
*TimewebCloudApi.AccountApi* | [**getAccountStatus**](docs/AccountApi.md#getAccountStatus) | **GET** /api/v1/account/status | Получение статуса аккаунта
*TimewebCloudApi.AccountApi* | [**getAuthAccessSettings**](docs/AccountApi.md#getAuthAccessSettings) | **GET** /api/v1/auth/access | Получить информацию о ограничениях авторизации пользователя
*TimewebCloudApi.AccountApi* | [**getCountries**](docs/AccountApi.md#getCountries) | **GET** /api/v1/auth/access/countries | Получение списка стран
*TimewebCloudApi.AccountApi* | [**getNotificationSettings**](docs/AccountApi.md#getNotificationSettings) | **GET** /api/v1/account/notification-settings | Получение настроек уведомлений аккаунта
*TimewebCloudApi.AccountApi* | [**updateAuthRestrictionsByCountries**](docs/AccountApi.md#updateAuthRestrictionsByCountries) | **POST** /api/v1/auth/access/countries/enabled | Включение/отключение ограничений по стране
*TimewebCloudApi.AccountApi* | [**updateAuthRestrictionsByIP**](docs/AccountApi.md#updateAuthRestrictionsByIP) | **POST** /api/v1/auth/access/ips/enabled | Включение/отключение ограничений по IP-адресу
*TimewebCloudApi.AccountApi* | [**updateNotificationSettings**](docs/AccountApi.md#updateNotificationSettings) | **PATCH** /api/v1/account/notification-settings | Изменение настроек уведомлений аккаунта
*TimewebCloudApi.AppsApi* | [**addProvider**](docs/AppsApi.md#addProvider) | **POST** /api/v1/vcs-provider | Привязка vcs провайдера
*TimewebCloudApi.AppsApi* | [**createApp**](docs/AppsApi.md#createApp) | **POST** /api/v1/apps | Создание приложения
*TimewebCloudApi.AppsApi* | [**createAppV2**](docs/AppsApi.md#createAppV2) | **POST** /api/v2/apps | Создание приложения (v2)
*TimewebCloudApi.AppsApi* | [**createDeploy**](docs/AppsApi.md#createDeploy) | **POST** /api/v1/apps/{app_id}/deploy | Запуск деплоя приложения
*TimewebCloudApi.AppsApi* | [**deleteApp**](docs/AppsApi.md#deleteApp) | **DELETE** /api/v1/apps/{app_id} | Удаление приложения
*TimewebCloudApi.AppsApi* | [**deleteProvider**](docs/AppsApi.md#deleteProvider) | **DELETE** /api/v1/vcs-provider/{provider_id} | Отвязка vcs провайдера от аккаунта
*TimewebCloudApi.AppsApi* | [**deployAction**](docs/AppsApi.md#deployAction) | **POST** /api/v1/apps/{app_id}/deploy/{deploy_id}/stop | Остановка деплоя приложения
*TimewebCloudApi.AppsApi* | [**getApp**](docs/AppsApi.md#getApp) | **GET** /api/v1/apps/{app_id} | Получение приложения по id
*TimewebCloudApi.AppsApi* | [**getAppDeploys**](docs/AppsApi.md#getAppDeploys) | **GET** /api/v1/apps/{app_id}/deploys | Получение списка деплоев приложения
*TimewebCloudApi.AppsApi* | [**getAppLogs**](docs/AppsApi.md#getAppLogs) | **GET** /api/v1/apps/{app_id}/logs | Получение логов приложения
*TimewebCloudApi.AppsApi* | [**getAppStatistics**](docs/AppsApi.md#getAppStatistics) | **GET** /api/v1/apps/{app_id}/statistics | Получение статистики приложения
*TimewebCloudApi.AppsApi* | [**getApps**](docs/AppsApi.md#getApps) | **GET** /api/v1/apps | Получение списка приложений
*TimewebCloudApi.AppsApi* | [**getAppsPresets**](docs/AppsApi.md#getAppsPresets) | **GET** /api/v1/presets/apps | Получение списка доступных тарифов для приложения
*TimewebCloudApi.AppsApi* | [**getBranches**](docs/AppsApi.md#getBranches) | **GET** /api/v1/vcs-provider/{provider_id}/repository/{repository_id} | Получение списка веток репозитория
*TimewebCloudApi.AppsApi* | [**getCommits**](docs/AppsApi.md#getCommits) | **GET** /api/v1/vcs-provider/{provider_id}/repository/{repository_id}/branch | Получение списка коммитов ветки репозитория
*TimewebCloudApi.AppsApi* | [**getDeployLogs**](docs/AppsApi.md#getDeployLogs) | **GET** /api/v1/apps/{app_id}/deploy/{deploy_id}/logs | Получение логов деплоя приложения
*TimewebCloudApi.AppsApi* | [**getDeploySettings**](docs/AppsApi.md#getDeploySettings) | **GET** /api/v1/deploy-settings/apps | Получение списка дефолтных настроек деплоя для приложения
*TimewebCloudApi.AppsApi* | [**getFrameworks**](docs/AppsApi.md#getFrameworks) | **GET** /api/v1/frameworks/apps | Получение списка доступных фреймворков для приложения
*TimewebCloudApi.AppsApi* | [**getProviders**](docs/AppsApi.md#getProviders) | **GET** /api/v1/vcs-provider | Получение списка vcs провайдеров
*TimewebCloudApi.AppsApi* | [**getRepositories**](docs/AppsApi.md#getRepositories) | **GET** /api/v1/vcs-provider/{provider_id} | Получение списка репозиториев vcs провайдера
*TimewebCloudApi.AppsApi* | [**updateAppSettings**](docs/AppsApi.md#updateAppSettings) | **PATCH** /api/v1/apps/{app_id} | Изменение настроек приложения
*TimewebCloudApi.AppsApi* | [**updateAppState**](docs/AppsApi.md#updateAppState) | **PATCH** /api/v1/apps/{app_id}/action/{action} | Изменение состояния приложения
*TimewebCloudApi.BalancersApi* | [**addIPsToBalancer**](docs/BalancersApi.md#addIPsToBalancer) | **POST** /api/v1/balancers/{balancer_id}/ips | Добавление IP-адресов к балансировщику
*TimewebCloudApi.BalancersApi* | [**createBalancer**](docs/BalancersApi.md#createBalancer) | **POST** /api/v1/balancers | Создание бaлансировщика
*TimewebCloudApi.BalancersApi* | [**createBalancerRule**](docs/BalancersApi.md#createBalancerRule) | **POST** /api/v1/balancers/{balancer_id}/rules | Создание правила для балансировщика
*TimewebCloudApi.BalancersApi* | [**deleteBalancer**](docs/BalancersApi.md#deleteBalancer) | **DELETE** /api/v1/balancers/{balancer_id} | Удаление балансировщика
*TimewebCloudApi.BalancersApi* | [**deleteBalancerRule**](docs/BalancersApi.md#deleteBalancerRule) | **DELETE** /api/v1/balancers/{balancer_id}/rules/{rule_id} | Удаление правила для балансировщика
*TimewebCloudApi.BalancersApi* | [**deleteIPsFromBalancer**](docs/BalancersApi.md#deleteIPsFromBalancer) | **DELETE** /api/v1/balancers/{balancer_id}/ips | Удаление IP-адресов из балансировщика
*TimewebCloudApi.BalancersApi* | [**getBalancer**](docs/BalancersApi.md#getBalancer) | **GET** /api/v1/balancers/{balancer_id} | Получение бaлансировщика
*TimewebCloudApi.BalancersApi* | [**getBalancerIPs**](docs/BalancersApi.md#getBalancerIPs) | **GET** /api/v1/balancers/{balancer_id}/ips | Получение списка IP-адресов балансировщика
*TimewebCloudApi.BalancersApi* | [**getBalancerRules**](docs/BalancersApi.md#getBalancerRules) | **GET** /api/v1/balancers/{balancer_id}/rules | Получение правил балансировщика
*TimewebCloudApi.BalancersApi* | [**getBalancers**](docs/BalancersApi.md#getBalancers) | **GET** /api/v1/balancers | Получение списка всех бaлансировщиков
*TimewebCloudApi.BalancersApi* | [**getBalancersPresets**](docs/BalancersApi.md#getBalancersPresets) | **GET** /api/v1/presets/balancers | Получение списка тарифов для балансировщика
*TimewebCloudApi.BalancersApi* | [**updateBalancer**](docs/BalancersApi.md#updateBalancer) | **PATCH** /api/v1/balancers/{balancer_id} | Обновление балансировщика
*TimewebCloudApi.BalancersApi* | [**updateBalancerRule**](docs/BalancersApi.md#updateBalancerRule) | **PATCH** /api/v1/balancers/{balancer_id}/rules/{rule_id} | Обновление правила для балансировщика
*TimewebCloudApi.CDNApi* | [**addCdnCertificate**](docs/CDNApi.md#addCdnCertificate) | **POST** /api/v1/cdn/certificates | Загрузка собственного сертификата CDN
*TimewebCloudApi.CDNApi* | [**archiveCdnCertificateTask**](docs/CDNApi.md#archiveCdnCertificateTask) | **POST** /api/v1/cdn/certificates/tasks/{task_id}/archive | Архивация задачи на выпуск сертификата
*TimewebCloudApi.CDNApi* | [**clearCdnResourceCache**](docs/CDNApi.md#clearCdnResourceCache) | **POST** /api/v1/cdn/http-resources/{resource_id}/clear-cache | Очистка кэша CDN-ресурса
*TimewebCloudApi.CDNApi* | [**createCdnResource**](docs/CDNApi.md#createCdnResource) | **POST** /api/v1/cdn/http-resources | Создание CDN-ресурса
*TimewebCloudApi.CDNApi* | [**deleteCdnCertificate**](docs/CDNApi.md#deleteCdnCertificate) | **DELETE** /api/v1/cdn/certificates/{certificate_id} | Удаление сертификата CDN
*TimewebCloudApi.CDNApi* | [**deleteCdnResource**](docs/CDNApi.md#deleteCdnResource) | **DELETE** /api/v1/cdn/http-resources/{resource_id} | Удаление CDN-ресурса
*TimewebCloudApi.CDNApi* | [**getCdnCertificateTasks**](docs/CDNApi.md#getCdnCertificateTasks) | **GET** /api/v1/cdn/certificates/tasks | Получение списка задач на выпуск сертификатов
*TimewebCloudApi.CDNApi* | [**getCdnCertificates**](docs/CDNApi.md#getCdnCertificates) | **GET** /api/v1/cdn/certificates | Получение списка сертификатов CDN
*TimewebCloudApi.CDNApi* | [**getCdnOriginNodes**](docs/CDNApi.md#getCdnOriginNodes) | **GET** /api/v1/cdn/nodes/origin | Получение списка подсетей узлов CDN
*TimewebCloudApi.CDNApi* | [**getCdnPresets**](docs/CDNApi.md#getCdnPresets) | **GET** /api/v1/cdn/presets | Получение списка тарифов CDN
*TimewebCloudApi.CDNApi* | [**getCdnResource**](docs/CDNApi.md#getCdnResource) | **GET** /api/v1/cdn/http-resources/{resource_id} | Получение CDN-ресурса
*TimewebCloudApi.CDNApi* | [**getCdnResourceConfiguration**](docs/CDNApi.md#getCdnResourceConfiguration) | **GET** /api/v1/cdn/http-resources/{resource_id}/configuration | Получение конфигурации CDN-ресурса
*TimewebCloudApi.CDNApi* | [**getCdnResourceNodes**](docs/CDNApi.md#getCdnResourceNodes) | **GET** /api/v1/cdn/nodes/http-resources/{resource_id} | Получение списка раздающих узлов CDN-ресурса
*TimewebCloudApi.CDNApi* | [**getCdnResourceStatistics**](docs/CDNApi.md#getCdnResourceStatistics) | **GET** /api/v1/cdn/http-resources/{resource_id}/statistics | Получение статистики CDN-ресурса
*TimewebCloudApi.CDNApi* | [**getCdnResources**](docs/CDNApi.md#getCdnResources) | **GET** /api/v1/cdn/http-resources | Получение списка CDN-ресурсов
*TimewebCloudApi.CDNApi* | [**issueCdnCertificate**](docs/CDNApi.md#issueCdnCertificate) | **POST** /api/v1/cdn/certificates/issue | Выпуск сертификата Let&#39;s Encrypt для CDN-ресурса
*TimewebCloudApi.CDNApi* | [**preloadCdnResourceCache**](docs/CDNApi.md#preloadCdnResourceCache) | **POST** /api/v1/cdn/http-resources/{resource_id}/preload-cache | Предварительная загрузка кэша CDN-ресурса
*TimewebCloudApi.CDNApi* | [**resumeCdnResource**](docs/CDNApi.md#resumeCdnResource) | **POST** /api/v1/cdn/http-resources/{resource_id}/resume | Возобновление раздачи CDN-ресурса
*TimewebCloudApi.CDNApi* | [**suspendCdnResource**](docs/CDNApi.md#suspendCdnResource) | **POST** /api/v1/cdn/http-resources/{resource_id}/suspend | Приостановка раздачи CDN-ресурса
*TimewebCloudApi.CDNApi* | [**updateCdnResource**](docs/CDNApi.md#updateCdnResource) | **PATCH** /api/v1/cdn/http-resources/{resource_id} | Изменение CDN-ресурса
*TimewebCloudApi.ContainerRegistryApi* | [**createRegistry**](docs/ContainerRegistryApi.md#createRegistry) | **POST** /api/v1/container-registry | Создание реестра
*TimewebCloudApi.ContainerRegistryApi* | [**deleteRegistry**](docs/ContainerRegistryApi.md#deleteRegistry) | **DELETE** /api/v1/container-registry/{registry_id} | Удаление реестра
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistries**](docs/ContainerRegistryApi.md#getRegistries) | **GET** /api/v1/container-registry | Получение списка реестров контейнеров
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistry**](docs/ContainerRegistryApi.md#getRegistry) | **GET** /api/v1/container-registry/{registry_id} | Получение информации о реестре
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistryGcScanReport**](docs/ContainerRegistryApi.md#getRegistryGcScanReport) | **GET** /api/v1/container-registry/{registry_id}/gc-scans/{scan_id}/report | Скачивание текстового отчёта сканирования реестра
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistryGcScans**](docs/ContainerRegistryApi.md#getRegistryGcScans) | **GET** /api/v1/container-registry/{registry_id}/gc-scans | Получение истории сканирований реестра
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistryPresets**](docs/ContainerRegistryApi.md#getRegistryPresets) | **GET** /api/v1/container-registry/presets | Получение списка тарифов
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistryRepositories**](docs/ContainerRegistryApi.md#getRegistryRepositories) | **GET** /api/v1/container-registry/{registry_id}/repositories | Получение списка репозиториев
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistryRepositoriesTags**](docs/ContainerRegistryApi.md#getRegistryRepositoriesTags) | **GET** /api/v1/container-registry/{registry_id}/repositories/tags | Получение списка репозиториев и их тегов
*TimewebCloudApi.ContainerRegistryApi* | [**getRegistryRetentionRules**](docs/ContainerRegistryApi.md#getRegistryRetentionRules) | **GET** /api/v1/container-registry/{registry_id}/retention-rules | Получение правил политики удаления образов
*TimewebCloudApi.ContainerRegistryApi* | [**startRegistryGcScan**](docs/ContainerRegistryApi.md#startRegistryGcScan) | **POST** /api/v1/container-registry/{registry_id}/gc-scans | Запуск ручного сканирования реестра
*TimewebCloudApi.ContainerRegistryApi* | [**updateRegistry**](docs/ContainerRegistryApi.md#updateRegistry) | **PATCH** /api/v1/container-registry/{registry_id} | Обновление информации о реестре
*TimewebCloudApi.ContainerRegistryApi* | [**updateRegistryRetentionRules**](docs/ContainerRegistryApi.md#updateRegistryRetentionRules) | **PUT** /api/v1/container-registry/{registry_id}/retention-rules | Сохранение правил политики удаления образов
*TimewebCloudApi.DatabasesApi* | [**createDatabaseBackup**](docs/DatabasesApi.md#createDatabaseBackup) | **POST** /api/v1/dbs/{db_id}/backups | Создание бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**createDatabaseBackupDownloadUrl**](docs/DatabasesApi.md#createDatabaseBackupDownloadUrl) | **POST** /api/v1/dbs/{db_id}/backups/{backup_id}/download-url | Получение ссылки для скачивания бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**createDatabaseCluster**](docs/DatabasesApi.md#createDatabaseCluster) | **POST** /api/v1/databases | Создание кластера базы данных
*TimewebCloudApi.DatabasesApi* | [**createDatabaseInstance**](docs/DatabasesApi.md#createDatabaseInstance) | **POST** /api/v1/databases/{db_cluster_id}/instances | Создание инстанса базы данных
*TimewebCloudApi.DatabasesApi* | [**createDatabaseS3Backup**](docs/DatabasesApi.md#createDatabaseS3Backup) | **POST** /api/v2/databases/{db_id}/backups | Создание S3-бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**createDatabaseUser**](docs/DatabasesApi.md#createDatabaseUser) | **POST** /api/v1/databases/{db_cluster_id}/admins | Создание пользователя базы данных
*TimewebCloudApi.DatabasesApi* | [**deleteDatabaseBackup**](docs/DatabasesApi.md#deleteDatabaseBackup) | **DELETE** /api/v1/dbs/{db_id}/backups/{backup_id} | Удаление бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**deleteDatabaseCluster**](docs/DatabasesApi.md#deleteDatabaseCluster) | **DELETE** /api/v1/databases/{db_cluster_id} | Удаление кластера базы данных
*TimewebCloudApi.DatabasesApi* | [**deleteDatabaseInstance**](docs/DatabasesApi.md#deleteDatabaseInstance) | **DELETE** /api/v1/databases/{db_cluster_id}/instances/{instance_id} | Удаление инстанса базы данных
*TimewebCloudApi.DatabasesApi* | [**deleteDatabaseS3Backup**](docs/DatabasesApi.md#deleteDatabaseS3Backup) | **DELETE** /api/v2/databases/{db_id}/backups/{backup_id} | Удаление S3-бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**deleteDatabaseUser**](docs/DatabasesApi.md#deleteDatabaseUser) | **DELETE** /api/v1/databases/{db_cluster_id}/admins/{admin_id} | Удаление пользователя базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseAutoBackupsSettings**](docs/DatabasesApi.md#getDatabaseAutoBackupsSettings) | **GET** /api/v1/dbs/{db_id}/auto-backups | Получение настроек автобэкапов базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseBackup**](docs/DatabasesApi.md#getDatabaseBackup) | **GET** /api/v1/dbs/{db_id}/backups/{backup_id} | Получение бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseBackups**](docs/DatabasesApi.md#getDatabaseBackups) | **GET** /api/v1/dbs/{db_id}/backups | Список бэкапов базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseCluster**](docs/DatabasesApi.md#getDatabaseCluster) | **GET** /api/v1/databases/{db_cluster_id} | Получение кластера базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseClusterReplicas**](docs/DatabasesApi.md#getDatabaseClusterReplicas) | **GET** /api/v1/databases/{db_cluster_id}/replicas | Получение списка реплик кластера базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseClusterTypes**](docs/DatabasesApi.md#getDatabaseClusterTypes) | **GET** /api/v1/database-types | Получение списка типов кластеров баз данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseClusters**](docs/DatabasesApi.md#getDatabaseClusters) | **GET** /api/v1/databases | Получение списка кластеров баз данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseConfigurators**](docs/DatabasesApi.md#getDatabaseConfigurators) | **GET** /api/v1/configurator/databases | Получение списка конфигураторов баз данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseDefaultParameters**](docs/DatabasesApi.md#getDatabaseDefaultParameters) | **GET** /api/v1/dbs/default-parameters | Получение рекомендуемых значений параметров баз данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseInstance**](docs/DatabasesApi.md#getDatabaseInstance) | **GET** /api/v1/databases/{db_cluster_id}/instances/{instance_id} | Получение инстанса базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseInstances**](docs/DatabasesApi.md#getDatabaseInstances) | **GET** /api/v1/databases/{db_cluster_id}/instances | Получение списка инстансов баз данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseParameters**](docs/DatabasesApi.md#getDatabaseParameters) | **GET** /api/v1/dbs/parameters | Получение списка параметров баз данных
*TimewebCloudApi.DatabasesApi* | [**getDatabasePreset**](docs/DatabasesApi.md#getDatabasePreset) | **GET** /api/v2/dbs/presets/{preset_id} | Получение тарифа для базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabasePrivileges**](docs/DatabasesApi.md#getDatabasePrivileges) | **GET** /api/v1/databases/{db_cluster_id}/privileges | Получение привилегий кластера базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseS3Backup**](docs/DatabasesApi.md#getDatabaseS3Backup) | **GET** /api/v2/databases/{db_id}/backups/{backup_id} | Получение S3-бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseS3Backups**](docs/DatabasesApi.md#getDatabaseS3Backups) | **GET** /api/v2/databases/{db_id}/backups | Список S3-бэкапов базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseUser**](docs/DatabasesApi.md#getDatabaseUser) | **GET** /api/v1/databases/{db_cluster_id}/admins/{admin_id} | Получение пользователя базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabaseUsers**](docs/DatabasesApi.md#getDatabaseUsers) | **GET** /api/v1/databases/{db_cluster_id}/admins | Получение списка пользователей базы данных
*TimewebCloudApi.DatabasesApi* | [**getDatabasesPresets**](docs/DatabasesApi.md#getDatabasesPresets) | **GET** /api/v2/presets/dbs | Получение списка тарифов для баз данных
*TimewebCloudApi.DatabasesApi* | [**performDatabaseClusterAction**](docs/DatabasesApi.md#performDatabaseClusterAction) | **POST** /api/v1/databases/{db_cluster_id}/action | Выполнение действия над кластером базы данных
*TimewebCloudApi.DatabasesApi* | [**restoreDatabaseFromBackup**](docs/DatabasesApi.md#restoreDatabaseFromBackup) | **PUT** /api/v1/dbs/{db_id}/backups/{backup_id} | Восстановление базы данных из бэкапа
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseAutoBackupsSettings**](docs/DatabasesApi.md#updateDatabaseAutoBackupsSettings) | **PATCH** /api/v1/dbs/{db_id}/auto-backups | Изменение настроек автобэкапов базы данных
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseBackup**](docs/DatabasesApi.md#updateDatabaseBackup) | **PATCH** /api/v1/dbs/{db_id}/backups/{backup_id} | Изменение комментария к бэкапу базы данных
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseCluster**](docs/DatabasesApi.md#updateDatabaseCluster) | **PATCH** /api/v1/databases/{db_cluster_id} | Изменение кластера базы данных
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseClusterV2**](docs/DatabasesApi.md#updateDatabaseClusterV2) | **PATCH** /api/v2/databases/{db_cluster_id} | Изменение кластера базы данных (v2)
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseInstance**](docs/DatabasesApi.md#updateDatabaseInstance) | **PATCH** /api/v1/databases/{db_cluster_id}/instances/{instance_id} | Изменение инстанса базы данных
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseS3Backup**](docs/DatabasesApi.md#updateDatabaseS3Backup) | **PATCH** /api/v2/databases/{db_id}/backups/{backup_id} | Изменение комментария S3-бэкапа базы данных
*TimewebCloudApi.DatabasesApi* | [**updateDatabaseUser**](docs/DatabasesApi.md#updateDatabaseUser) | **PATCH** /api/v1/databases/{db_cluster_id}/admins/{admin_id} | Изменение пользователя базы данных
*TimewebCloudApi.DedicatedServersApi* | [**createDedicatedServer**](docs/DedicatedServersApi.md#createDedicatedServer) | **POST** /api/v1/dedicated-servers | Создание выделенного сервера
*TimewebCloudApi.DedicatedServersApi* | [**deleteDedicatedServer**](docs/DedicatedServersApi.md#deleteDedicatedServer) | **DELETE** /api/v1/dedicated-servers/{dedicated_id} | Удаление выделенного сервера
*TimewebCloudApi.DedicatedServersApi* | [**getDedicatedServer**](docs/DedicatedServersApi.md#getDedicatedServer) | **GET** /api/v1/dedicated-servers/{dedicated_id} | Получение выделенного сервера
*TimewebCloudApi.DedicatedServersApi* | [**getDedicatedServerPresetAdditionalServices**](docs/DedicatedServersApi.md#getDedicatedServerPresetAdditionalServices) | **GET** /api/v1/presets/dedicated-servers/{preset_id}/additional-services | Получение дополнительных услуг для выделенного сервера
*TimewebCloudApi.DedicatedServersApi* | [**getDedicatedServers**](docs/DedicatedServersApi.md#getDedicatedServers) | **GET** /api/v1/dedicated-servers | Получение списка выделенных серверов
*TimewebCloudApi.DedicatedServersApi* | [**getDedicatedServersPresets**](docs/DedicatedServersApi.md#getDedicatedServersPresets) | **GET** /api/v1/presets/dedicated-servers | Получение списка тарифов для выделенного сервера
*TimewebCloudApi.DedicatedServersApi* | [**updateDedicatedServer**](docs/DedicatedServersApi.md#updateDedicatedServer) | **PATCH** /api/v1/dedicated-servers/{dedicated_id} | Обновление выделенного сервера
*TimewebCloudApi.DomainsApi* | [**addDomain**](docs/DomainsApi.md#addDomain) | **POST** /api/v1/add-domain/{fqdn} | Добавление домена на аккаунт
*TimewebCloudApi.DomainsApi* | [**addSubdomain**](docs/DomainsApi.md#addSubdomain) | **POST** /api/v1/domains/{fqdn}/subdomains/{subdomain} | Добавление поддомена
*TimewebCloudApi.DomainsApi* | [**checkDomain**](docs/DomainsApi.md#checkDomain) | **GET** /api/v1/check-domain/{fqdn} | Проверить, доступен ли домен для регистрации
*TimewebCloudApi.DomainsApi* | [**createDomainDNSRecord**](docs/DomainsApi.md#createDomainDNSRecord) | **POST** /api/v1/domains/{fqdn}/dns-records | Добавить информацию о DNS-записи для домена или поддомена
*TimewebCloudApi.DomainsApi* | [**createDomainDNSRecordV2**](docs/DomainsApi.md#createDomainDNSRecordV2) | **POST** /api/v2/domains/{fqdn}/dns-records | Добавить информацию о DNS-записи для домена или поддомена
*TimewebCloudApi.DomainsApi* | [**createDomainRequest**](docs/DomainsApi.md#createDomainRequest) | **POST** /api/v1/domains-requests | Создание заявки на регистрацию/продление/трансфер домена
*TimewebCloudApi.DomainsApi* | [**createPerson**](docs/DomainsApi.md#createPerson) | **POST** /api/v1/persons | Создание администратора доменов
*TimewebCloudApi.DomainsApi* | [**deleteDomain**](docs/DomainsApi.md#deleteDomain) | **DELETE** /api/v1/domains/{fqdn} | Удаление домена
*TimewebCloudApi.DomainsApi* | [**deleteDomainDNSRecord**](docs/DomainsApi.md#deleteDomainDNSRecord) | **DELETE** /api/v1/domains/{fqdn}/dns-records/{record_id} | Удалить информацию о DNS-записи для домена или поддомена
*TimewebCloudApi.DomainsApi* | [**deleteDomainDNSRecordV2**](docs/DomainsApi.md#deleteDomainDNSRecordV2) | **DELETE** /api/v2/domains/{fqdn}/dns-records/{record_id} | Удалить информацию о DNS-записи для домена или поддомена
*TimewebCloudApi.DomainsApi* | [**deletePerson**](docs/DomainsApi.md#deletePerson) | **DELETE** /api/v1/persons/{person_id} | Удаление администратора доменов
*TimewebCloudApi.DomainsApi* | [**deleteSubdomain**](docs/DomainsApi.md#deleteSubdomain) | **DELETE** /api/v1/domains/{fqdn}/subdomains/{subdomain} | Удаление поддомена
*TimewebCloudApi.DomainsApi* | [**getDomain**](docs/DomainsApi.md#getDomain) | **GET** /api/v1/domains/{fqdn} | Получение информации о домене
*TimewebCloudApi.DomainsApi* | [**getDomainDNSRecords**](docs/DomainsApi.md#getDomainDNSRecords) | **GET** /api/v1/domains/{fqdn}/dns-records | Получить информацию обо всех пользовательских DNS-записях домена или поддомена
*TimewebCloudApi.DomainsApi* | [**getDomainDNSRecordsV2**](docs/DomainsApi.md#getDomainDNSRecordsV2) | **GET** /api/v2/domains/{fqdn}/dns-records | Получить информацию обо всех пользовательских DNS-записях домена или поддомена
*TimewebCloudApi.DomainsApi* | [**getDomainDefaultDNSRecords**](docs/DomainsApi.md#getDomainDefaultDNSRecords) | **GET** /api/v1/domains/{fqdn}/default-dns-records | Получить информацию обо всех DNS-записях по умолчанию домена или поддомена
*TimewebCloudApi.DomainsApi* | [**getDomainNameServers**](docs/DomainsApi.md#getDomainNameServers) | **GET** /api/v1/domains/{fqdn}/name-servers | Получение списка name-серверов домена
*TimewebCloudApi.DomainsApi* | [**getDomainRequest**](docs/DomainsApi.md#getDomainRequest) | **GET** /api/v1/domains-requests/{request_id} | Получение заявки на регистрацию/продление/трансфер домена
*TimewebCloudApi.DomainsApi* | [**getDomainRequests**](docs/DomainsApi.md#getDomainRequests) | **GET** /api/v1/domains-requests | Получение списка заявок на регистрацию/продление/трансфер домена
*TimewebCloudApi.DomainsApi* | [**getDomains**](docs/DomainsApi.md#getDomains) | **GET** /api/v1/domains | Получение списка всех доменов
*TimewebCloudApi.DomainsApi* | [**getPerson**](docs/DomainsApi.md#getPerson) | **GET** /api/v1/persons/{person_id} | Получение администратора доменов
*TimewebCloudApi.DomainsApi* | [**getPersons**](docs/DomainsApi.md#getPersons) | **GET** /api/v1/persons | Получение списка администраторов доменов
*TimewebCloudApi.DomainsApi* | [**getTLD**](docs/DomainsApi.md#getTLD) | **GET** /api/v1/tlds/{tld_id} | Получить информацию о доменной зоне по ID
*TimewebCloudApi.DomainsApi* | [**getTLDs**](docs/DomainsApi.md#getTLDs) | **GET** /api/v1/tlds | Получить информацию о доменных зонах
*TimewebCloudApi.DomainsApi* | [**updateDomainAutoProlongation**](docs/DomainsApi.md#updateDomainAutoProlongation) | **PATCH** /api/v1/domains/{fqdn} | Включение/выключение автопродления домена
*TimewebCloudApi.DomainsApi* | [**updateDomainDNSRecord**](docs/DomainsApi.md#updateDomainDNSRecord) | **PATCH** /api/v1/domains/{fqdn}/dns-records/{record_id} | Обновить информацию о DNS-записи домена или поддомена
*TimewebCloudApi.DomainsApi* | [**updateDomainDNSRecordV2**](docs/DomainsApi.md#updateDomainDNSRecordV2) | **PATCH** /api/v2/domains/{fqdn}/dns-records/{record_id} | Обновить информацию о DNS-записи домена или поддомена
*TimewebCloudApi.DomainsApi* | [**updateDomainNameServers**](docs/DomainsApi.md#updateDomainNameServers) | **PUT** /api/v1/domains/{fqdn}/name-servers | Изменение name-серверов домена
*TimewebCloudApi.DomainsApi* | [**updateDomainRequest**](docs/DomainsApi.md#updateDomainRequest) | **PATCH** /api/v1/domains-requests/{request_id} | Оплата/обновление заявки на регистрацию/продление/трансфер домена
*TimewebCloudApi.DomainsApi* | [**updatePerson**](docs/DomainsApi.md#updatePerson) | **PUT** /api/v1/persons/{person_id} | Обновление контактных данных администратора доменов
*TimewebCloudApi.FirewallApi* | [**addResourceToGroup**](docs/FirewallApi.md#addResourceToGroup) | **POST** /api/v1/firewall/groups/{group_id}/resources/{resource_id} | Линковка ресурса в firewall group
*TimewebCloudApi.FirewallApi* | [**createGroup**](docs/FirewallApi.md#createGroup) | **POST** /api/v1/firewall/groups | Создание группы правил
*TimewebCloudApi.FirewallApi* | [**createGroupRule**](docs/FirewallApi.md#createGroupRule) | **POST** /api/v1/firewall/groups/{group_id}/rules | Создание firewall правила
*TimewebCloudApi.FirewallApi* | [**deleteGroup**](docs/FirewallApi.md#deleteGroup) | **DELETE** /api/v1/firewall/groups/{group_id} | Удаление группы правил
*TimewebCloudApi.FirewallApi* | [**deleteGroupRule**](docs/FirewallApi.md#deleteGroupRule) | **DELETE** /api/v1/firewall/groups/{group_id}/rules/{rule_id} | Удаление firewall правила
*TimewebCloudApi.FirewallApi* | [**deleteResourceFromGroup**](docs/FirewallApi.md#deleteResourceFromGroup) | **DELETE** /api/v1/firewall/groups/{group_id}/resources/{resource_id} | Отлинковка ресурса из firewall group
*TimewebCloudApi.FirewallApi* | [**getGroup**](docs/FirewallApi.md#getGroup) | **GET** /api/v1/firewall/groups/{group_id} | Получение информации о группе правил
*TimewebCloudApi.FirewallApi* | [**getGroupResources**](docs/FirewallApi.md#getGroupResources) | **GET** /api/v1/firewall/groups/{group_id}/resources | Получение слинкованных ресурсов
*TimewebCloudApi.FirewallApi* | [**getGroupRule**](docs/FirewallApi.md#getGroupRule) | **GET** /api/v1/firewall/groups/{group_id}/rules/{rule_id} | Получение информации о правиле
*TimewebCloudApi.FirewallApi* | [**getGroupRules**](docs/FirewallApi.md#getGroupRules) | **GET** /api/v1/firewall/groups/{group_id}/rules | Получение списка правил
*TimewebCloudApi.FirewallApi* | [**getGroups**](docs/FirewallApi.md#getGroups) | **GET** /api/v1/firewall/groups | Получение групп правил
*TimewebCloudApi.FirewallApi* | [**getRulesForResource**](docs/FirewallApi.md#getRulesForResource) | **GET** /api/v1/firewall/service/{resource_type}/{resource_id} | Получение групп правил для ресурса
*TimewebCloudApi.FirewallApi* | [**updateGroup**](docs/FirewallApi.md#updateGroup) | **PATCH** /api/v1/firewall/groups/{group_id} | Обновление группы правил
*TimewebCloudApi.FirewallApi* | [**updateGroupRule**](docs/FirewallApi.md#updateGroupRule) | **PATCH** /api/v1/firewall/groups/{group_id}/rules/{rule_id} | Обновление firewall правила
*TimewebCloudApi.FloatingIPApi* | [**bindFloatingIp**](docs/FloatingIPApi.md#bindFloatingIp) | **POST** /api/v1/floating-ips/{floating_ip_id}/bind | Привязать IP к сервису
*TimewebCloudApi.FloatingIPApi* | [**createFloatingIp**](docs/FloatingIPApi.md#createFloatingIp) | **POST** /api/v1/floating-ips | Создание плавающего IP
*TimewebCloudApi.FloatingIPApi* | [**deleteFloatingIP**](docs/FloatingIPApi.md#deleteFloatingIP) | **DELETE** /api/v1/floating-ips/{floating_ip_id} | Удаление плавающего IP по ID
*TimewebCloudApi.FloatingIPApi* | [**getFloatingIp**](docs/FloatingIPApi.md#getFloatingIp) | **GET** /api/v1/floating-ips/{floating_ip_id} | Получение плавающего IP
*TimewebCloudApi.FloatingIPApi* | [**getFloatingIps**](docs/FloatingIPApi.md#getFloatingIps) | **GET** /api/v1/floating-ips | Получение списка плавающих IP
*TimewebCloudApi.FloatingIPApi* | [**unbindFloatingIp**](docs/FloatingIPApi.md#unbindFloatingIp) | **POST** /api/v1/floating-ips/{floating_ip_id}/unbind | Отвязать IP от сервиса
*TimewebCloudApi.FloatingIPApi* | [**updateFloatingIP**](docs/FloatingIPApi.md#updateFloatingIP) | **PATCH** /api/v1/floating-ips/{floating_ip_id} | Изменение плавающего IP по ID
*TimewebCloudApi.ImagesApi* | [**createImage**](docs/ImagesApi.md#createImage) | **POST** /api/v1/images | Создание образа
*TimewebCloudApi.ImagesApi* | [**createImageDownloadUrl**](docs/ImagesApi.md#createImageDownloadUrl) | **POST** /api/v1/images/{image_id}/download-url | Создание ссылки на скачивание образа
*TimewebCloudApi.ImagesApi* | [**deleteImage**](docs/ImagesApi.md#deleteImage) | **DELETE** /api/v1/images/{image_id} | Удаление образа
*TimewebCloudApi.ImagesApi* | [**deleteImageDownloadURL**](docs/ImagesApi.md#deleteImageDownloadURL) | **DELETE** /api/v1/images/{image_id}/download-url/{image_url_id} | Удаление ссылки на образ
*TimewebCloudApi.ImagesApi* | [**getImage**](docs/ImagesApi.md#getImage) | **GET** /api/v1/images/{image_id} | Получение информации о образе
*TimewebCloudApi.ImagesApi* | [**getImageDownloadURL**](docs/ImagesApi.md#getImageDownloadURL) | **GET** /api/v1/images/{image_id}/download-url/{image_url_id} | Получение информации о ссылке на скачивание образа
*TimewebCloudApi.ImagesApi* | [**getImageDownloadURLs**](docs/ImagesApi.md#getImageDownloadURLs) | **GET** /api/v1/images/{image_id}/download-url | Получение информации о ссылках на скачивание образов
*TimewebCloudApi.ImagesApi* | [**getImageUploadUrl**](docs/ImagesApi.md#getImageUploadUrl) | **GET** /api/v1/images/{image_id}/upload-url | Получение ссылки на загрузку образа
*TimewebCloudApi.ImagesApi* | [**getImages**](docs/ImagesApi.md#getImages) | **GET** /api/v1/images | Получение списка образов
*TimewebCloudApi.ImagesApi* | [**updateImage**](docs/ImagesApi.md#updateImage) | **PATCH** /api/v1/images/{image_id} | Обновление информации о образе
*TimewebCloudApi.ImagesApi* | [**uploadImage**](docs/ImagesApi.md#uploadImage) | **POST** /api/v1/images/{image_id} | Загрузка образа
*TimewebCloudApi.KnowledgeBasesApi* | [**addAdditionalTokenPackageToKnowledgebase**](docs/KnowledgeBasesApi.md#addAdditionalTokenPackageToKnowledgebase) | **POST** /api/v1/cloud-ai/knowledge-bases/{id}/add-additional-token-package | Покупка дополнительных пакетов токенов
*TimewebCloudApi.KnowledgeBasesApi* | [**createKnowledgebase**](docs/KnowledgeBasesApi.md#createKnowledgebase) | **POST** /api/v1/cloud-ai/knowledge-bases | Создание базы знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**createKnowledgebaseDocument**](docs/KnowledgeBasesApi.md#createKnowledgebaseDocument) | **POST** /api/v1/cloud-ai/knowledge-bases/{id}/documents | Добавление документа по ссылке
*TimewebCloudApi.KnowledgeBasesApi* | [**deleteDocument**](docs/KnowledgeBasesApi.md#deleteDocument) | **DELETE** /api/v1/cloud-ai/knowledge-bases/{id}/documents/{document_id} | Удаление документа из базы знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**deleteKnowledgebase**](docs/KnowledgeBasesApi.md#deleteKnowledgebase) | **DELETE** /api/v1/cloud-ai/knowledge-bases/{id} | Удаление базы знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**downloadDocument**](docs/KnowledgeBasesApi.md#downloadDocument) | **GET** /api/v1/cloud-ai/knowledge-bases/{id}/documents/{document_id}/download | Скачивание файла документа
*TimewebCloudApi.KnowledgeBasesApi* | [**getKnowledgebase**](docs/KnowledgeBasesApi.md#getKnowledgebase) | **GET** /api/v1/cloud-ai/knowledge-bases/{id} | Получение базы знаний со списком документов
*TimewebCloudApi.KnowledgeBasesApi* | [**getKnowledgebaseDocumentsV2**](docs/KnowledgeBasesApi.md#getKnowledgebaseDocumentsV2) | **GET** /api/v2/cloud-ai/knowledge-bases/{id}/documents | Получение списка документов базы знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**getKnowledgebaseV3**](docs/KnowledgeBasesApi.md#getKnowledgebaseV3) | **GET** /api/v3/cloud-ai/knowledge-bases/{id} | Получение базы знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**getKnowledgebases**](docs/KnowledgeBasesApi.md#getKnowledgebases) | **GET** /api/v1/cloud-ai/knowledge-bases | Получение списка баз знаний (v1)
*TimewebCloudApi.KnowledgeBasesApi* | [**getKnowledgebasesV2**](docs/KnowledgeBasesApi.md#getKnowledgebasesV2) | **GET** /api/v2/cloud-ai/knowledge-bases | Получение списка баз знаний (v2)
*TimewebCloudApi.KnowledgeBasesApi* | [**getKnowledgebasesV3**](docs/KnowledgeBasesApi.md#getKnowledgebasesV3) | **GET** /api/v3/cloud-ai/knowledge-bases | Получение списка баз знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**linkKnowledgebaseToAgent**](docs/KnowledgeBasesApi.md#linkKnowledgebaseToAgent) | **POST** /api/v1/cloud-ai/knowledge-bases/{id}/link/{agent_id} | Привязка базы знаний к агенту
*TimewebCloudApi.KnowledgeBasesApi* | [**reindexDocument**](docs/KnowledgeBasesApi.md#reindexDocument) | **POST** /api/v1/cloud-ai/knowledge-bases/{id}/documents/{document_id}/reindex | Переиндексация документа
*TimewebCloudApi.KnowledgeBasesApi* | [**unlinkKnowledgebaseFromAgent**](docs/KnowledgeBasesApi.md#unlinkKnowledgebaseFromAgent) | **DELETE** /api/v1/cloud-ai/knowledge-bases/{id}/link/{agent_id} | Отвязка базы знаний от агента
*TimewebCloudApi.KnowledgeBasesApi* | [**updateKnowledgebase**](docs/KnowledgeBasesApi.md#updateKnowledgebase) | **PATCH** /api/v1/cloud-ai/knowledge-bases/{id} | Изменение базы знаний
*TimewebCloudApi.KnowledgeBasesApi* | [**updateKnowledgebaseAgentLink**](docs/KnowledgeBasesApi.md#updateKnowledgebaseAgentLink) | **PATCH** /api/v1/cloud-ai/knowledge-bases/{id}/link/{agent_id} | Изменение режима поиска по базе знаний для агента
*TimewebCloudApi.KnowledgeBasesApi* | [**updateKnowledgebaseDocument**](docs/KnowledgeBasesApi.md#updateKnowledgebaseDocument) | **PATCH** /api/v1/cloud-ai/knowledge-bases/{id}/documents/{document_id} | Изменение документа
*TimewebCloudApi.KnowledgeBasesApi* | [**uploadFilesToKnowledgebase**](docs/KnowledgeBasesApi.md#uploadFilesToKnowledgebase) | **POST** /api/v1/cloud-ai/knowledge-bases/{id}/upload | Загрузка файлов в базу знаний
*TimewebCloudApi.KubernetesApi* | [**createCluster**](docs/KubernetesApi.md#createCluster) | **POST** /api/v1/k8s/clusters | Создание кластера
*TimewebCloudApi.KubernetesApi* | [**createClusterNodeGroup**](docs/KubernetesApi.md#createClusterNodeGroup) | **POST** /api/v1/k8s/clusters/{cluster_id}/groups | Создание группы нод
*TimewebCloudApi.KubernetesApi* | [**deleteCluster**](docs/KubernetesApi.md#deleteCluster) | **DELETE** /api/v1/k8s/clusters/{cluster_id} | Удаление кластера
*TimewebCloudApi.KubernetesApi* | [**deleteClusterNode**](docs/KubernetesApi.md#deleteClusterNode) | **DELETE** /api/v1/k8s/clusters/{cluster_id}/nodes/{node_id} | Удаление ноды
*TimewebCloudApi.KubernetesApi* | [**deleteClusterNodeGroup**](docs/KubernetesApi.md#deleteClusterNodeGroup) | **DELETE** /api/v1/k8s/clusters/{cluster_id}/groups/{group_id} | Удаление группы нод
*TimewebCloudApi.KubernetesApi* | [**deleteKubernetesAddons**](docs/KubernetesApi.md#deleteKubernetesAddons) | **DELETE** /api/v1/k8s/clusters/{cluster_id}/addons/{addon_id} | Удаление дополнения
*TimewebCloudApi.KubernetesApi* | [**getCluster**](docs/KubernetesApi.md#getCluster) | **GET** /api/v1/k8s/clusters/{cluster_id} | Получение информации о кластере
*TimewebCloudApi.KubernetesApi* | [**getClusterKubeconfig**](docs/KubernetesApi.md#getClusterKubeconfig) | **GET** /api/v1/k8s/clusters/{cluster_id}/kubeconfig | Получение файла kubeconfig
*TimewebCloudApi.KubernetesApi* | [**getClusterNodeGroup**](docs/KubernetesApi.md#getClusterNodeGroup) | **GET** /api/v1/k8s/clusters/{cluster_id}/groups/{group_id} | Получение информации о группе нод
*TimewebCloudApi.KubernetesApi* | [**getClusterNodeGroups**](docs/KubernetesApi.md#getClusterNodeGroups) | **GET** /api/v1/k8s/clusters/{cluster_id}/groups | Получение групп нод кластера
*TimewebCloudApi.KubernetesApi* | [**getClusterNodes**](docs/KubernetesApi.md#getClusterNodes) | **GET** /api/v1/k8s/clusters/{cluster_id}/nodes | Получение списка нод
*TimewebCloudApi.KubernetesApi* | [**getClusterNodesFromGroup**](docs/KubernetesApi.md#getClusterNodesFromGroup) | **GET** /api/v1/k8s/clusters/{cluster_id}/groups/{group_id}/nodes | Получение списка нод, принадлежащих группе
*TimewebCloudApi.KubernetesApi* | [**getClusters**](docs/KubernetesApi.md#getClusters) | **GET** /api/v1/k8s/clusters | Получение списка кластеров
*TimewebCloudApi.KubernetesApi* | [**getK8SNetworkDrivers**](docs/KubernetesApi.md#getK8SNetworkDrivers) | **GET** /api/v1/k8s/network-drivers | Получение списка сетевых драйверов k8s
*TimewebCloudApi.KubernetesApi* | [**getK8SVersions**](docs/KubernetesApi.md#getK8SVersions) | **GET** /api/v1/k8s/k8s-versions | Получение списка версий k8s
*TimewebCloudApi.KubernetesApi* | [**getKubernetesAddons**](docs/KubernetesApi.md#getKubernetesAddons) | **GET** /api/v1/k8s/clusters/{cluster_id}/addons | Получение списка установленных дополнений
*TimewebCloudApi.KubernetesApi* | [**getKubernetesAddonsConfig**](docs/KubernetesApi.md#getKubernetesAddonsConfig) | **GET** /api/v1/k8s/clusters/{cluster_id}/addons-configs | Получение списка конфигураций дополнений
*TimewebCloudApi.KubernetesApi* | [**getKubernetesPresets**](docs/KubernetesApi.md#getKubernetesPresets) | **GET** /api/v1/presets/k8s | Получение списка тарифов
*TimewebCloudApi.KubernetesApi* | [**increaseCountOfNodesInGroup**](docs/KubernetesApi.md#increaseCountOfNodesInGroup) | **POST** /api/v1/k8s/clusters/{cluster_id}/groups/{group_id}/nodes | Увеличение количества нод в группе на указанное количество
*TimewebCloudApi.KubernetesApi* | [**postKubernetesAddons**](docs/KubernetesApi.md#postKubernetesAddons) | **POST** /api/v1/k8s/clusters/{cluster_id}/addons | Установка дополнения
*TimewebCloudApi.KubernetesApi* | [**postKubernetesAddonsUpdate**](docs/KubernetesApi.md#postKubernetesAddonsUpdate) | **POST** /api/v1/k8s/clusters/{cluster_id}/addons/{addon_id} | Изменение конфигурации дополнения
*TimewebCloudApi.KubernetesApi* | [**reduceCountOfNodesInGroup**](docs/KubernetesApi.md#reduceCountOfNodesInGroup) | **DELETE** /api/v1/k8s/clusters/{cluster_id}/groups/{group_id}/nodes | Уменьшение количества нод в группе на указанное количество
*TimewebCloudApi.KubernetesApi* | [**updateCluster**](docs/KubernetesApi.md#updateCluster) | **PATCH** /api/v1/k8s/clusters/{cluster_id} | Обновление информации о кластере
*TimewebCloudApi.KubernetesApi* | [**updateClusterVersion**](docs/KubernetesApi.md#updateClusterVersion) | **PATCH** /api/v1/k8s/clusters/{cluster_id}/versions/update | Обновление версии кластера
*TimewebCloudApi.LocationsApi* | [**getLocations**](docs/LocationsApi.md#getLocations) | **GET** /api/v2/locations | Получение списка локаций
*TimewebCloudApi.MCPApi* | [**connectAgentToolToAgent**](docs/MCPApi.md#connectAgentToolToAgent) | **POST** /api/v1/cloud-ai/agents/{agent_id}/tools | Подключение MCP-инструмента к агенту
*TimewebCloudApi.MCPApi* | [**createAgentTool**](docs/MCPApi.md#createAgentTool) | **POST** /api/v1/cloud-ai/tools | Подключение собственного MCP-сервера
*TimewebCloudApi.MCPApi* | [**deleteAgentTool**](docs/MCPApi.md#deleteAgentTool) | **DELETE** /api/v1/cloud-ai/tools/{id} | Удаление MCP-инструмента
*TimewebCloudApi.MCPApi* | [**deleteMcpSearchSession**](docs/MCPApi.md#deleteMcpSearchSession) | **DELETE** /api/v1/mcp/search | Завершение сессии сервера MCP с поиском инструментов
*TimewebCloudApi.MCPApi* | [**deleteMcpSession**](docs/MCPApi.md#deleteMcpSession) | **DELETE** /api/v1/mcp | Завершение сессии сервера MCP
*TimewebCloudApi.MCPApi* | [**disconnectAgentToolFromAgent**](docs/MCPApi.md#disconnectAgentToolFromAgent) | **DELETE** /api/v1/cloud-ai/agents/{agent_id}/tools/{tool_id} | Отключение MCP-инструмента от агента
*TimewebCloudApi.MCPApi* | [**getAgentTool**](docs/MCPApi.md#getAgentTool) | **GET** /api/v1/cloud-ai/tools/{id} | Получение MCP-инструмента
*TimewebCloudApi.MCPApi* | [**getAgentToolOAuth2AuthorizeUrl**](docs/MCPApi.md#getAgentToolOAuth2AuthorizeUrl) | **GET** /api/v1/cloud-ai/tools/oauth2/authorize-url/{tool_id} | Получение ссылки на OAuth2-авторизацию инструмента
*TimewebCloudApi.MCPApi* | [**getAgentToolTemplatePrices**](docs/MCPApi.md#getAgentToolTemplatePrices) | **GET** /api/v1/cloud-ai/tools/templates/prices | Получение цен системных инструментов
*TimewebCloudApi.MCPApi* | [**getAgentToolTemplates**](docs/MCPApi.md#getAgentToolTemplates) | **GET** /api/v1/cloud-ai/tools/templates/marketplace | Получение шаблонов MCP-инструментов из маркетплейса
*TimewebCloudApi.MCPApi* | [**getAgentTools**](docs/MCPApi.md#getAgentTools) | **GET** /api/v1/cloud-ai/tools | Получение списка MCP-инструментов
*TimewebCloudApi.MCPApi* | [**getAgentToolsByAgent**](docs/MCPApi.md#getAgentToolsByAgent) | **GET** /api/v1/cloud-ai/agents/{agent_id}/tools | Получение MCP-инструментов агента
*TimewebCloudApi.MCPApi* | [**installAgentToolFromTemplate**](docs/MCPApi.md#installAgentToolFromTemplate) | **POST** /api/v1/cloud-ai/tools/install | Установка MCP-инструмента из маркетплейса
*TimewebCloudApi.MCPApi* | [**openMcpSearchStream**](docs/MCPApi.md#openMcpSearchStream) | **GET** /api/v1/mcp/search | Открытие потока событий сервера MCP с поиском инструментов
*TimewebCloudApi.MCPApi* | [**openMcpStream**](docs/MCPApi.md#openMcpStream) | **GET** /api/v1/mcp | Открытие потока событий сервера MCP
*TimewebCloudApi.MCPApi* | [**refreshAgentToolMethods**](docs/MCPApi.md#refreshAgentToolMethods) | **POST** /api/v1/cloud-ai/tools/{id}/refresh-methods | Обновление списка методов MCP-инструмента
*TimewebCloudApi.MCPApi* | [**sendMcpMessage**](docs/MCPApi.md#sendMcpMessage) | **POST** /api/v1/mcp | Отправка JSON-RPC-сообщения серверу MCP
*TimewebCloudApi.MCPApi* | [**sendMcpSearchMessage**](docs/MCPApi.md#sendMcpSearchMessage) | **POST** /api/v1/mcp/search | Отправка JSON-RPC-сообщения серверу MCP с поиском инструментов
*TimewebCloudApi.MCPApi* | [**updateAgentTool**](docs/MCPApi.md#updateAgentTool) | **PUT** /api/v1/cloud-ai/tools/{id} | Изменение MCP-инструмента
*TimewebCloudApi.MCPApi* | [**updateAgentToolConnection**](docs/MCPApi.md#updateAgentToolConnection) | **PUT** /api/v1/cloud-ai/agents/{agent_id}/tools/{tool_id} | Изменение разрешённых методов MCP-инструмента у агента
*TimewebCloudApi.MailApi* | [**createDomainMailbox**](docs/MailApi.md#createDomainMailbox) | **POST** /api/v1/mail/domains/{domain} | Создание почтового ящика
*TimewebCloudApi.MailApi* | [**createDomainMailboxV2**](docs/MailApi.md#createDomainMailboxV2) | **POST** /api/v2/mail/domains/{domain} | Создание почтового ящика
*TimewebCloudApi.MailApi* | [**createMultipleDomainMailboxes**](docs/MailApi.md#createMultipleDomainMailboxes) | **POST** /api/v1/mail/domains/{domain}/batch | Множественное создание почтовых ящиков
*TimewebCloudApi.MailApi* | [**createMultipleDomainMailboxesV2**](docs/MailApi.md#createMultipleDomainMailboxesV2) | **POST** /api/v2/mail/domains/{domain}/batch | Множественное создание почтовых ящиков
*TimewebCloudApi.MailApi* | [**deleteMailbox**](docs/MailApi.md#deleteMailbox) | **DELETE** /api/v1/mail/domains/{domain}/mailboxes/{mailbox} | Удаление почтового ящика
*TimewebCloudApi.MailApi* | [**getAllMailboxesV2**](docs/MailApi.md#getAllMailboxesV2) | **GET** /api/v2/mail | Получение списка всех почтовых ящиков аккаунта
*TimewebCloudApi.MailApi* | [**getDomainMailInfo**](docs/MailApi.md#getDomainMailInfo) | **GET** /api/v1/mail/domains/{domain}/info | Получение почтовой информации о домене
*TimewebCloudApi.MailApi* | [**getDomainMailboxes**](docs/MailApi.md#getDomainMailboxes) | **GET** /api/v1/mail/domains/{domain} | Получение списка почтовых ящиков домена
*TimewebCloudApi.MailApi* | [**getMailbox**](docs/MailApi.md#getMailbox) | **GET** /api/v1/mail/domains/{domain}/mailboxes/{mailbox} | Получение почтового ящика
*TimewebCloudApi.MailApi* | [**getMailboxV2**](docs/MailApi.md#getMailboxV2) | **GET** /api/v2/mail/domains/{domain}/mailboxes/{mailbox} | Получение почтового ящика
*TimewebCloudApi.MailApi* | [**getMailboxes**](docs/MailApi.md#getMailboxes) | **GET** /api/v1/mail | Получение списка почтовых ящиков аккаунта
*TimewebCloudApi.MailApi* | [**updateDomainMailInfo**](docs/MailApi.md#updateDomainMailInfo) | **PATCH** /api/v1/mail/domains/{domain}/info | Изменение почтовой информации о домене
*TimewebCloudApi.MailApi* | [**updateMailbox**](docs/MailApi.md#updateMailbox) | **PATCH** /api/v1/mail/domains/{domain}/mailboxes/{mailbox} | Изменение почтового ящика
*TimewebCloudApi.MailApi* | [**updateMailboxV2**](docs/MailApi.md#updateMailboxV2) | **PATCH** /api/v2/mail/domains/{domain}/mailboxes/{mailbox} | Изменение почтового ящика
*TimewebCloudApi.NetworkDrivesApi* | [**createNetworkDrive**](docs/NetworkDrivesApi.md#createNetworkDrive) | **POST** /api/v1/network-drives | Создание сетевого диска
*TimewebCloudApi.NetworkDrivesApi* | [**deleteNetworkDrive**](docs/NetworkDrivesApi.md#deleteNetworkDrive) | **DELETE** /api/v1/network-drives/{network_drive_id} | Удаление сетевого диска по идентификатору
*TimewebCloudApi.NetworkDrivesApi* | [**getNetworkDrive**](docs/NetworkDrivesApi.md#getNetworkDrive) | **GET** /api/v1/network-drives/{network_drive_id} | Получение сетевого диска
*TimewebCloudApi.NetworkDrivesApi* | [**getNetworkDrives**](docs/NetworkDrivesApi.md#getNetworkDrives) | **GET** /api/v1/network-drives | Получение списка cетевых дисков
*TimewebCloudApi.NetworkDrivesApi* | [**getNetworkDrivesAvailableResources**](docs/NetworkDrivesApi.md#getNetworkDrivesAvailableResources) | **GET** /api/v1/network-drives/available-resources | Получение списка сервисов доступных для подключения диска
*TimewebCloudApi.NetworkDrivesApi* | [**getNetworkDrivesPresets**](docs/NetworkDrivesApi.md#getNetworkDrivesPresets) | **GET** /api/v1/presets/network-drives | Получение списка доступных тарифов для сетевого диска
*TimewebCloudApi.NetworkDrivesApi* | [**mountNetworkDrive**](docs/NetworkDrivesApi.md#mountNetworkDrive) | **POST** /api/v1/network-drives/{network_drive_id}/mount | Подключить сетевой диск к сервису
*TimewebCloudApi.NetworkDrivesApi* | [**unmountNetworkDrive**](docs/NetworkDrivesApi.md#unmountNetworkDrive) | **POST** /api/v1/network-drives/{network_drive_id}/unmount | Отключить сетевой диск от сервиса
*TimewebCloudApi.NetworkDrivesApi* | [**updateNetworkDrive**](docs/NetworkDrivesApi.md#updateNetworkDrive) | **PATCH** /api/v1/network-drives/{network_drive_id} | Изменение сетевого диска по ID
*TimewebCloudApi.PaymentsApi* | [**getAccountDeductions**](docs/PaymentsApi.md#getAccountDeductions) | **GET** /api/v1/account/charges | Получение истории списаний
*TimewebCloudApi.PaymentsApi* | [**getFinances**](docs/PaymentsApi.md#getFinances) | **GET** /api/v1/account/finances | Получение платежной информации
*TimewebCloudApi.PaymentsApi* | [**getServicePrices**](docs/PaymentsApi.md#getServicePrices) | **GET** /api/v1/account/services/cost | Получение стоимости сервисов
*TimewebCloudApi.ProjectsApi* | [**addBalancerToProject**](docs/ProjectsApi.md#addBalancerToProject) | **POST** /api/v1/projects/{project_id}/resources/balancers | Добавление балансировщика в проект
*TimewebCloudApi.ProjectsApi* | [**addClusterToProject**](docs/ProjectsApi.md#addClusterToProject) | **POST** /api/v1/projects/{project_id}/resources/clusters | Добавление кластера в проект
*TimewebCloudApi.ProjectsApi* | [**addDatabaseToProject**](docs/ProjectsApi.md#addDatabaseToProject) | **POST** /api/v1/projects/{project_id}/resources/databases | Добавление базы данных в проект
*TimewebCloudApi.ProjectsApi* | [**addDedicatedServerToProject**](docs/ProjectsApi.md#addDedicatedServerToProject) | **POST** /api/v1/projects/{project_id}/resources/dedicated | Добавление выделенного сервера в проект
*TimewebCloudApi.ProjectsApi* | [**addServerToProject**](docs/ProjectsApi.md#addServerToProject) | **POST** /api/v1/projects/{project_id}/resources/servers | Добавление сервера в проект
*TimewebCloudApi.ProjectsApi* | [**addStorageToProject**](docs/ProjectsApi.md#addStorageToProject) | **POST** /api/v1/projects/{project_id}/resources/buckets | Добавление хранилища в проект
*TimewebCloudApi.ProjectsApi* | [**createProject**](docs/ProjectsApi.md#createProject) | **POST** /api/v1/projects | Создание проекта
*TimewebCloudApi.ProjectsApi* | [**deleteProject**](docs/ProjectsApi.md#deleteProject) | **DELETE** /api/v1/projects/{project_id} | Удаление проекта
*TimewebCloudApi.ProjectsApi* | [**getAccountBalancers**](docs/ProjectsApi.md#getAccountBalancers) | **GET** /api/v1/projects/resources/balancers | Получение списка всех балансировщиков на аккаунте
*TimewebCloudApi.ProjectsApi* | [**getAccountClusters**](docs/ProjectsApi.md#getAccountClusters) | **GET** /api/v1/projects/resources/clusters | Получение списка всех кластеров на аккаунте
*TimewebCloudApi.ProjectsApi* | [**getAccountDatabases**](docs/ProjectsApi.md#getAccountDatabases) | **GET** /api/v1/projects/resources/databases | Получение списка всех баз данных на аккаунте
*TimewebCloudApi.ProjectsApi* | [**getAccountDedicatedServers**](docs/ProjectsApi.md#getAccountDedicatedServers) | **GET** /api/v1/projects/resources/dedicated | Получение списка всех выделенных серверов на аккаунте
*TimewebCloudApi.ProjectsApi* | [**getAccountServers**](docs/ProjectsApi.md#getAccountServers) | **GET** /api/v1/projects/resources/servers | Получение списка всех серверов на аккаунте
*TimewebCloudApi.ProjectsApi* | [**getAccountStorages**](docs/ProjectsApi.md#getAccountStorages) | **GET** /api/v1/projects/resources/buckets | Получение списка всех хранилищ на аккаунте
*TimewebCloudApi.ProjectsApi* | [**getAllProjectResources**](docs/ProjectsApi.md#getAllProjectResources) | **GET** /api/v1/projects/{project_id}/resources | Получение всех ресурсов проекта
*TimewebCloudApi.ProjectsApi* | [**getProject**](docs/ProjectsApi.md#getProject) | **GET** /api/v1/projects/{project_id} | Получение проекта по ID
*TimewebCloudApi.ProjectsApi* | [**getProjectBalancers**](docs/ProjectsApi.md#getProjectBalancers) | **GET** /api/v1/projects/{project_id}/resources/balancers | Получение списка балансировщиков проекта
*TimewebCloudApi.ProjectsApi* | [**getProjectClusters**](docs/ProjectsApi.md#getProjectClusters) | **GET** /api/v1/projects/{project_id}/resources/clusters | Получение списка кластеров проекта
*TimewebCloudApi.ProjectsApi* | [**getProjectDatabases**](docs/ProjectsApi.md#getProjectDatabases) | **GET** /api/v1/projects/{project_id}/resources/databases | Получение списка баз данных проекта
*TimewebCloudApi.ProjectsApi* | [**getProjectDedicatedServers**](docs/ProjectsApi.md#getProjectDedicatedServers) | **GET** /api/v1/projects/{project_id}/resources/dedicated | Получение списка выделенных серверов проекта
*TimewebCloudApi.ProjectsApi* | [**getProjectServers**](docs/ProjectsApi.md#getProjectServers) | **GET** /api/v1/projects/{project_id}/resources/servers | Получение списка серверов проекта
*TimewebCloudApi.ProjectsApi* | [**getProjectStorages**](docs/ProjectsApi.md#getProjectStorages) | **GET** /api/v1/projects/{project_id}/resources/buckets | Получение списка хранилищ проекта
*TimewebCloudApi.ProjectsApi* | [**getProjects**](docs/ProjectsApi.md#getProjects) | **GET** /api/v1/projects | Получение списка проектов
*TimewebCloudApi.ProjectsApi* | [**transferResourceToAnotherProject**](docs/ProjectsApi.md#transferResourceToAnotherProject) | **PUT** /api/v1/projects/{project_id}/resources/transfer | Перенести ресурс в другой проект
*TimewebCloudApi.ProjectsApi* | [**updateProject**](docs/ProjectsApi.md#updateProject) | **PUT** /api/v1/projects/{project_id} | Изменение проекта
*TimewebCloudApi.RoutersApi* | [**addNetworks**](docs/RoutersApi.md#addNetworks) | **POST** /api/v1/routers/{router_id}/networks | Подключение сетей к роутеру
*TimewebCloudApi.RoutersApi* | [**createRouter**](docs/RoutersApi.md#createRouter) | **POST** /api/v1/routers | Создание роутера
*TimewebCloudApi.RoutersApi* | [**deleteDnat**](docs/RoutersApi.md#deleteDnat) | **DELETE** /api/v1/routers/{router_id}/dnat-rules/{dnat_id} | Удаление правила проброса портов
*TimewebCloudApi.RoutersApi* | [**deleteRouter**](docs/RoutersApi.md#deleteRouter) | **DELETE** /api/v1/routers/{router_id} | Удаление роутера
*TimewebCloudApi.RoutersApi* | [**deleteRouterNat**](docs/RoutersApi.md#deleteRouterNat) | **DELETE** /api/v1/routers/{router_id}/networks/{network_name}/nat | Выключение NAT для сети
*TimewebCloudApi.RoutersApi* | [**deleteRouterNetwork**](docs/RoutersApi.md#deleteRouterNetwork) | **DELETE** /api/v1/routers/{router_id}/networks/{network_name} | Удаление сети из роутера
*TimewebCloudApi.RoutersApi* | [**deleteStaticRoute**](docs/RoutersApi.md#deleteStaticRoute) | **DELETE** /api/v1/routers/{router_id}/static-routes/{static_route_id} | Удаление статического маршрута
*TimewebCloudApi.RoutersApi* | [**getAvailableStaticRoutes**](docs/RoutersApi.md#getAvailableStaticRoutes) | **GET** /api/v1/routers/{router_id}/static-routes/available | Получение доступных подсетей для статических маршрутов
*TimewebCloudApi.RoutersApi* | [**getDnat**](docs/RoutersApi.md#getDnat) | **GET** /api/v1/routers/{router_id}/dnat-rules | Получение списка правил проброса портов
*TimewebCloudApi.RoutersApi* | [**getDnatRule**](docs/RoutersApi.md#getDnatRule) | **GET** /api/v1/routers/{router_id}/dnat-rules/{dnat_id} | Получение правила проброса портов
*TimewebCloudApi.RoutersApi* | [**getNetworks**](docs/RoutersApi.md#getNetworks) | **GET** /api/v1/routers/{router_id}/networks | Получение списка сетей роутера
*TimewebCloudApi.RoutersApi* | [**getRouter**](docs/RoutersApi.md#getRouter) | **GET** /api/v1/routers/{router_id} | Получение информации о роутере
*TimewebCloudApi.RoutersApi* | [**getRouterAvailableNetworks**](docs/RoutersApi.md#getRouterAvailableNetworks) | **GET** /api/v1/routers/networks/available | Получение списка доступных сетей
*TimewebCloudApi.RoutersApi* | [**getRouterPresets**](docs/RoutersApi.md#getRouterPresets) | **GET** /api/v1/presets/routers | Получение списка тарифов роутеров
*TimewebCloudApi.RoutersApi* | [**getRouterStatistics**](docs/RoutersApi.md#getRouterStatistics) | **GET** /api/v1/routers/{router_id}/statistics/{time_from}/{period}/{keys} | Получение статистики роутера
*TimewebCloudApi.RoutersApi* | [**getRouters**](docs/RoutersApi.md#getRouters) | **GET** /api/v1/routers | Получение списка роутеров
*TimewebCloudApi.RoutersApi* | [**getStaticRoutes**](docs/RoutersApi.md#getStaticRoutes) | **GET** /api/v1/routers/{router_id}/static-routes | Получение списка статических маршрутов
*TimewebCloudApi.RoutersApi* | [**patchNetwork**](docs/RoutersApi.md#patchNetwork) | **PATCH** /api/v1/routers/{router_id}/networks/{network_name} | Обновление информации о сети
*TimewebCloudApi.RoutersApi* | [**patchNetworks**](docs/RoutersApi.md#patchNetworks) | **PATCH** /api/v1/routers/{router_id}/networks | Обновление сетей роутера
*TimewebCloudApi.RoutersApi* | [**postDnat**](docs/RoutersApi.md#postDnat) | **POST** /api/v1/routers/{router_id}/dnat-rules | Добавление правила проброса портов
*TimewebCloudApi.RoutersApi* | [**postStaticRoute**](docs/RoutersApi.md#postStaticRoute) | **POST** /api/v1/routers/{router_id}/static-routes | Добавление статического маршрута
*TimewebCloudApi.RoutersApi* | [**updateRouter**](docs/RoutersApi.md#updateRouter) | **PATCH** /api/v1/routers/{router_id} | Обновление информации о роутере
*TimewebCloudApi.RoutersApi* | [**updateRouterNat**](docs/RoutersApi.md#updateRouterNat) | **PATCH** /api/v1/routers/{router_id}/networks/{network_name}/nat | Включение NAT для сети
*TimewebCloudApi.S3Api* | [**addStorageSubdomainCertificate**](docs/S3Api.md#addStorageSubdomainCertificate) | **POST** /api/v1/storages/certificates/generate | Добавление сертификата для поддомена хранилища
*TimewebCloudApi.S3Api* | [**addStorageSubdomains**](docs/S3Api.md#addStorageSubdomains) | **POST** /api/v1/storages/buckets/{bucket_id}/subdomains | Добавление поддоменов для хранилища
*TimewebCloudApi.S3Api* | [**createStorage**](docs/S3Api.md#createStorage) | **POST** /api/v1/storages/buckets | Создание хранилища
*TimewebCloudApi.S3Api* | [**deleteStorage**](docs/S3Api.md#deleteStorage) | **DELETE** /api/v1/storages/buckets/{bucket_id} | Удаление хранилища на аккаунте
*TimewebCloudApi.S3Api* | [**deleteStorageSubdomains**](docs/S3Api.md#deleteStorageSubdomains) | **DELETE** /api/v1/storages/buckets/{bucket_id}/subdomains | Удаление поддоменов хранилища
*TimewebCloudApi.S3Api* | [**getStorage**](docs/S3Api.md#getStorage) | **GET** /api/v1/storages/buckets/{bucket_id} | Получение хранилища по ID
*TimewebCloudApi.S3Api* | [**getStorageSubdomains**](docs/S3Api.md#getStorageSubdomains) | **GET** /api/v1/storages/buckets/{bucket_id}/subdomains | Получение списка поддоменов хранилища
*TimewebCloudApi.S3Api* | [**getStorageTransferStatus**](docs/S3Api.md#getStorageTransferStatus) | **GET** /api/v1/storages/buckets/{bucket_id}/transfer-status | Получение статуса переноса хранилища от стороннего S3 в Timeweb Cloud
*TimewebCloudApi.S3Api* | [**getStorageUsers**](docs/S3Api.md#getStorageUsers) | **GET** /api/v1/storages/users | Получение списка пользователей хранилищ аккаунта
*TimewebCloudApi.S3Api* | [**getStorages**](docs/S3Api.md#getStorages) | **GET** /api/v1/storages/buckets | Получение списка хранилищ аккаунта
*TimewebCloudApi.S3Api* | [**getStoragesPresets**](docs/S3Api.md#getStoragesPresets) | **GET** /api/v1/presets/storages | Получение списка тарифов для хранилищ
*TimewebCloudApi.S3Api* | [**transferStorage**](docs/S3Api.md#transferStorage) | **POST** /api/v1/storages/transfer | Перенос хранилища от стороннего провайдера S3 в Timeweb Cloud
*TimewebCloudApi.S3Api* | [**updateStorage**](docs/S3Api.md#updateStorage) | **PATCH** /api/v1/storages/buckets/{bucket_id} | Изменение хранилища на аккаунте
*TimewebCloudApi.S3Api* | [**updateStorageUser**](docs/S3Api.md#updateStorageUser) | **PATCH** /api/v1/storages/users/{user_id} | Изменение пароля пользователя-администратора хранилища
*TimewebCloudApi.SSHApi* | [**addKeyToServer**](docs/SSHApi.md#addKeyToServer) | **POST** /api/v1/servers/{server_id}/ssh-keys | Добавление SSH-ключей на сервер
*TimewebCloudApi.SSHApi* | [**createKey**](docs/SSHApi.md#createKey) | **POST** /api/v1/ssh-keys | Создание SSH-ключа
*TimewebCloudApi.SSHApi* | [**deleteKey**](docs/SSHApi.md#deleteKey) | **DELETE** /api/v1/ssh-keys/{ssh_key_id} | Удаление SSH-ключа по ID
*TimewebCloudApi.SSHApi* | [**deleteKeyFromServer**](docs/SSHApi.md#deleteKeyFromServer) | **DELETE** /api/v1/servers/{server_id}/ssh-keys/{ssh_key_id} | Удаление SSH-ключей с сервера
*TimewebCloudApi.SSHApi* | [**getKey**](docs/SSHApi.md#getKey) | **GET** /api/v1/ssh-keys/{ssh_key_id} | Получение SSH-ключа по ID
*TimewebCloudApi.SSHApi* | [**getKeys**](docs/SSHApi.md#getKeys) | **GET** /api/v1/ssh-keys | Получение списка SSH-ключей
*TimewebCloudApi.SSHApi* | [**updateKey**](docs/SSHApi.md#updateKey) | **PATCH** /api/v1/ssh-keys/{ssh_key_id} | Изменение SSH-ключа по ID
*TimewebCloudApi.ServersApi* | [**addServerIP**](docs/ServersApi.md#addServerIP) | **POST** /api/v1/servers/{server_id}/ips | Добавление IP-адреса сервера
*TimewebCloudApi.ServersApi* | [**cloneServer**](docs/ServersApi.md#cloneServer) | **POST** /api/v1/servers/{server_id}/clone | Клонирование сервера
*TimewebCloudApi.ServersApi* | [**commitRestorePoint**](docs/ServersApi.md#commitRestorePoint) | **POST** /api/v1/restore-points/{vds_id}/commit | Фиксация снапшота
*TimewebCloudApi.ServersApi* | [**createRestorePoint**](docs/ServersApi.md#createRestorePoint) | **POST** /api/v1/restore-points/{vds_id}/create | Создание снапшота
*TimewebCloudApi.ServersApi* | [**createServer**](docs/ServersApi.md#createServer) | **POST** /api/v1/servers | Создание сервера
*TimewebCloudApi.ServersApi* | [**createServerDisk**](docs/ServersApi.md#createServerDisk) | **POST** /api/v1/servers/{server_id}/disks | Создание диска сервера
*TimewebCloudApi.ServersApi* | [**createServerDiskBackup**](docs/ServersApi.md#createServerDiskBackup) | **POST** /api/v1/servers/{server_id}/disks/{disk_id}/backups | Создание бэкапа диска сервера
*TimewebCloudApi.ServersApi* | [**createServerDiskBackupDownloadUrl**](docs/ServersApi.md#createServerDiskBackupDownloadUrl) | **POST** /api/v1/servers/{server_id}/disks/{disk_id}/backups/{backup_id}/download-url | Получение ссылки для скачивания бэкапа диска сервера
*TimewebCloudApi.ServersApi* | [**deleteServer**](docs/ServersApi.md#deleteServer) | **DELETE** /api/v1/servers/{server_id} | Удаление сервера
*TimewebCloudApi.ServersApi* | [**deleteServerDisk**](docs/ServersApi.md#deleteServerDisk) | **DELETE** /api/v1/servers/{server_id}/disks/{disk_id} | Удаление диска сервера
*TimewebCloudApi.ServersApi* | [**deleteServerDiskBackup**](docs/ServersApi.md#deleteServerDiskBackup) | **DELETE** /api/v1/servers/{server_id}/disks/{disk_id}/backups/{backup_id} | Удаление бэкапа диска сервера
*TimewebCloudApi.ServersApi* | [**deleteServerIP**](docs/ServersApi.md#deleteServerIP) | **DELETE** /api/v1/servers/{server_id}/ips | Удаление IP-адреса сервера
*TimewebCloudApi.ServersApi* | [**getConfigurators**](docs/ServersApi.md#getConfigurators) | **GET** /api/v1/configurator/servers | Получение списка конфигураторов серверов
*TimewebCloudApi.ServersApi* | [**getOsList**](docs/ServersApi.md#getOsList) | **GET** /api/v1/os/servers | Получение списка операционных систем
*TimewebCloudApi.ServersApi* | [**getRestorePoint**](docs/ServersApi.md#getRestorePoint) | **GET** /api/v1/restore-points/{vds_id} | Получение снапшота сервера
*TimewebCloudApi.ServersApi* | [**getRestorePoints**](docs/ServersApi.md#getRestorePoints) | **GET** /api/v1/restore-points | Получение списка снапшотов
*TimewebCloudApi.ServersApi* | [**getServer**](docs/ServersApi.md#getServer) | **GET** /api/v1/servers/{server_id} | Получение сервера
*TimewebCloudApi.ServersApi* | [**getServerDisk**](docs/ServersApi.md#getServerDisk) | **GET** /api/v1/servers/{server_id}/disks/{disk_id} | Получение диска сервера
*TimewebCloudApi.ServersApi* | [**getServerDiskAutoBackupSettings**](docs/ServersApi.md#getServerDiskAutoBackupSettings) | **GET** /api/v1/servers/{server_id}/disks/{disk_id}/auto-backups | Получить настройки автобэкапов диска сервера
*TimewebCloudApi.ServersApi* | [**getServerDiskBackup**](docs/ServersApi.md#getServerDiskBackup) | **GET** /api/v1/servers/{server_id}/disks/{disk_id}/backups/{backup_id} | Получение бэкапа диска сервера
*TimewebCloudApi.ServersApi* | [**getServerDiskBackups**](docs/ServersApi.md#getServerDiskBackups) | **GET** /api/v1/servers/{server_id}/disks/{disk_id}/backups | Получение списка бэкапов диска сервера
*TimewebCloudApi.ServersApi* | [**getServerDisks**](docs/ServersApi.md#getServerDisks) | **GET** /api/v1/servers/{server_id}/disks | Получение списка дисков сервера
*TimewebCloudApi.ServersApi* | [**getServerIPs**](docs/ServersApi.md#getServerIPs) | **GET** /api/v1/servers/{server_id}/ips | Получение списка IP-адресов сервера
*TimewebCloudApi.ServersApi* | [**getServerLogs**](docs/ServersApi.md#getServerLogs) | **GET** /api/v1/servers/{server_id}/logs | Получение списка логов сервера
*TimewebCloudApi.ServersApi* | [**getServerStatistics**](docs/ServersApi.md#getServerStatistics) | **GET** /api/v1/servers/{server_id}/statistics | Получение статистики сервера
*TimewebCloudApi.ServersApi* | [**getServerStatisticsNew**](docs/ServersApi.md#getServerStatisticsNew) | **GET** /api/v1/servers/{server_id}/statistics/{time_from}/{period}/{keys} | Получение статистики сервера
*TimewebCloudApi.ServersApi* | [**getServers**](docs/ServersApi.md#getServers) | **GET** /api/v1/servers | Получение списка серверов
*TimewebCloudApi.ServersApi* | [**getServersPresets**](docs/ServersApi.md#getServersPresets) | **GET** /api/v1/presets/servers | Получение списка тарифов серверов
*TimewebCloudApi.ServersApi* | [**getSoftware**](docs/ServersApi.md#getSoftware) | **GET** /api/v1/software/servers | Получение списка ПО из маркетплейса
*TimewebCloudApi.ServersApi* | [**hardShutdownServer**](docs/ServersApi.md#hardShutdownServer) | **POST** /api/v1/servers/{server_id}/hard-shutdown | Принудительное выключение сервера
*TimewebCloudApi.ServersApi* | [**imageUnmountAndServerReload**](docs/ServersApi.md#imageUnmountAndServerReload) | **POST** /api/v1/servers/{server_id}/image-unmount | Отмонтирование ISO образа и перезагрузка сервера
*TimewebCloudApi.ServersApi* | [**performActionOnBackup**](docs/ServersApi.md#performActionOnBackup) | **POST** /api/v1/servers/{server_id}/disks/{disk_id}/backups/{backup_id}/action | Выполнение действия над бэкапом диска сервера
*TimewebCloudApi.ServersApi* | [**performActionOnServer**](docs/ServersApi.md#performActionOnServer) | **POST** /api/v1/servers/{server_id}/action | Выполнение действия над сервером
*TimewebCloudApi.ServersApi* | [**rebootServer**](docs/ServersApi.md#rebootServer) | **POST** /api/v1/servers/{server_id}/reboot | Перезагрузка сервера
*TimewebCloudApi.ServersApi* | [**rebootServerHard**](docs/ServersApi.md#rebootServerHard) | **POST** /api/v1/servers/{server_id}/hard-reboot | Принудительная перезагрузка сервера
*TimewebCloudApi.ServersApi* | [**resetServerPassword**](docs/ServersApi.md#resetServerPassword) | **POST** /api/v1/servers/{server_id}/reset-password | Сброс пароля сервера
*TimewebCloudApi.ServersApi* | [**rollbackRestorePoint**](docs/ServersApi.md#rollbackRestorePoint) | **POST** /api/v1/restore-points/{vds_id}/rollback | Откат к снапшоту
*TimewebCloudApi.ServersApi* | [**shutdownServer**](docs/ServersApi.md#shutdownServer) | **POST** /api/v1/servers/{server_id}/shutdown | Выключение сервера
*TimewebCloudApi.ServersApi* | [**startServer**](docs/ServersApi.md#startServer) | **POST** /api/v1/servers/{server_id}/start | Запуск сервера
*TimewebCloudApi.ServersApi* | [**updateServer**](docs/ServersApi.md#updateServer) | **PATCH** /api/v1/servers/{server_id} | Изменение сервера
*TimewebCloudApi.ServersApi* | [**updateServerDisk**](docs/ServersApi.md#updateServerDisk) | **PATCH** /api/v1/servers/{server_id}/disks/{disk_id} | Изменение параметров диска сервера
*TimewebCloudApi.ServersApi* | [**updateServerDiskAutoBackupSettings**](docs/ServersApi.md#updateServerDiskAutoBackupSettings) | **PATCH** /api/v1/servers/{server_id}/disks/{disk_id}/auto-backups | Изменение настроек автобэкапов диска сервера
*TimewebCloudApi.ServersApi* | [**updateServerDiskBackup**](docs/ServersApi.md#updateServerDiskBackup) | **PATCH** /api/v1/servers/{server_id}/disks/{disk_id}/backups/{backup_id} | Изменение бэкапа диска сервера
*TimewebCloudApi.ServersApi* | [**updateServerIP**](docs/ServersApi.md#updateServerIP) | **PATCH** /api/v1/servers/{server_id}/ips | Изменение IP-адреса сервера
*TimewebCloudApi.ServersApi* | [**updateServerNAT**](docs/ServersApi.md#updateServerNAT) | **PATCH** /api/v1/servers/{server_id}/local-networks/nat-mode | Изменение правил маршрутизации трафика сервера (NAT)
*TimewebCloudApi.ServersApi* | [**updateServerOSBootMode**](docs/ServersApi.md#updateServerOSBootMode) | **POST** /api/v1/servers/{server_id}/boot-mode | Выбор типа загрузки операционной системы сервера
*TimewebCloudApi.VPCApi* | [**createVPC**](docs/VPCApi.md#createVPC) | **POST** /api/v2/vpcs | Создание VPC
*TimewebCloudApi.VPCApi* | [**deleteVPC**](docs/VPCApi.md#deleteVPC) | **DELETE** /api/v1/vpcs/{vpc_id} | Удаление VPC по ID сети
*TimewebCloudApi.VPCApi* | [**getVPC**](docs/VPCApi.md#getVPC) | **GET** /api/v2/vpcs/{vpc_id} | Получение VPC
*TimewebCloudApi.VPCApi* | [**getVPCPorts**](docs/VPCApi.md#getVPCPorts) | **GET** /api/v1/vpcs/{vpc_id}/ports | Получение списка портов для VPC
*TimewebCloudApi.VPCApi* | [**getVPCServices**](docs/VPCApi.md#getVPCServices) | **GET** /api/v2/vpcs/{vpc_id}/services | Получение списка сервисов в VPC
*TimewebCloudApi.VPCApi* | [**getVPCs**](docs/VPCApi.md#getVPCs) | **GET** /api/v2/vpcs | Получение списка VPCs
*TimewebCloudApi.VPCApi* | [**updateVPCs**](docs/VPCApi.md#updateVPCs) | **PATCH** /api/v2/vpcs/{vpc_id} | Изменение VPC по ID сети


## Documentation for Models

 - [TimewebCloudApi.AddAiSolutionTelegramBot201Response](docs/AddAiSolutionTelegramBot201Response.md)
 - [TimewebCloudApi.AddBalancerToProject200Response](docs/AddBalancerToProject200Response.md)
 - [TimewebCloudApi.AddBalancerToProjectRequest](docs/AddBalancerToProjectRequest.md)
 - [TimewebCloudApi.AddBitbucket](docs/AddBitbucket.md)
 - [TimewebCloudApi.AddCdnCertificate422Response](docs/AddCdnCertificate422Response.md)
 - [TimewebCloudApi.AddCertificate](docs/AddCertificate.md)
 - [TimewebCloudApi.AddClusterToProjectRequest](docs/AddClusterToProjectRequest.md)
 - [TimewebCloudApi.AddCountries](docs/AddCountries.md)
 - [TimewebCloudApi.AddCountriesToAllowedList201Response](docs/AddCountriesToAllowedList201Response.md)
 - [TimewebCloudApi.AddCountriesToAllowedListRequest](docs/AddCountriesToAllowedListRequest.md)
 - [TimewebCloudApi.AddDatabaseToProjectRequest](docs/AddDatabaseToProjectRequest.md)
 - [TimewebCloudApi.AddDedicatedServerToProjectRequest](docs/AddDedicatedServerToProjectRequest.md)
 - [TimewebCloudApi.AddGit](docs/AddGit.md)
 - [TimewebCloudApi.AddGithub](docs/AddGithub.md)
 - [TimewebCloudApi.AddGitlab](docs/AddGitlab.md)
 - [TimewebCloudApi.AddIPsToAllowedList201Response](docs/AddIPsToAllowedList201Response.md)
 - [TimewebCloudApi.AddIPsToAllowedListRequest](docs/AddIPsToAllowedListRequest.md)
 - [TimewebCloudApi.AddIPsToBalancerRequest](docs/AddIPsToBalancerRequest.md)
 - [TimewebCloudApi.AddIps](docs/AddIps.md)
 - [TimewebCloudApi.AddKeyToServerRequest](docs/AddKeyToServerRequest.md)
 - [TimewebCloudApi.AddProvider201Response](docs/AddProvider201Response.md)
 - [TimewebCloudApi.AddServerIP201Response](docs/AddServerIP201Response.md)
 - [TimewebCloudApi.AddServerIPRequest](docs/AddServerIPRequest.md)
 - [TimewebCloudApi.AddServerToProjectRequest](docs/AddServerToProjectRequest.md)
 - [TimewebCloudApi.AddStorageSubdomainCertificateRequest](docs/AddStorageSubdomainCertificateRequest.md)
 - [TimewebCloudApi.AddStorageSubdomains200Response](docs/AddStorageSubdomains200Response.md)
 - [TimewebCloudApi.AddStorageSubdomainsRequest](docs/AddStorageSubdomainsRequest.md)
 - [TimewebCloudApi.AddStorageToProjectRequest](docs/AddStorageToProjectRequest.md)
 - [TimewebCloudApi.AddSubdomain201Response](docs/AddSubdomain201Response.md)
 - [TimewebCloudApi.AddTokenPackage](docs/AddTokenPackage.md)
 - [TimewebCloudApi.AddedSubdomain](docs/AddedSubdomain.md)
 - [TimewebCloudApi.AddonConfigOut](docs/AddonConfigOut.md)
 - [TimewebCloudApi.AddonOut](docs/AddonOut.md)
 - [TimewebCloudApi.AddonsConfigResponse](docs/AddonsConfigResponse.md)
 - [TimewebCloudApi.AddonsResponse](docs/AddonsResponse.md)
 - [TimewebCloudApi.Agent](docs/Agent.md)
 - [TimewebCloudApi.AgentAdditionalModel](docs/AgentAdditionalModel.md)
 - [TimewebCloudApi.AgentEntityLimit](docs/AgentEntityLimit.md)
 - [TimewebCloudApi.AgentModelSettings](docs/AgentModelSettings.md)
 - [TimewebCloudApi.AgentSettings](docs/AgentSettings.md)
 - [TimewebCloudApi.AgentSkill](docs/AgentSkill.md)
 - [TimewebCloudApi.AgentTokenStatistic](docs/AgentTokenStatistic.md)
 - [TimewebCloudApi.AgentToolsInner](docs/AgentToolsInner.md)
 - [TimewebCloudApi.AgentV3](docs/AgentV3.md)
 - [TimewebCloudApi.AgentV3KnowledgeBasesInner](docs/AgentV3KnowledgeBasesInner.md)
 - [TimewebCloudApi.AgentWidgetSettings](docs/AgentWidgetSettings.md)
 - [TimewebCloudApi.AiGatewayBatch](docs/AiGatewayBatch.md)
 - [TimewebCloudApi.AiGatewayBatchCreateRequest](docs/AiGatewayBatchCreateRequest.md)
 - [TimewebCloudApi.AiGatewayBatchList](docs/AiGatewayBatchList.md)
 - [TimewebCloudApi.AiGatewayBatchRequestCounts](docs/AiGatewayBatchRequestCounts.md)
 - [TimewebCloudApi.AiGatewayChatCompletion](docs/AiGatewayChatCompletion.md)
 - [TimewebCloudApi.AiGatewayChatCompletionChoicesInner](docs/AiGatewayChatCompletionChoicesInner.md)
 - [TimewebCloudApi.AiGatewayChatCompletionChunk](docs/AiGatewayChatCompletionChunk.md)
 - [TimewebCloudApi.AiGatewayChatCompletionChunkChoicesInner](docs/AiGatewayChatCompletionChunkChoicesInner.md)
 - [TimewebCloudApi.AiGatewayChatCompletionRequest](docs/AiGatewayChatCompletionRequest.md)
 - [TimewebCloudApi.AiGatewayChatCompletionRequestStreamOptions](docs/AiGatewayChatCompletionRequestStreamOptions.md)
 - [TimewebCloudApi.AiGatewayChatMessage](docs/AiGatewayChatMessage.md)
 - [TimewebCloudApi.AiGatewayCompletion](docs/AiGatewayCompletion.md)
 - [TimewebCloudApi.AiGatewayCompletionChoicesInner](docs/AiGatewayCompletionChoicesInner.md)
 - [TimewebCloudApi.AiGatewayCompletionRequest](docs/AiGatewayCompletionRequest.md)
 - [TimewebCloudApi.AiGatewayEmbeddingList](docs/AiGatewayEmbeddingList.md)
 - [TimewebCloudApi.AiGatewayEmbeddingListDataInner](docs/AiGatewayEmbeddingListDataInner.md)
 - [TimewebCloudApi.AiGatewayEmbeddingListUsage](docs/AiGatewayEmbeddingListUsage.md)
 - [TimewebCloudApi.AiGatewayEmbeddingRequest](docs/AiGatewayEmbeddingRequest.md)
 - [TimewebCloudApi.AiGatewayError](docs/AiGatewayError.md)
 - [TimewebCloudApi.AiGatewayErrorError](docs/AiGatewayErrorError.md)
 - [TimewebCloudApi.AiGatewayFile](docs/AiGatewayFile.md)
 - [TimewebCloudApi.AiGatewayFileDeleted](docs/AiGatewayFileDeleted.md)
 - [TimewebCloudApi.AiGatewayImageGenerationRequest](docs/AiGatewayImageGenerationRequest.md)
 - [TimewebCloudApi.AiGatewayImagesResponse](docs/AiGatewayImagesResponse.md)
 - [TimewebCloudApi.AiGatewayImagesResponseDataInner](docs/AiGatewayImagesResponseDataInner.md)
 - [TimewebCloudApi.AiGatewayModel](docs/AiGatewayModel.md)
 - [TimewebCloudApi.AiGatewayModelList](docs/AiGatewayModelList.md)
 - [TimewebCloudApi.AiGatewayResponse](docs/AiGatewayResponse.md)
 - [TimewebCloudApi.AiGatewayResponseCreateRequest](docs/AiGatewayResponseCreateRequest.md)
 - [TimewebCloudApi.AiGatewayResponseCreateRequestReasoning](docs/AiGatewayResponseCreateRequestReasoning.md)
 - [TimewebCloudApi.AiGatewayResponseDeleted](docs/AiGatewayResponseDeleted.md)
 - [TimewebCloudApi.AiGatewayResponseIncompleteDetails](docs/AiGatewayResponseIncompleteDetails.md)
 - [TimewebCloudApi.AiGatewayResponseUsage](docs/AiGatewayResponseUsage.md)
 - [TimewebCloudApi.AiGatewaySpeechRequest](docs/AiGatewaySpeechRequest.md)
 - [TimewebCloudApi.AiGatewayToolCall](docs/AiGatewayToolCall.md)
 - [TimewebCloudApi.AiGatewayToolCallFunction](docs/AiGatewayToolCallFunction.md)
 - [TimewebCloudApi.AiGatewayTranscription](docs/AiGatewayTranscription.md)
 - [TimewebCloudApi.AiGatewayUsage](docs/AiGatewayUsage.md)
 - [TimewebCloudApi.AiGatewayUsageCompletionTokensDetails](docs/AiGatewayUsageCompletionTokensDetails.md)
 - [TimewebCloudApi.AiGatewayUsagePromptTokensDetails](docs/AiGatewayUsagePromptTokensDetails.md)
 - [TimewebCloudApi.AiGatewayValidationError](docs/AiGatewayValidationError.md)
 - [TimewebCloudApi.AiKey](docs/AiKey.md)
 - [TimewebCloudApi.AiKeyCallsStatisticPoint](docs/AiKeyCallsStatisticPoint.md)
 - [TimewebCloudApi.AiKeyLimit](docs/AiKeyLimit.md)
 - [TimewebCloudApi.AiKeyTokenStatisticPoint](docs/AiKeyTokenStatisticPoint.md)
 - [TimewebCloudApi.AiProvider](docs/AiProvider.md)
 - [TimewebCloudApi.AiSolution](docs/AiSolution.md)
 - [TimewebCloudApi.AiSolutionAiKey](docs/AiSolutionAiKey.md)
 - [TimewebCloudApi.AiSolutionChatMessage](docs/AiSolutionChatMessage.md)
 - [TimewebCloudApi.AiSolutionChatReply](docs/AiSolutionChatReply.md)
 - [TimewebCloudApi.AiSolutionChatStatus](docs/AiSolutionChatStatus.md)
 - [TimewebCloudApi.AiSolutionConversation](docs/AiSolutionConversation.md)
 - [TimewebCloudApi.AiSolutionTelegramBot](docs/AiSolutionTelegramBot.md)
 - [TimewebCloudApi.AiSolutionType](docs/AiSolutionType.md)
 - [TimewebCloudApi.AiSolutionTypeRequirements](docs/AiSolutionTypeRequirements.md)
 - [TimewebCloudApi.App](docs/App.md)
 - [TimewebCloudApi.AppConfiguration](docs/AppConfiguration.md)
 - [TimewebCloudApi.AppDiskStatus](docs/AppDiskStatus.md)
 - [TimewebCloudApi.AppDomainsInner](docs/AppDomainsInner.md)
 - [TimewebCloudApi.AppProvider](docs/AppProvider.md)
 - [TimewebCloudApi.AppV2](docs/AppV2.md)
 - [TimewebCloudApi.AppV2Configuration](docs/AppV2Configuration.md)
 - [TimewebCloudApi.AppV2DiskStatus](docs/AppV2DiskStatus.md)
 - [TimewebCloudApi.AppV2DomainsInner](docs/AppV2DomainsInner.md)
 - [TimewebCloudApi.AppV2Provider](docs/AppV2Provider.md)
 - [TimewebCloudApi.ApproveTelegramPairing](docs/ApproveTelegramPairing.md)
 - [TimewebCloudApi.AppsPresets](docs/AppsPresets.md)
 - [TimewebCloudApi.AppsPresetsBackendPresetsInner](docs/AppsPresetsBackendPresetsInner.md)
 - [TimewebCloudApi.AppsPresetsFrontendPresetsInner](docs/AppsPresetsFrontendPresetsInner.md)
 - [TimewebCloudApi.AuthorizeUrl](docs/AuthorizeUrl.md)
 - [TimewebCloudApi.AutoBackup](docs/AutoBackup.md)
 - [TimewebCloudApi.AutoReplyIsDisabled](docs/AutoReplyIsDisabled.md)
 - [TimewebCloudApi.AutoReplyIsEnabled](docs/AutoReplyIsEnabled.md)
 - [TimewebCloudApi.AutoreplyIsDisabled](docs/AutoreplyIsDisabled.md)
 - [TimewebCloudApi.AutoreplyIsEnabled](docs/AutoreplyIsEnabled.md)
 - [TimewebCloudApi.AvailabilityZone](docs/AvailabilityZone.md)
 - [TimewebCloudApi.AvailableFrameworks](docs/AvailableFrameworks.md)
 - [TimewebCloudApi.AvailableFrameworksBackendFrameworksInner](docs/AvailableFrameworksBackendFrameworksInner.md)
 - [TimewebCloudApi.AvailableFrameworksFrontendFrameworksInner](docs/AvailableFrameworksFrontendFrameworksInner.md)
 - [TimewebCloudApi.AvailableNetwork](docs/AvailableNetwork.md)
 - [TimewebCloudApi.AvailableNetworksResponse](docs/AvailableNetworksResponse.md)
 - [TimewebCloudApi.AvailableStaticRoute](docs/AvailableStaticRoute.md)
 - [TimewebCloudApi.AvailableStaticRouteSubnetsInner](docs/AvailableStaticRouteSubnetsInner.md)
 - [TimewebCloudApi.AvailableStaticRoutesResponse](docs/AvailableStaticRoutesResponse.md)
 - [TimewebCloudApi.Backup](docs/Backup.md)
 - [TimewebCloudApi.BackupDownloadUrl](docs/BackupDownloadUrl.md)
 - [TimewebCloudApi.BackupDownloadUrlRequest](docs/BackupDownloadUrlRequest.md)
 - [TimewebCloudApi.Balancer](docs/Balancer.md)
 - [TimewebCloudApi.BalancerNetworksInner](docs/BalancerNetworksInner.md)
 - [TimewebCloudApi.BalancerNetworksInnerIpsInner](docs/BalancerNetworksInnerIpsInner.md)
 - [TimewebCloudApi.BaseError](docs/BaseError.md)
 - [TimewebCloudApi.BindFloatingIp](docs/BindFloatingIp.md)
 - [TimewebCloudApi.Bonus](docs/Bonus.md)
 - [TimewebCloudApi.Bot](docs/Bot.md)
 - [TimewebCloudApi.Branch](docs/Branch.md)
 - [TimewebCloudApi.Bucket](docs/Bucket.md)
 - [TimewebCloudApi.BucketDiskStats](docs/BucketDiskStats.md)
 - [TimewebCloudApi.BucketUser](docs/BucketUser.md)
 - [TimewebCloudApi.BucketWebsiteConfig](docs/BucketWebsiteConfig.md)
 - [TimewebCloudApi.BucketWebsiteConfigErrorPagesInner](docs/BucketWebsiteConfigErrorPagesInner.md)
 - [TimewebCloudApi.Certificate](docs/Certificate.md)
 - [TimewebCloudApi.CertificateTask](docs/CertificateTask.md)
 - [TimewebCloudApi.ChangeAgentModel](docs/ChangeAgentModel.md)
 - [TimewebCloudApi.Chat](docs/Chat.md)
 - [TimewebCloudApi.ChatFirstMessage](docs/ChatFirstMessage.md)
 - [TimewebCloudApi.ChatListMetrics](docs/ChatListMetrics.md)
 - [TimewebCloudApi.ChatMessage](docs/ChatMessage.md)
 - [TimewebCloudApi.ChatMessageFile](docs/ChatMessageFile.md)
 - [TimewebCloudApi.ChatsCsv](docs/ChatsCsv.md)
 - [TimewebCloudApi.CheckDomain200Response](docs/CheckDomain200Response.md)
 - [TimewebCloudApi.ClearCache](docs/ClearCache.md)
 - [TimewebCloudApi.Clickhouse](docs/Clickhouse.md)
 - [TimewebCloudApi.ClusterAction](docs/ClusterAction.md)
 - [TimewebCloudApi.ClusterEdit](docs/ClusterEdit.md)
 - [TimewebCloudApi.ClusterEditOidcProvider](docs/ClusterEditOidcProvider.md)
 - [TimewebCloudApi.ClusterIn](docs/ClusterIn.md)
 - [TimewebCloudApi.ClusterIn1](docs/ClusterIn1.md)
 - [TimewebCloudApi.ClusterInClusterNetworkCidr](docs/ClusterInClusterNetworkCidr.md)
 - [TimewebCloudApi.ClusterInConfiguration](docs/ClusterInConfiguration.md)
 - [TimewebCloudApi.ClusterInMaintenanceSlot](docs/ClusterInMaintenanceSlot.md)
 - [TimewebCloudApi.ClusterInOidcProvider](docs/ClusterInOidcProvider.md)
 - [TimewebCloudApi.ClusterOut](docs/ClusterOut.md)
 - [TimewebCloudApi.ClusterResponse](docs/ClusterResponse.md)
 - [TimewebCloudApi.ClusterVersionEdit](docs/ClusterVersionEdit.md)
 - [TimewebCloudApi.Clusterk8s](docs/Clusterk8s.md)
 - [TimewebCloudApi.ClustersResponse](docs/ClustersResponse.md)
 - [TimewebCloudApi.Commit](docs/Commit.md)
 - [TimewebCloudApi.ComponentsSchemasBaseError](docs/ComponentsSchemasBaseError.md)
 - [TimewebCloudApi.ComponentsSchemasMeta](docs/ComponentsSchemasMeta.md)
 - [TimewebCloudApi.ConfigAccess](docs/ConfigAccess.md)
 - [TimewebCloudApi.ConfigCache](docs/ConfigCache.md)
 - [TimewebCloudApi.ConfigCacheAlwaysOnline](docs/ConfigCacheAlwaysOnline.md)
 - [TimewebCloudApi.ConfigCacheBrowser](docs/ConfigCacheBrowser.md)
 - [TimewebCloudApi.ConfigCacheCdn](docs/ConfigCacheCdn.md)
 - [TimewebCloudApi.ConfigCacheCdnTtl](docs/ConfigCacheCdnTtl.md)
 - [TimewebCloudApi.ConfigCacheQueryArgs](docs/ConfigCacheQueryArgs.md)
 - [TimewebCloudApi.ConfigDelivery](docs/ConfigDelivery.md)
 - [TimewebCloudApi.ConfigDeliveryPackaging](docs/ConfigDeliveryPackaging.md)
 - [TimewebCloudApi.ConfigDeliveryPackagingMp4](docs/ConfigDeliveryPackagingMp4.md)
 - [TimewebCloudApi.ConfigDomains](docs/ConfigDomains.md)
 - [TimewebCloudApi.ConfigHttpHeaders](docs/ConfigHttpHeaders.md)
 - [TimewebCloudApi.ConfigHttpHeadersCors](docs/ConfigHttpHeadersCors.md)
 - [TimewebCloudApi.ConfigOrigin](docs/ConfigOrigin.md)
 - [TimewebCloudApi.ConfigOriginAws](docs/ConfigOriginAws.md)
 - [TimewebCloudApi.ConfigRobots](docs/ConfigRobots.md)
 - [TimewebCloudApi.ConfigSecurity](docs/ConfigSecurity.md)
 - [TimewebCloudApi.ConfigSecuritySecureToken](docs/ConfigSecuritySecureToken.md)
 - [TimewebCloudApi.ConnectAgentTool](docs/ConnectAgentTool.md)
 - [TimewebCloudApi.ConnectSkillItem](docs/ConnectSkillItem.md)
 - [TimewebCloudApi.ConnectSkills](docs/ConnectSkills.md)
 - [TimewebCloudApi.ConnectTelegram](docs/ConnectTelegram.md)
 - [TimewebCloudApi.ContainerRegistryPresetsInner](docs/ContainerRegistryPresetsInner.md)
 - [TimewebCloudApi.ContainerRegistryRepositoriesInner](docs/ContainerRegistryRepositoriesInner.md)
 - [TimewebCloudApi.ContainerRegistryRepositoriesTagsInner](docs/ContainerRegistryRepositoriesTagsInner.md)
 - [TimewebCloudApi.CreateAdmin](docs/CreateAdmin.md)
 - [TimewebCloudApi.CreateAgent](docs/CreateAgent.md)
 - [TimewebCloudApi.CreateAgent201Response](docs/CreateAgent201Response.md)
 - [TimewebCloudApi.CreateAgentBotTelegramBot201Response](docs/CreateAgentBotTelegramBot201Response.md)
 - [TimewebCloudApi.CreateAgentEntityLimit](docs/CreateAgentEntityLimit.md)
 - [TimewebCloudApi.CreateAgentEntityLimit201Response](docs/CreateAgentEntityLimit201Response.md)
 - [TimewebCloudApi.CreateAgentSkill201Response](docs/CreateAgentSkill201Response.md)
 - [TimewebCloudApi.CreateAgentTool201Response](docs/CreateAgentTool201Response.md)
 - [TimewebCloudApi.CreateAgentV2](docs/CreateAgentV2.md)
 - [TimewebCloudApi.CreateAiKey](docs/CreateAiKey.md)
 - [TimewebCloudApi.CreateAiKey201Response](docs/CreateAiKey201Response.md)
 - [TimewebCloudApi.CreateAiKeyLimit](docs/CreateAiKeyLimit.md)
 - [TimewebCloudApi.CreateAiKeyLimit201Response](docs/CreateAiKeyLimit201Response.md)
 - [TimewebCloudApi.CreateAiSolution](docs/CreateAiSolution.md)
 - [TimewebCloudApi.CreateAiSolution201Response](docs/CreateAiSolution201Response.md)
 - [TimewebCloudApi.CreateApp](docs/CreateApp.md)
 - [TimewebCloudApi.CreateApp201Response](docs/CreateApp201Response.md)
 - [TimewebCloudApi.CreateAppV2](docs/CreateAppV2.md)
 - [TimewebCloudApi.CreateAppV2201Response](docs/CreateAppV2201Response.md)
 - [TimewebCloudApi.CreateAppV2Configuration](docs/CreateAppV2Configuration.md)
 - [TimewebCloudApi.CreateAppV2Network](docs/CreateAppV2Network.md)
 - [TimewebCloudApi.CreateBalancer](docs/CreateBalancer.md)
 - [TimewebCloudApi.CreateBalancer200Response](docs/CreateBalancer200Response.md)
 - [TimewebCloudApi.CreateBalancerCertificates](docs/CreateBalancerCertificates.md)
 - [TimewebCloudApi.CreateBalancerRule200Response](docs/CreateBalancerRule200Response.md)
 - [TimewebCloudApi.CreateBot](docs/CreateBot.md)
 - [TimewebCloudApi.CreateCdnResource201Response](docs/CreateCdnResource201Response.md)
 - [TimewebCloudApi.CreateCluster](docs/CreateCluster.md)
 - [TimewebCloudApi.CreateClusterAdmin](docs/CreateClusterAdmin.md)
 - [TimewebCloudApi.CreateClusterBackupSchedule](docs/CreateClusterBackupSchedule.md)
 - [TimewebCloudApi.CreateClusterConfiguration](docs/CreateClusterConfiguration.md)
 - [TimewebCloudApi.CreateClusterDiskAutoscaling](docs/CreateClusterDiskAutoscaling.md)
 - [TimewebCloudApi.CreateClusterInstance](docs/CreateClusterInstance.md)
 - [TimewebCloudApi.CreateClusterMaintenanceSlot](docs/CreateClusterMaintenanceSlot.md)
 - [TimewebCloudApi.CreateCrispIntegration](docs/CreateCrispIntegration.md)
 - [TimewebCloudApi.CreateDatabaseBackup201Response](docs/CreateDatabaseBackup201Response.md)
 - [TimewebCloudApi.CreateDatabaseBackupDownloadUrl201Response](docs/CreateDatabaseBackupDownloadUrl201Response.md)
 - [TimewebCloudApi.CreateDatabaseCluster201Response](docs/CreateDatabaseCluster201Response.md)
 - [TimewebCloudApi.CreateDatabaseInstance201Response](docs/CreateDatabaseInstance201Response.md)
 - [TimewebCloudApi.CreateDatabaseS3Backup201Response](docs/CreateDatabaseS3Backup201Response.md)
 - [TimewebCloudApi.CreateDatabaseUser201Response](docs/CreateDatabaseUser201Response.md)
 - [TimewebCloudApi.CreateDbAutoBackups](docs/CreateDbAutoBackups.md)
 - [TimewebCloudApi.CreateDedicatedServer](docs/CreateDedicatedServer.md)
 - [TimewebCloudApi.CreateDedicatedServer201Response](docs/CreateDedicatedServer201Response.md)
 - [TimewebCloudApi.CreateDeploy201Response](docs/CreateDeploy201Response.md)
 - [TimewebCloudApi.CreateDeployRequest](docs/CreateDeployRequest.md)
 - [TimewebCloudApi.CreateDns](docs/CreateDns.md)
 - [TimewebCloudApi.CreateDnsV2](docs/CreateDnsV2.md)
 - [TimewebCloudApi.CreateDocument](docs/CreateDocument.md)
 - [TimewebCloudApi.CreateDomainDNSRecord201Response](docs/CreateDomainDNSRecord201Response.md)
 - [TimewebCloudApi.CreateDomainDNSRecordV2201Response](docs/CreateDomainDNSRecordV2201Response.md)
 - [TimewebCloudApi.CreateDomainMailbox201Response](docs/CreateDomainMailbox201Response.md)
 - [TimewebCloudApi.CreateDomainMailboxRequest](docs/CreateDomainMailboxRequest.md)
 - [TimewebCloudApi.CreateDomainMailboxV2201Response](docs/CreateDomainMailboxV2201Response.md)
 - [TimewebCloudApi.CreateDomainMailboxV2Request](docs/CreateDomainMailboxV2Request.md)
 - [TimewebCloudApi.CreateDomainRequest201Response](docs/CreateDomainRequest201Response.md)
 - [TimewebCloudApi.CreateFloatingIp](docs/CreateFloatingIp.md)
 - [TimewebCloudApi.CreateFloatingIp201Response](docs/CreateFloatingIp201Response.md)
 - [TimewebCloudApi.CreateHttpResource](docs/CreateHttpResource.md)
 - [TimewebCloudApi.CreateInstance](docs/CreateInstance.md)
 - [TimewebCloudApi.CreateJivoIntegration](docs/CreateJivoIntegration.md)
 - [TimewebCloudApi.CreateKey201Response](docs/CreateKey201Response.md)
 - [TimewebCloudApi.CreateKeyRequest](docs/CreateKeyRequest.md)
 - [TimewebCloudApi.CreateKnowledgebase](docs/CreateKnowledgebase.md)
 - [TimewebCloudApi.CreateKnowledgebase201Response](docs/CreateKnowledgebase201Response.md)
 - [TimewebCloudApi.CreateKnowledgebaseDocument201Response](docs/CreateKnowledgebaseDocument201Response.md)
 - [TimewebCloudApi.CreateMaxBot](docs/CreateMaxBot.md)
 - [TimewebCloudApi.CreateMultipleDomainMailboxes201Response](docs/CreateMultipleDomainMailboxes201Response.md)
 - [TimewebCloudApi.CreateMultipleDomainMailboxesRequest](docs/CreateMultipleDomainMailboxesRequest.md)
 - [TimewebCloudApi.CreateMultipleDomainMailboxesRequestMailboxesInner](docs/CreateMultipleDomainMailboxesRequestMailboxesInner.md)
 - [TimewebCloudApi.CreateMultipleDomainMailboxesV2201Response](docs/CreateMultipleDomainMailboxesV2201Response.md)
 - [TimewebCloudApi.CreateMultipleDomainMailboxesV2RequestInner](docs/CreateMultipleDomainMailboxesV2RequestInner.md)
 - [TimewebCloudApi.CreateNetworkDrive](docs/CreateNetworkDrive.md)
 - [TimewebCloudApi.CreateNetworkDrive201Response](docs/CreateNetworkDrive201Response.md)
 - [TimewebCloudApi.CreatePerson201Response](docs/CreatePerson201Response.md)
 - [TimewebCloudApi.CreateProject](docs/CreateProject.md)
 - [TimewebCloudApi.CreateProject201Response](docs/CreateProject201Response.md)
 - [TimewebCloudApi.CreateRule](docs/CreateRule.md)
 - [TimewebCloudApi.CreateS3Backup](docs/CreateS3Backup.md)
 - [TimewebCloudApi.CreateServer](docs/CreateServer.md)
 - [TimewebCloudApi.CreateServer201Response](docs/CreateServer201Response.md)
 - [TimewebCloudApi.CreateServerConfiguration](docs/CreateServerConfiguration.md)
 - [TimewebCloudApi.CreateServerDisk201Response](docs/CreateServerDisk201Response.md)
 - [TimewebCloudApi.CreateServerDiskBackup201Response](docs/CreateServerDiskBackup201Response.md)
 - [TimewebCloudApi.CreateServerDiskBackupDownloadUrl201Response](docs/CreateServerDiskBackupDownloadUrl201Response.md)
 - [TimewebCloudApi.CreateServerDiskBackupRequest](docs/CreateServerDiskBackupRequest.md)
 - [TimewebCloudApi.CreateServerDiskRequest](docs/CreateServerDiskRequest.md)
 - [TimewebCloudApi.CreateServerNetwork](docs/CreateServerNetwork.md)
 - [TimewebCloudApi.CreateSkill](docs/CreateSkill.md)
 - [TimewebCloudApi.CreateStorage201Response](docs/CreateStorage201Response.md)
 - [TimewebCloudApi.CreateStorageRequest](docs/CreateStorageRequest.md)
 - [TimewebCloudApi.CreateStorageRequestConfigurator](docs/CreateStorageRequestConfigurator.md)
 - [TimewebCloudApi.CreateTool](docs/CreateTool.md)
 - [TimewebCloudApi.CreateVPC201Response](docs/CreateVPC201Response.md)
 - [TimewebCloudApi.CreateVpc](docs/CreateVpc.md)
 - [TimewebCloudApi.CrispIntegration](docs/CrispIntegration.md)
 - [TimewebCloudApi.DailyDeduction](docs/DailyDeduction.md)
 - [TimewebCloudApi.DatabaseAdmin](docs/DatabaseAdmin.md)
 - [TimewebCloudApi.DatabaseAdminInstancesInner](docs/DatabaseAdminInstancesInner.md)
 - [TimewebCloudApi.DatabaseCluster](docs/DatabaseCluster.md)
 - [TimewebCloudApi.DatabaseClusterChildServicesInner](docs/DatabaseClusterChildServicesInner.md)
 - [TimewebCloudApi.DatabaseClusterDisk](docs/DatabaseClusterDisk.md)
 - [TimewebCloudApi.DatabaseClusterDiskAutoscaling](docs/DatabaseClusterDiskAutoscaling.md)
 - [TimewebCloudApi.DatabaseClusterDomainsInner](docs/DatabaseClusterDomainsInner.md)
 - [TimewebCloudApi.DatabaseClusterMaintenanceSlot](docs/DatabaseClusterMaintenanceSlot.md)
 - [TimewebCloudApi.DatabaseClusterNetworksInner](docs/DatabaseClusterNetworksInner.md)
 - [TimewebCloudApi.DatabaseClusterNetworksInnerIpsInner](docs/DatabaseClusterNetworksInnerIpsInner.md)
 - [TimewebCloudApi.DatabaseClusterParentServicesInner](docs/DatabaseClusterParentServicesInner.md)
 - [TimewebCloudApi.DatabaseClusterReplicaListInner](docs/DatabaseClusterReplicaListInner.md)
 - [TimewebCloudApi.DatabaseClusterReplicaListInnerDisk](docs/DatabaseClusterReplicaListInnerDisk.md)
 - [TimewebCloudApi.DatabaseConfigurator](docs/DatabaseConfigurator.md)
 - [TimewebCloudApi.DatabaseConfiguratorPrices](docs/DatabaseConfiguratorPrices.md)
 - [TimewebCloudApi.DatabaseConfiguratorRequirements](docs/DatabaseConfiguratorRequirements.md)
 - [TimewebCloudApi.DatabaseExtensions](docs/DatabaseExtensions.md)
 - [TimewebCloudApi.DatabaseInstance](docs/DatabaseInstance.md)
 - [TimewebCloudApi.DatabaseType](docs/DatabaseType.md)
 - [TimewebCloudApi.DatabaseTypeRequirements](docs/DatabaseTypeRequirements.md)
 - [TimewebCloudApi.Db](docs/Db.md)
 - [TimewebCloudApi.DbDiskStats](docs/DbDiskStats.md)
 - [TimewebCloudApi.DbExtension](docs/DbExtension.md)
 - [TimewebCloudApi.DbParametersByType](docs/DbParametersByType.md)
 - [TimewebCloudApi.DbPrivilegeGroup](docs/DbPrivilegeGroup.md)
 - [TimewebCloudApi.DbReplication](docs/DbReplication.md)
 - [TimewebCloudApi.DbType](docs/DbType.md)
 - [TimewebCloudApi.DbsCreateBackup](docs/DbsCreateBackup.md)
 - [TimewebCloudApi.DbsUpdateBackup](docs/DbsUpdateBackup.md)
 - [TimewebCloudApi.DedicatedServer](docs/DedicatedServer.md)
 - [TimewebCloudApi.DedicatedServerAdditionalService](docs/DedicatedServerAdditionalService.md)
 - [TimewebCloudApi.DedicatedServerPreset](docs/DedicatedServerPreset.md)
 - [TimewebCloudApi.DedicatedServerPresetCpu](docs/DedicatedServerPresetCpu.md)
 - [TimewebCloudApi.DedicatedServerPresetDisk](docs/DedicatedServerPresetDisk.md)
 - [TimewebCloudApi.DedicatedServerPresetMemory](docs/DedicatedServerPresetMemory.md)
 - [TimewebCloudApi.DeductionService](docs/DeductionService.md)
 - [TimewebCloudApi.DeductionServiceParentResource](docs/DeductionServiceParentResource.md)
 - [TimewebCloudApi.DeductionServiceProject](docs/DeductionServiceProject.md)
 - [TimewebCloudApi.DeductionTopUp](docs/DeductionTopUp.md)
 - [TimewebCloudApi.DeleteAgent](docs/DeleteAgent.md)
 - [TimewebCloudApi.DeleteBalancer200Response](docs/DeleteBalancer200Response.md)
 - [TimewebCloudApi.DeleteCluster200Response](docs/DeleteCluster200Response.md)
 - [TimewebCloudApi.DeleteCountriesFromAllowedList200Response](docs/DeleteCountriesFromAllowedList200Response.md)
 - [TimewebCloudApi.DeleteCountriesFromAllowedListRequest](docs/DeleteCountriesFromAllowedListRequest.md)
 - [TimewebCloudApi.DeleteDatabaseCluster200Response](docs/DeleteDatabaseCluster200Response.md)
 - [TimewebCloudApi.DeleteDatabaseCluster200ResponseDatabaseDelete](docs/DeleteDatabaseCluster200ResponseDatabaseDelete.md)
 - [TimewebCloudApi.DeleteIPsFromAllowedList200Response](docs/DeleteIPsFromAllowedList200Response.md)
 - [TimewebCloudApi.DeleteIPsFromAllowedListRequest](docs/DeleteIPsFromAllowedListRequest.md)
 - [TimewebCloudApi.DeleteServer200Response](docs/DeleteServer200Response.md)
 - [TimewebCloudApi.DeleteServerIPRequest](docs/DeleteServerIPRequest.md)
 - [TimewebCloudApi.DeleteServiceResponse](docs/DeleteServiceResponse.md)
 - [TimewebCloudApi.DeleteStorage200Response](docs/DeleteStorage200Response.md)
 - [TimewebCloudApi.Deploy](docs/Deploy.md)
 - [TimewebCloudApi.DeploySettingsInner](docs/DeploySettingsInner.md)
 - [TimewebCloudApi.DeployStatus](docs/DeployStatus.md)
 - [TimewebCloudApi.DnatIn](docs/DnatIn.md)
 - [TimewebCloudApi.DnatInLocal](docs/DnatInLocal.md)
 - [TimewebCloudApi.DnatInPublic](docs/DnatInPublic.md)
 - [TimewebCloudApi.DnatRuleOut](docs/DnatRuleOut.md)
 - [TimewebCloudApi.DnatRuleResponse](docs/DnatRuleResponse.md)
 - [TimewebCloudApi.DnatRulesResponse](docs/DnatRulesResponse.md)
 - [TimewebCloudApi.DnsRecord](docs/DnsRecord.md)
 - [TimewebCloudApi.DnsRecordData](docs/DnsRecordData.md)
 - [TimewebCloudApi.DnsRecordV2](docs/DnsRecordV2.md)
 - [TimewebCloudApi.DnsRecordV2Data](docs/DnsRecordV2Data.md)
 - [TimewebCloudApi.Document](docs/Document.md)
 - [TimewebCloudApi.DocumentStatusInfo](docs/DocumentStatusInfo.md)
 - [TimewebCloudApi.DocumentStatusInfoDetails](docs/DocumentStatusInfoDetails.md)
 - [TimewebCloudApi.Domain](docs/Domain.md)
 - [TimewebCloudApi.DomainAllowedBuyPeriodsInner](docs/DomainAllowedBuyPeriodsInner.md)
 - [TimewebCloudApi.DomainInfo](docs/DomainInfo.md)
 - [TimewebCloudApi.DomainNameServer](docs/DomainNameServer.md)
 - [TimewebCloudApi.DomainNameServerItemsInner](docs/DomainNameServerItemsInner.md)
 - [TimewebCloudApi.DomainPaymentPeriod](docs/DomainPaymentPeriod.md)
 - [TimewebCloudApi.DomainPrimeType](docs/DomainPrimeType.md)
 - [TimewebCloudApi.DomainProlong](docs/DomainProlong.md)
 - [TimewebCloudApi.DomainRegister](docs/DomainRegister.md)
 - [TimewebCloudApi.DomainRequest](docs/DomainRequest.md)
 - [TimewebCloudApi.DomainTransfer](docs/DomainTransfer.md)
 - [TimewebCloudApi.ErrorResponse](docs/ErrorResponse.md)
 - [TimewebCloudApi.ExportAgentChatsCsv200Response](docs/ExportAgentChatsCsv200Response.md)
 - [TimewebCloudApi.Finances](docs/Finances.md)
 - [TimewebCloudApi.FirewallGroup](docs/FirewallGroup.md)
 - [TimewebCloudApi.FirewallGroupInAPI](docs/FirewallGroupInAPI.md)
 - [TimewebCloudApi.FirewallGroupOutResponse](docs/FirewallGroupOutResponse.md)
 - [TimewebCloudApi.FirewallGroupResource](docs/FirewallGroupResource.md)
 - [TimewebCloudApi.FirewallGroupResourceOutResponse](docs/FirewallGroupResourceOutResponse.md)
 - [TimewebCloudApi.FirewallGroupResourcesOutResponse](docs/FirewallGroupResourcesOutResponse.md)
 - [TimewebCloudApi.FirewallGroupsOutResponse](docs/FirewallGroupsOutResponse.md)
 - [TimewebCloudApi.FirewallRule](docs/FirewallRule.md)
 - [TimewebCloudApi.FirewallRuleDirection](docs/FirewallRuleDirection.md)
 - [TimewebCloudApi.FirewallRuleInAPI](docs/FirewallRuleInAPI.md)
 - [TimewebCloudApi.FirewallRuleOutResponse](docs/FirewallRuleOutResponse.md)
 - [TimewebCloudApi.FirewallRuleProtocol](docs/FirewallRuleProtocol.md)
 - [TimewebCloudApi.FirewallRulesOutResponse](docs/FirewallRulesOutResponse.md)
 - [TimewebCloudApi.FloatingIp](docs/FloatingIp.md)
 - [TimewebCloudApi.ForwardIsDisabled](docs/ForwardIsDisabled.md)
 - [TimewebCloudApi.ForwardIsEnabled](docs/ForwardIsEnabled.md)
 - [TimewebCloudApi.ForwardingIncomingIsDisabled](docs/ForwardingIncomingIsDisabled.md)
 - [TimewebCloudApi.ForwardingIncomingIsEnabled](docs/ForwardingIncomingIsEnabled.md)
 - [TimewebCloudApi.ForwardingOutgoingIsDisabled](docs/ForwardingOutgoingIsDisabled.md)
 - [TimewebCloudApi.ForwardingOutgoingIsEnabled](docs/ForwardingOutgoingIsEnabled.md)
 - [TimewebCloudApi.Frameworks](docs/Frameworks.md)
 - [TimewebCloudApi.Free](docs/Free.md)
 - [TimewebCloudApi.GcScanOut](docs/GcScanOut.md)
 - [TimewebCloudApi.GcScansListResponse](docs/GcScansListResponse.md)
 - [TimewebCloudApi.GetAccountDeductions200Response](docs/GetAccountDeductions200Response.md)
 - [TimewebCloudApi.GetAccountDeductions200ResponseMeta](docs/GetAccountDeductions200ResponseMeta.md)
 - [TimewebCloudApi.GetAccountDeductions403Response](docs/GetAccountDeductions403Response.md)
 - [TimewebCloudApi.GetAccountStatus200Response](docs/GetAccountStatus200Response.md)
 - [TimewebCloudApi.GetAgentBotMaxBots200Response](docs/GetAgentBotMaxBots200Response.md)
 - [TimewebCloudApi.GetAgentBotMaxBots200ResponseMeta](docs/GetAgentBotMaxBots200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentBotMaxBotsByAgent200Response](docs/GetAgentBotMaxBotsByAgent200Response.md)
 - [TimewebCloudApi.GetAgentBotMaxBotsByAgent200ResponseMeta](docs/GetAgentBotMaxBotsByAgent200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentBotTelegramBots200Response](docs/GetAgentBotTelegramBots200Response.md)
 - [TimewebCloudApi.GetAgentBotTelegramBots200ResponseMeta](docs/GetAgentBotTelegramBots200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentBotTelegramBotsByAgent200Response](docs/GetAgentBotTelegramBotsByAgent200Response.md)
 - [TimewebCloudApi.GetAgentBotTelegramBotsByAgent200ResponseMeta](docs/GetAgentBotTelegramBotsByAgent200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentChatList200Response](docs/GetAgentChatList200Response.md)
 - [TimewebCloudApi.GetAgentChatList200ResponseMeta](docs/GetAgentChatList200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentChatMessages200Response](docs/GetAgentChatMessages200Response.md)
 - [TimewebCloudApi.GetAgentChatMessages200ResponseMeta](docs/GetAgentChatMessages200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentEntityLimits200Response](docs/GetAgentEntityLimits200Response.md)
 - [TimewebCloudApi.GetAgentEntityLimits200ResponseMeta](docs/GetAgentEntityLimits200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentIntegrationCrisp200Response](docs/GetAgentIntegrationCrisp200Response.md)
 - [TimewebCloudApi.GetAgentIntegrationJivo200Response](docs/GetAgentIntegrationJivo200Response.md)
 - [TimewebCloudApi.GetAgentSkill200Response](docs/GetAgentSkill200Response.md)
 - [TimewebCloudApi.GetAgentSkillCatalog200Response](docs/GetAgentSkillCatalog200Response.md)
 - [TimewebCloudApi.GetAgentSkillCatalog200ResponseMeta](docs/GetAgentSkillCatalog200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentSkillLibrary200Response](docs/GetAgentSkillLibrary200Response.md)
 - [TimewebCloudApi.GetAgentSkillLibrary200ResponseMeta](docs/GetAgentSkillLibrary200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentSkillVersion200Response](docs/GetAgentSkillVersion200Response.md)
 - [TimewebCloudApi.GetAgentSkillVersions200Response](docs/GetAgentSkillVersions200Response.md)
 - [TimewebCloudApi.GetAgentSkillVersions200ResponseMeta](docs/GetAgentSkillVersions200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentSkillsForAgent200Response](docs/GetAgentSkillsForAgent200Response.md)
 - [TimewebCloudApi.GetAgentSkillsForAgent200ResponseMeta](docs/GetAgentSkillsForAgent200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentStatistics200Response](docs/GetAgentStatistics200Response.md)
 - [TimewebCloudApi.GetAgentStatistics200ResponseMeta](docs/GetAgentStatistics200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentToolTemplatePrices200Response](docs/GetAgentToolTemplatePrices200Response.md)
 - [TimewebCloudApi.GetAgentToolTemplates200Response](docs/GetAgentToolTemplates200Response.md)
 - [TimewebCloudApi.GetAgentToolTemplates200ResponseMeta](docs/GetAgentToolTemplates200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentTools200Response](docs/GetAgentTools200Response.md)
 - [TimewebCloudApi.GetAgentTools200ResponseMeta](docs/GetAgentTools200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentToolsByAgent200Response](docs/GetAgentToolsByAgent200Response.md)
 - [TimewebCloudApi.GetAgentToolsByAgent200ResponseMeta](docs/GetAgentToolsByAgent200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentV3200Response](docs/GetAgentV3200Response.md)
 - [TimewebCloudApi.GetAgents200Response](docs/GetAgents200Response.md)
 - [TimewebCloudApi.GetAgents200ResponseMeta](docs/GetAgents200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentsTokenPackages200Response](docs/GetAgentsTokenPackages200Response.md)
 - [TimewebCloudApi.GetAgentsTokenPackages200ResponseMeta](docs/GetAgentsTokenPackages200ResponseMeta.md)
 - [TimewebCloudApi.GetAgentsV3200Response](docs/GetAgentsV3200Response.md)
 - [TimewebCloudApi.GetAiKeyCallsStatistic200Response](docs/GetAiKeyCallsStatistic200Response.md)
 - [TimewebCloudApi.GetAiKeyLimits200Response](docs/GetAiKeyLimits200Response.md)
 - [TimewebCloudApi.GetAiKeyLimits200ResponseMeta](docs/GetAiKeyLimits200ResponseMeta.md)
 - [TimewebCloudApi.GetAiKeyModelsStatistic200Response](docs/GetAiKeyModelsStatistic200Response.md)
 - [TimewebCloudApi.GetAiKeyModelsStatistic200ResponseMeta](docs/GetAiKeyModelsStatistic200ResponseMeta.md)
 - [TimewebCloudApi.GetAiKeyTokenUsageStatistic200Response](docs/GetAiKeyTokenUsageStatistic200Response.md)
 - [TimewebCloudApi.GetAiKeyTokenUsageStatistic200ResponseMeta](docs/GetAiKeyTokenUsageStatistic200ResponseMeta.md)
 - [TimewebCloudApi.GetAiKeys200Response](docs/GetAiKeys200Response.md)
 - [TimewebCloudApi.GetAiKeys200ResponseMeta](docs/GetAiKeys200ResponseMeta.md)
 - [TimewebCloudApi.GetAiModelParameters200Response](docs/GetAiModelParameters200Response.md)
 - [TimewebCloudApi.GetAiModelParameters200ResponseMeta](docs/GetAiModelParameters200ResponseMeta.md)
 - [TimewebCloudApi.GetAiModelTokenPackages200Response](docs/GetAiModelTokenPackages200Response.md)
 - [TimewebCloudApi.GetAiModelTokenPackages200ResponseMeta](docs/GetAiModelTokenPackages200ResponseMeta.md)
 - [TimewebCloudApi.GetAiProvider200Response](docs/GetAiProvider200Response.md)
 - [TimewebCloudApi.GetAiProviders200Response](docs/GetAiProviders200Response.md)
 - [TimewebCloudApi.GetAiProviders200ResponseMeta](docs/GetAiProviders200ResponseMeta.md)
 - [TimewebCloudApi.GetAiSolutionChatStatus200Response](docs/GetAiSolutionChatStatus200Response.md)
 - [TimewebCloudApi.GetAiSolutionMainChatHistory200Response](docs/GetAiSolutionMainChatHistory200Response.md)
 - [TimewebCloudApi.GetAllMailboxesV2200Response](docs/GetAllMailboxesV2200Response.md)
 - [TimewebCloudApi.GetAllProjectResources200Response](docs/GetAllProjectResources200Response.md)
 - [TimewebCloudApi.GetAppDeploys200Response](docs/GetAppDeploys200Response.md)
 - [TimewebCloudApi.GetAppLogs200Response](docs/GetAppLogs200Response.md)
 - [TimewebCloudApi.GetApps200Response](docs/GetApps200Response.md)
 - [TimewebCloudApi.GetAuthAccessSettings200Response](docs/GetAuthAccessSettings200Response.md)
 - [TimewebCloudApi.GetAuthAccessSettings200ResponseWhiteList](docs/GetAuthAccessSettings200ResponseWhiteList.md)
 - [TimewebCloudApi.GetBalancerIPs200Response](docs/GetBalancerIPs200Response.md)
 - [TimewebCloudApi.GetBalancerRules200Response](docs/GetBalancerRules200Response.md)
 - [TimewebCloudApi.GetBalancers200Response](docs/GetBalancers200Response.md)
 - [TimewebCloudApi.GetBalancersPresets200Response](docs/GetBalancersPresets200Response.md)
 - [TimewebCloudApi.GetBranches200Response](docs/GetBranches200Response.md)
 - [TimewebCloudApi.GetCdnCertificateTasks200Response](docs/GetCdnCertificateTasks200Response.md)
 - [TimewebCloudApi.GetCdnCertificates200Response](docs/GetCdnCertificates200Response.md)
 - [TimewebCloudApi.GetCdnOriginNodes200Response](docs/GetCdnOriginNodes200Response.md)
 - [TimewebCloudApi.GetCdnPresets200Response](docs/GetCdnPresets200Response.md)
 - [TimewebCloudApi.GetCdnResourceConfiguration200Response](docs/GetCdnResourceConfiguration200Response.md)
 - [TimewebCloudApi.GetCdnResourceNodes200Response](docs/GetCdnResourceNodes200Response.md)
 - [TimewebCloudApi.GetCdnResourceStatistics200Response](docs/GetCdnResourceStatistics200Response.md)
 - [TimewebCloudApi.GetCdnResources200Response](docs/GetCdnResources200Response.md)
 - [TimewebCloudApi.GetCommits200Response](docs/GetCommits200Response.md)
 - [TimewebCloudApi.GetConfigurators200Response](docs/GetConfigurators200Response.md)
 - [TimewebCloudApi.GetCountries200Response](docs/GetCountries200Response.md)
 - [TimewebCloudApi.GetDatabaseAutoBackupsSettings200Response](docs/GetDatabaseAutoBackupsSettings200Response.md)
 - [TimewebCloudApi.GetDatabaseBackup200Response](docs/GetDatabaseBackup200Response.md)
 - [TimewebCloudApi.GetDatabaseBackups200Response](docs/GetDatabaseBackups200Response.md)
 - [TimewebCloudApi.GetDatabaseClusterReplicas200Response](docs/GetDatabaseClusterReplicas200Response.md)
 - [TimewebCloudApi.GetDatabaseClusterTypes200Response](docs/GetDatabaseClusterTypes200Response.md)
 - [TimewebCloudApi.GetDatabaseClusters200Response](docs/GetDatabaseClusters200Response.md)
 - [TimewebCloudApi.GetDatabaseConfigurators200Response](docs/GetDatabaseConfigurators200Response.md)
 - [TimewebCloudApi.GetDatabaseDefaultParameters200Response](docs/GetDatabaseDefaultParameters200Response.md)
 - [TimewebCloudApi.GetDatabaseDefaultParameters200ResponseConfigParams](docs/GetDatabaseDefaultParameters200ResponseConfigParams.md)
 - [TimewebCloudApi.GetDatabaseInstances200Response](docs/GetDatabaseInstances200Response.md)
 - [TimewebCloudApi.GetDatabasePreset200Response](docs/GetDatabasePreset200Response.md)
 - [TimewebCloudApi.GetDatabasePrivileges200Response](docs/GetDatabasePrivileges200Response.md)
 - [TimewebCloudApi.GetDatabaseS3Backups200Response](docs/GetDatabaseS3Backups200Response.md)
 - [TimewebCloudApi.GetDatabaseUsers200Response](docs/GetDatabaseUsers200Response.md)
 - [TimewebCloudApi.GetDatabasesPresets200Response](docs/GetDatabasesPresets200Response.md)
 - [TimewebCloudApi.GetDedicatedServerPresetAdditionalServices200Response](docs/GetDedicatedServerPresetAdditionalServices200Response.md)
 - [TimewebCloudApi.GetDedicatedServers200Response](docs/GetDedicatedServers200Response.md)
 - [TimewebCloudApi.GetDedicatedServersPresets200Response](docs/GetDedicatedServersPresets200Response.md)
 - [TimewebCloudApi.GetDeployLogs200Response](docs/GetDeployLogs200Response.md)
 - [TimewebCloudApi.GetDeploySettings200Response](docs/GetDeploySettings200Response.md)
 - [TimewebCloudApi.GetDomain200Response](docs/GetDomain200Response.md)
 - [TimewebCloudApi.GetDomainDNSRecords200Response](docs/GetDomainDNSRecords200Response.md)
 - [TimewebCloudApi.GetDomainDNSRecordsV2200Response](docs/GetDomainDNSRecordsV2200Response.md)
 - [TimewebCloudApi.GetDomainMailInfo200Response](docs/GetDomainMailInfo200Response.md)
 - [TimewebCloudApi.GetDomainNameServers200Response](docs/GetDomainNameServers200Response.md)
 - [TimewebCloudApi.GetDomainRequests200Response](docs/GetDomainRequests200Response.md)
 - [TimewebCloudApi.GetDomains200Response](docs/GetDomains200Response.md)
 - [TimewebCloudApi.GetFinances200Response](docs/GetFinances200Response.md)
 - [TimewebCloudApi.GetFinances400Response](docs/GetFinances400Response.md)
 - [TimewebCloudApi.GetFinances401Response](docs/GetFinances401Response.md)
 - [TimewebCloudApi.GetFinances429Response](docs/GetFinances429Response.md)
 - [TimewebCloudApi.GetFinances500Response](docs/GetFinances500Response.md)
 - [TimewebCloudApi.GetFloatingIps200Response](docs/GetFloatingIps200Response.md)
 - [TimewebCloudApi.GetImage404Response](docs/GetImage404Response.md)
 - [TimewebCloudApi.GetKey200Response](docs/GetKey200Response.md)
 - [TimewebCloudApi.GetKeys200Response](docs/GetKeys200Response.md)
 - [TimewebCloudApi.GetKnowledgebaseDocumentsV2200Response](docs/GetKnowledgebaseDocumentsV2200Response.md)
 - [TimewebCloudApi.GetKnowledgebaseDocumentsV2200ResponseMeta](docs/GetKnowledgebaseDocumentsV2200ResponseMeta.md)
 - [TimewebCloudApi.GetKnowledgebaseV3200Response](docs/GetKnowledgebaseV3200Response.md)
 - [TimewebCloudApi.GetKnowledgebases200Response](docs/GetKnowledgebases200Response.md)
 - [TimewebCloudApi.GetKnowledgebasesTokenPackages200Response](docs/GetKnowledgebasesTokenPackages200Response.md)
 - [TimewebCloudApi.GetKnowledgebasesTokenPackages200ResponseMeta](docs/GetKnowledgebasesTokenPackages200ResponseMeta.md)
 - [TimewebCloudApi.GetKnowledgebasesV2200Response](docs/GetKnowledgebasesV2200Response.md)
 - [TimewebCloudApi.GetKnowledgebasesV3200Response](docs/GetKnowledgebasesV3200Response.md)
 - [TimewebCloudApi.GetKnowledgebasesV3200ResponseMeta](docs/GetKnowledgebasesV3200ResponseMeta.md)
 - [TimewebCloudApi.GetLocations200Response](docs/GetLocations200Response.md)
 - [TimewebCloudApi.GetMailboxes200Response](docs/GetMailboxes200Response.md)
 - [TimewebCloudApi.GetModels200Response](docs/GetModels200Response.md)
 - [TimewebCloudApi.GetModelsV3200Response](docs/GetModelsV3200Response.md)
 - [TimewebCloudApi.GetModelsV3200ResponseMeta](docs/GetModelsV3200ResponseMeta.md)
 - [TimewebCloudApi.GetNetworkDrives200Response](docs/GetNetworkDrives200Response.md)
 - [TimewebCloudApi.GetNetworkDrivesAvailableResources200Response](docs/GetNetworkDrivesAvailableResources200Response.md)
 - [TimewebCloudApi.GetNetworkDrivesPresets200Response](docs/GetNetworkDrivesPresets200Response.md)
 - [TimewebCloudApi.GetNotificationSettings200Response](docs/GetNotificationSettings200Response.md)
 - [TimewebCloudApi.GetOsList200Response](docs/GetOsList200Response.md)
 - [TimewebCloudApi.GetPersons200Response](docs/GetPersons200Response.md)
 - [TimewebCloudApi.GetProjectBalancers200Response](docs/GetProjectBalancers200Response.md)
 - [TimewebCloudApi.GetProjectClusters200Response](docs/GetProjectClusters200Response.md)
 - [TimewebCloudApi.GetProjectDatabases200Response](docs/GetProjectDatabases200Response.md)
 - [TimewebCloudApi.GetProjectDedicatedServers200Response](docs/GetProjectDedicatedServers200Response.md)
 - [TimewebCloudApi.GetProjectServers200Response](docs/GetProjectServers200Response.md)
 - [TimewebCloudApi.GetProjectStorages200Response](docs/GetProjectStorages200Response.md)
 - [TimewebCloudApi.GetProjects200Response](docs/GetProjects200Response.md)
 - [TimewebCloudApi.GetProviders200Response](docs/GetProviders200Response.md)
 - [TimewebCloudApi.GetRepositories200Response](docs/GetRepositories200Response.md)
 - [TimewebCloudApi.GetRestorePoint200Response](docs/GetRestorePoint200Response.md)
 - [TimewebCloudApi.GetRestorePoints200Response](docs/GetRestorePoints200Response.md)
 - [TimewebCloudApi.GetServerDiskBackup200Response](docs/GetServerDiskBackup200Response.md)
 - [TimewebCloudApi.GetServerDiskBackups200Response](docs/GetServerDiskBackups200Response.md)
 - [TimewebCloudApi.GetServerDisks200Response](docs/GetServerDisks200Response.md)
 - [TimewebCloudApi.GetServerIPs200Response](docs/GetServerIPs200Response.md)
 - [TimewebCloudApi.GetServerLogs200Response](docs/GetServerLogs200Response.md)
 - [TimewebCloudApi.GetServerStatistics200Response](docs/GetServerStatistics200Response.md)
 - [TimewebCloudApi.GetServerStatistics200ResponseCpuInner](docs/GetServerStatistics200ResponseCpuInner.md)
 - [TimewebCloudApi.GetServerStatistics200ResponseDiskInner](docs/GetServerStatistics200ResponseDiskInner.md)
 - [TimewebCloudApi.GetServerStatistics200ResponseNetworkTrafficInner](docs/GetServerStatistics200ResponseNetworkTrafficInner.md)
 - [TimewebCloudApi.GetServerStatistics200ResponseRamInner](docs/GetServerStatistics200ResponseRamInner.md)
 - [TimewebCloudApi.GetServerStatisticsNew200Response](docs/GetServerStatisticsNew200Response.md)
 - [TimewebCloudApi.GetServers200Response](docs/GetServers200Response.md)
 - [TimewebCloudApi.GetServersPresets200Response](docs/GetServersPresets200Response.md)
 - [TimewebCloudApi.GetServicePrices200Response](docs/GetServicePrices200Response.md)
 - [TimewebCloudApi.GetServicePrices200ResponseMeta](docs/GetServicePrices200ResponseMeta.md)
 - [TimewebCloudApi.GetSoftware200Response](docs/GetSoftware200Response.md)
 - [TimewebCloudApi.GetStorageSubdomains200Response](docs/GetStorageSubdomains200Response.md)
 - [TimewebCloudApi.GetStorageTransferStatus200Response](docs/GetStorageTransferStatus200Response.md)
 - [TimewebCloudApi.GetStorageUsers200Response](docs/GetStorageUsers200Response.md)
 - [TimewebCloudApi.GetStoragesPresets200Response](docs/GetStoragesPresets200Response.md)
 - [TimewebCloudApi.GetTLD200Response](docs/GetTLD200Response.md)
 - [TimewebCloudApi.GetTLDs200Response](docs/GetTLDs200Response.md)
 - [TimewebCloudApi.GetVPCPorts200Response](docs/GetVPCPorts200Response.md)
 - [TimewebCloudApi.GetVPCServices200Response](docs/GetVPCServices200Response.md)
 - [TimewebCloudApi.GetVPCs200Response](docs/GetVPCs200Response.md)
 - [TimewebCloudApi.HttpResource](docs/HttpResource.md)
 - [TimewebCloudApi.HttpResourceConfig](docs/HttpResourceConfig.md)
 - [TimewebCloudApi.Image](docs/Image.md)
 - [TimewebCloudApi.ImageDownload](docs/ImageDownload.md)
 - [TimewebCloudApi.ImageDownloadResponse](docs/ImageDownloadResponse.md)
 - [TimewebCloudApi.ImageDownloadsResponse](docs/ImageDownloadsResponse.md)
 - [TimewebCloudApi.ImageInAPI](docs/ImageInAPI.md)
 - [TimewebCloudApi.ImageOutResponse](docs/ImageOutResponse.md)
 - [TimewebCloudApi.ImageStatus](docs/ImageStatus.md)
 - [TimewebCloudApi.ImageUpdateAPI](docs/ImageUpdateAPI.md)
 - [TimewebCloudApi.ImageUploadResponse](docs/ImageUploadResponse.md)
 - [TimewebCloudApi.ImageUploadUrlOut](docs/ImageUploadUrlOut.md)
 - [TimewebCloudApi.ImageUrlAuth](docs/ImageUrlAuth.md)
 - [TimewebCloudApi.ImageUrlIn](docs/ImageUrlIn.md)
 - [TimewebCloudApi.ImagesOutResponse](docs/ImagesOutResponse.md)
 - [TimewebCloudApi.IncreaseNodes](docs/IncreaseNodes.md)
 - [TimewebCloudApi.IndexingSchedule](docs/IndexingSchedule.md)
 - [TimewebCloudApi.InfoServicePrice](docs/InfoServicePrice.md)
 - [TimewebCloudApi.InitializeParams](docs/InitializeParams.md)
 - [TimewebCloudApi.InitializeParamsClientInfo](docs/InitializeParamsClientInfo.md)
 - [TimewebCloudApi.InitializeResult](docs/InitializeResult.md)
 - [TimewebCloudApi.InitializeResultServerInfo](docs/InitializeResultServerInfo.md)
 - [TimewebCloudApi.InstallAgentSkillFromCatalog200Response](docs/InstallAgentSkillFromCatalog200Response.md)
 - [TimewebCloudApi.InstallAgentSkillFromCatalog200ResponseMeta](docs/InstallAgentSkillFromCatalog200ResponseMeta.md)
 - [TimewebCloudApi.InstallAndConnectAgentSkill200Response](docs/InstallAndConnectAgentSkill200Response.md)
 - [TimewebCloudApi.InstallAndConnectSkill](docs/InstallAndConnectSkill.md)
 - [TimewebCloudApi.InstallTool](docs/InstallTool.md)
 - [TimewebCloudApi.Invoice](docs/Invoice.md)
 - [TimewebCloudApi.Ip](docs/Ip.md)
 - [TimewebCloudApi.IssueCertificate](docs/IssueCertificate.md)
 - [TimewebCloudApi.JivoIntegration](docs/JivoIntegration.md)
 - [TimewebCloudApi.JsonRpcError](docs/JsonRpcError.md)
 - [TimewebCloudApi.JsonRpcErrorResponse](docs/JsonRpcErrorResponse.md)
 - [TimewebCloudApi.JsonRpcNotification](docs/JsonRpcNotification.md)
 - [TimewebCloudApi.JsonRpcRequest](docs/JsonRpcRequest.md)
 - [TimewebCloudApi.JsonRpcResultResponse](docs/JsonRpcResultResponse.md)
 - [TimewebCloudApi.K8SVersionsResponse](docs/K8SVersionsResponse.md)
 - [TimewebCloudApi.Kafka](docs/Kafka.md)
 - [TimewebCloudApi.KafkaConfigParameters](docs/KafkaConfigParameters.md)
 - [TimewebCloudApi.Knowledgebase](docs/Knowledgebase.md)
 - [TimewebCloudApi.KnowledgebaseAddTokenPackage](docs/KnowledgebaseAddTokenPackage.md)
 - [TimewebCloudApi.KnowledgebaseV2](docs/KnowledgebaseV2.md)
 - [TimewebCloudApi.KnowledgebaseV3](docs/KnowledgebaseV3.md)
 - [TimewebCloudApi.LinkKnowledgebase](docs/LinkKnowledgebase.md)
 - [TimewebCloudApi.ListAiSolutionConversations200Response](docs/ListAiSolutionConversations200Response.md)
 - [TimewebCloudApi.ListAiSolutionTelegramBots200Response](docs/ListAiSolutionTelegramBots200Response.md)
 - [TimewebCloudApi.ListAiSolutionTypes200Response](docs/ListAiSolutionTypes200Response.md)
 - [TimewebCloudApi.ListAiSolutions200Response](docs/ListAiSolutions200Response.md)
 - [TimewebCloudApi.Location](docs/Location.md)
 - [TimewebCloudApi.LocationDto](docs/LocationDto.md)
 - [TimewebCloudApi.Mailbox](docs/Mailbox.md)
 - [TimewebCloudApi.MailboxAutoReply](docs/MailboxAutoReply.md)
 - [TimewebCloudApi.MailboxForwardingIncoming](docs/MailboxForwardingIncoming.md)
 - [TimewebCloudApi.MailboxForwardingOutgoing](docs/MailboxForwardingOutgoing.md)
 - [TimewebCloudApi.MailboxResponse](docs/MailboxResponse.md)
 - [TimewebCloudApi.MailboxSpamFilter](docs/MailboxSpamFilter.md)
 - [TimewebCloudApi.MailboxV2](docs/MailboxV2.md)
 - [TimewebCloudApi.MailboxesBatchV2](docs/MailboxesBatchV2.md)
 - [TimewebCloudApi.MasterPresetOutApi](docs/MasterPresetOutApi.md)
 - [TimewebCloudApi.Meta](docs/Meta.md)
 - [TimewebCloudApi.Meta1](docs/Meta1.md)
 - [TimewebCloudApi.Meta2](docs/Meta2.md)
 - [TimewebCloudApi.Model](docs/Model.md)
 - [TimewebCloudApi.ModelBatch](docs/ModelBatch.md)
 - [TimewebCloudApi.ModelParamInfo](docs/ModelParamInfo.md)
 - [TimewebCloudApi.ModelParameter](docs/ModelParameter.md)
 - [TimewebCloudApi.ModelPriceTier](docs/ModelPriceTier.md)
 - [TimewebCloudApi.ModelV3](docs/ModelV3.md)
 - [TimewebCloudApi.Mongodb](docs/Mongodb.md)
 - [TimewebCloudApi.MountNetworkDrive](docs/MountNetworkDrive.md)
 - [TimewebCloudApi.Mysql](docs/Mysql.md)
 - [TimewebCloudApi.NatIn](docs/NatIn.md)
 - [TimewebCloudApi.Network](docs/Network.md)
 - [TimewebCloudApi.NetworkDrive](docs/NetworkDrive.md)
 - [TimewebCloudApi.NetworkDriveAvailableResource](docs/NetworkDriveAvailableResource.md)
 - [TimewebCloudApi.NetworkDrivePreset](docs/NetworkDrivePreset.md)
 - [TimewebCloudApi.NetworkDrivePresetRead](docs/NetworkDrivePresetRead.md)
 - [TimewebCloudApi.NetworkDrivePresetWrite](docs/NetworkDrivePresetWrite.md)
 - [TimewebCloudApi.NetworkDriveServiceListInner](docs/NetworkDriveServiceListInner.md)
 - [TimewebCloudApi.NetworkDriversResponse](docs/NetworkDriversResponse.md)
 - [TimewebCloudApi.NetworkEdit](docs/NetworkEdit.md)
 - [TimewebCloudApi.NetworkIn](docs/NetworkIn.md)
 - [TimewebCloudApi.NetworkOut](docs/NetworkOut.md)
 - [TimewebCloudApi.NetworkResponse](docs/NetworkResponse.md)
 - [TimewebCloudApi.NetworksResponse](docs/NetworksResponse.md)
 - [TimewebCloudApi.NodeGroupIn](docs/NodeGroupIn.md)
 - [TimewebCloudApi.NodeGroupInConfiguration](docs/NodeGroupInConfiguration.md)
 - [TimewebCloudApi.NodeGroupOut](docs/NodeGroupOut.md)
 - [TimewebCloudApi.NodeGroupResponse](docs/NodeGroupResponse.md)
 - [TimewebCloudApi.NodeGroupsResponse](docs/NodeGroupsResponse.md)
 - [TimewebCloudApi.NodeOut](docs/NodeOut.md)
 - [TimewebCloudApi.NodesResponse](docs/NodesResponse.md)
 - [TimewebCloudApi.NotificationSetting](docs/NotificationSetting.md)
 - [TimewebCloudApi.NotificationSettingChannel](docs/NotificationSettingChannel.md)
 - [TimewebCloudApi.NotificationSettingChannels](docs/NotificationSettingChannels.md)
 - [TimewebCloudApi.NotificationSettingType](docs/NotificationSettingType.md)
 - [TimewebCloudApi.OS](docs/OS.md)
 - [TimewebCloudApi.Opensearch](docs/Opensearch.md)
 - [TimewebCloudApi.Org](docs/Org.md)
 - [TimewebCloudApi.OriginNode](docs/OriginNode.md)
 - [TimewebCloudApi.OriginServer](docs/OriginServer.md)
 - [TimewebCloudApi.OutgoingIsDisabled](docs/OutgoingIsDisabled.md)
 - [TimewebCloudApi.OutgoingIsEnabled](docs/OutgoingIsEnabled.md)
 - [TimewebCloudApi.PerformActionOnBackupRequest](docs/PerformActionOnBackupRequest.md)
 - [TimewebCloudApi.PerformActionOnServerRequest](docs/PerformActionOnServerRequest.md)
 - [TimewebCloudApi.Person](docs/Person.md)
 - [TimewebCloudApi.Person2](docs/Person2.md)
 - [TimewebCloudApi.Policy](docs/Policy.md)
 - [TimewebCloudApi.Postgres](docs/Postgres.md)
 - [TimewebCloudApi.Postgresql](docs/Postgresql.md)
 - [TimewebCloudApi.PreloadCache](docs/PreloadCache.md)
 - [TimewebCloudApi.Preset](docs/Preset.md)
 - [TimewebCloudApi.PresetsBalancer](docs/PresetsBalancer.md)
 - [TimewebCloudApi.PresetsDbs](docs/PresetsDbs.md)
 - [TimewebCloudApi.PresetsResponse](docs/PresetsResponse.md)
 - [TimewebCloudApi.PresetsStorage](docs/PresetsStorage.md)
 - [TimewebCloudApi.Project](docs/Project.md)
 - [TimewebCloudApi.ProjectResource](docs/ProjectResource.md)
 - [TimewebCloudApi.PropertiesMysql](docs/PropertiesMysql.md)
 - [TimewebCloudApi.PropertiesValkey](docs/PropertiesValkey.md)
 - [TimewebCloudApi.Provider](docs/Provider.md)
 - [TimewebCloudApi.Providers](docs/Providers.md)
 - [TimewebCloudApi.Rabbitmq](docs/Rabbitmq.md)
 - [TimewebCloudApi.ReduceNodes](docs/ReduceNodes.md)
 - [TimewebCloudApi.RegenerateAiSolutionAiKey200Response](docs/RegenerateAiSolutionAiKey200Response.md)
 - [TimewebCloudApi.RegistriesResponse](docs/RegistriesResponse.md)
 - [TimewebCloudApi.RegistryEdit](docs/RegistryEdit.md)
 - [TimewebCloudApi.RegistryIn](docs/RegistryIn.md)
 - [TimewebCloudApi.RegistryInConfiguration](docs/RegistryInConfiguration.md)
 - [TimewebCloudApi.RegistryOut](docs/RegistryOut.md)
 - [TimewebCloudApi.RegistryOutDiskStats](docs/RegistryOutDiskStats.md)
 - [TimewebCloudApi.RegistryResponse](docs/RegistryResponse.md)
 - [TimewebCloudApi.RemoveCountries](docs/RemoveCountries.md)
 - [TimewebCloudApi.RemoveIps](docs/RemoveIps.md)
 - [TimewebCloudApi.Replica](docs/Replica.md)
 - [TimewebCloudApi.ReplicaDisk](docs/ReplicaDisk.md)
 - [TimewebCloudApi.RepositoriesResponse](docs/RepositoriesResponse.md)
 - [TimewebCloudApi.RepositoriesTagsResponse](docs/RepositoriesTagsResponse.md)
 - [TimewebCloudApi.Repository](docs/Repository.md)
 - [TimewebCloudApi.ResetAiSolutionChat](docs/ResetAiSolutionChat.md)
 - [TimewebCloudApi.ResetAiSolutionChat200Response](docs/ResetAiSolutionChat200Response.md)
 - [TimewebCloudApi.Resource](docs/Resource.md)
 - [TimewebCloudApi.ResourceTransfer](docs/ResourceTransfer.md)
 - [TimewebCloudApi.ResourceType](docs/ResourceType.md)
 - [TimewebCloudApi.ResourcesListResult](docs/ResourcesListResult.md)
 - [TimewebCloudApi.ResourcesReadParams](docs/ResourcesReadParams.md)
 - [TimewebCloudApi.ResourcesReadResult](docs/ResourcesReadResult.md)
 - [TimewebCloudApi.ResourcesReadResultContentsInner](docs/ResourcesReadResultContentsInner.md)
 - [TimewebCloudApi.RestorePoint](docs/RestorePoint.md)
 - [TimewebCloudApi.RetentionRuleIn](docs/RetentionRuleIn.md)
 - [TimewebCloudApi.RetentionRuleOut](docs/RetentionRuleOut.md)
 - [TimewebCloudApi.RetentionRulePeriod](docs/RetentionRulePeriod.md)
 - [TimewebCloudApi.RetentionRulesListResponse](docs/RetentionRulesListResponse.md)
 - [TimewebCloudApi.RetentionRulesResponse](docs/RetentionRulesResponse.md)
 - [TimewebCloudApi.RetrievalMode](docs/RetrievalMode.md)
 - [TimewebCloudApi.RetrievalModeRef](docs/RetrievalModeRef.md)
 - [TimewebCloudApi.RouterEdit](docs/RouterEdit.md)
 - [TimewebCloudApi.RouterIn](docs/RouterIn.md)
 - [TimewebCloudApi.RouterInIpsInner](docs/RouterInIpsInner.md)
 - [TimewebCloudApi.RouterInIpsInnerNat](docs/RouterInIpsInnerNat.md)
 - [TimewebCloudApi.RouterInNetworksInner](docs/RouterInNetworksInner.md)
 - [TimewebCloudApi.RouterInParentService](docs/RouterInParentService.md)
 - [TimewebCloudApi.RouterNetworkMeta](docs/RouterNetworkMeta.md)
 - [TimewebCloudApi.RouterNetworkMetaDhcp](docs/RouterNetworkMetaDhcp.md)
 - [TimewebCloudApi.RouterOut](docs/RouterOut.md)
 - [TimewebCloudApi.RouterOutIpsInner](docs/RouterOutIpsInner.md)
 - [TimewebCloudApi.RouterOutIpsInnerNat](docs/RouterOutIpsInnerNat.md)
 - [TimewebCloudApi.RouterOutNodesInner](docs/RouterOutNodesInner.md)
 - [TimewebCloudApi.RouterOutParentServicesInner](docs/RouterOutParentServicesInner.md)
 - [TimewebCloudApi.RouterPreset](docs/RouterPreset.md)
 - [TimewebCloudApi.RouterPresetsResponse](docs/RouterPresetsResponse.md)
 - [TimewebCloudApi.RouterResponse](docs/RouterResponse.md)
 - [TimewebCloudApi.RouterStatistic](docs/RouterStatistic.md)
 - [TimewebCloudApi.RouterStatisticListInner](docs/RouterStatisticListInner.md)
 - [TimewebCloudApi.RouterStatisticMeta](docs/RouterStatisticMeta.md)
 - [TimewebCloudApi.RouterStatisticsResponse](docs/RouterStatisticsResponse.md)
 - [TimewebCloudApi.RoutersResponse](docs/RoutersResponse.md)
 - [TimewebCloudApi.Rule](docs/Rule.md)
 - [TimewebCloudApi.S3Backup](docs/S3Backup.md)
 - [TimewebCloudApi.S3Subdomain](docs/S3Subdomain.md)
 - [TimewebCloudApi.SchemasBaseError](docs/SchemasBaseError.md)
 - [TimewebCloudApi.SchemasMeta](docs/SchemasMeta.md)
 - [TimewebCloudApi.SchemasPresetsResponse](docs/SchemasPresetsResponse.md)
 - [TimewebCloudApi.SendAiSolutionMessage](docs/SendAiSolutionMessage.md)
 - [TimewebCloudApi.SendAiSolutionMessage200Response](docs/SendAiSolutionMessage200Response.md)
 - [TimewebCloudApi.ServerBackup](docs/ServerBackup.md)
 - [TimewebCloudApi.ServerBackupDownloadUrl](docs/ServerBackupDownloadUrl.md)
 - [TimewebCloudApi.ServerBackupDownloadUrlRequest](docs/ServerBackupDownloadUrlRequest.md)
 - [TimewebCloudApi.ServerDisk](docs/ServerDisk.md)
 - [TimewebCloudApi.ServerIp](docs/ServerIp.md)
 - [TimewebCloudApi.ServerLog](docs/ServerLog.md)
 - [TimewebCloudApi.ServersConfigurator](docs/ServersConfigurator.md)
 - [TimewebCloudApi.ServersConfiguratorRequirements](docs/ServersConfiguratorRequirements.md)
 - [TimewebCloudApi.ServersOs](docs/ServersOs.md)
 - [TimewebCloudApi.ServersOsRequirements](docs/ServersOsRequirements.md)
 - [TimewebCloudApi.ServersPreset](docs/ServersPreset.md)
 - [TimewebCloudApi.ServersSoftware](docs/ServersSoftware.md)
 - [TimewebCloudApi.ServersSoftwareRequirements](docs/ServersSoftwareRequirements.md)
 - [TimewebCloudApi.ServersStatistics](docs/ServersStatistics.md)
 - [TimewebCloudApi.ServersStatisticsListInner](docs/ServersStatisticsListInner.md)
 - [TimewebCloudApi.ServersStatisticsMeta](docs/ServersStatisticsMeta.md)
 - [TimewebCloudApi.ServiceCostType](docs/ServiceCostType.md)
 - [TimewebCloudApi.ServicePrice](docs/ServicePrice.md)
 - [TimewebCloudApi.ServicePriceConfiguration](docs/ServicePriceConfiguration.md)
 - [TimewebCloudApi.ServicePriceType](docs/ServicePriceType.md)
 - [TimewebCloudApi.ServiceServicePrice](docs/ServiceServicePrice.md)
 - [TimewebCloudApi.ServiceServicePriceNodeGroupsInner](docs/ServiceServicePriceNodeGroupsInner.md)
 - [TimewebCloudApi.SetAgentSkill](docs/SetAgentSkill.md)
 - [TimewebCloudApi.SetAgentSkillForAgent200Response](docs/SetAgentSkillForAgent200Response.md)
 - [TimewebCloudApi.SetLabels](docs/SetLabels.md)
 - [TimewebCloudApi.SettingCondition](docs/SettingCondition.md)
 - [TimewebCloudApi.Skill](docs/Skill.md)
 - [TimewebCloudApi.SkillAgent](docs/SkillAgent.md)
 - [TimewebCloudApi.SkillCatalogItem](docs/SkillCatalogItem.md)
 - [TimewebCloudApi.SkillSaveMeta](docs/SkillSaveMeta.md)
 - [TimewebCloudApi.SkillScript](docs/SkillScript.md)
 - [TimewebCloudApi.SkillScriptInput](docs/SkillScriptInput.md)
 - [TimewebCloudApi.SkillVersion](docs/SkillVersion.md)
 - [TimewebCloudApi.SpamFilterIsDisabled](docs/SpamFilterIsDisabled.md)
 - [TimewebCloudApi.SpamFilterIsEnabled](docs/SpamFilterIsEnabled.md)
 - [TimewebCloudApi.SpamProtectionIsDisabled](docs/SpamProtectionIsDisabled.md)
 - [TimewebCloudApi.SpamProtectionIsEnabled](docs/SpamProtectionIsEnabled.md)
 - [TimewebCloudApi.SshKey](docs/SshKey.md)
 - [TimewebCloudApi.SshKeyUsedByInner](docs/SshKeyUsedByInner.md)
 - [TimewebCloudApi.StartGcScanResponse](docs/StartGcScanResponse.md)
 - [TimewebCloudApi.StaticRouteIn](docs/StaticRouteIn.md)
 - [TimewebCloudApi.StaticRouteOut](docs/StaticRouteOut.md)
 - [TimewebCloudApi.StaticRouteResponse](docs/StaticRouteResponse.md)
 - [TimewebCloudApi.StaticRoutesResponse](docs/StaticRoutesResponse.md)
 - [TimewebCloudApi.Statistics](docs/Statistics.md)
 - [TimewebCloudApi.StatisticsRequestsInner](docs/StatisticsRequestsInner.md)
 - [TimewebCloudApi.StatisticsTrafficInner](docs/StatisticsTrafficInner.md)
 - [TimewebCloudApi.Status](docs/Status.md)
 - [TimewebCloudApi.StatusCompanyInfo](docs/StatusCompanyInfo.md)
 - [TimewebCloudApi.StopAiSolutionChat](docs/StopAiSolutionChat.md)
 - [TimewebCloudApi.StreamError](docs/StreamError.md)
 - [TimewebCloudApi.Subdomain](docs/Subdomain.md)
 - [TimewebCloudApi.SyncAgentEntityLimits](docs/SyncAgentEntityLimits.md)
 - [TimewebCloudApi.SyncAgentEntityLimitsLimitsInner](docs/SyncAgentEntityLimitsLimitsInner.md)
 - [TimewebCloudApi.SyncAgentSkillAgentsVersions200Response](docs/SyncAgentSkillAgentsVersions200Response.md)
 - [TimewebCloudApi.SyncAgentSkillAgentsVersions200ResponseMeta](docs/SyncAgentSkillAgentsVersions200ResponseMeta.md)
 - [TimewebCloudApi.SyncAgentSkillVersionsForAgent200Response](docs/SyncAgentSkillVersionsForAgent200Response.md)
 - [TimewebCloudApi.SyncAiKeyLimits](docs/SyncAiKeyLimits.md)
 - [TimewebCloudApi.SyncAiKeyLimitsLimitsInner](docs/SyncAiKeyLimitsLimitsInner.md)
 - [TimewebCloudApi.Tags](docs/Tags.md)
 - [TimewebCloudApi.TextContent](docs/TextContent.md)
 - [TimewebCloudApi.TokenPackage](docs/TokenPackage.md)
 - [TimewebCloudApi.Tool](docs/Tool.md)
 - [TimewebCloudApi.Tool2](docs/Tool2.md)
 - [TimewebCloudApi.Tool2Annotations](docs/Tool2Annotations.md)
 - [TimewebCloudApi.ToolAuthData](docs/ToolAuthData.md)
 - [TimewebCloudApi.ToolAuthDataParams](docs/ToolAuthDataParams.md)
 - [TimewebCloudApi.ToolConfigField](docs/ToolConfigField.md)
 - [TimewebCloudApi.ToolMethod](docs/ToolMethod.md)
 - [TimewebCloudApi.ToolPrice](docs/ToolPrice.md)
 - [TimewebCloudApi.ToolTemplate](docs/ToolTemplate.md)
 - [TimewebCloudApi.ToolTemplateConfigSchema](docs/ToolTemplateConfigSchema.md)
 - [TimewebCloudApi.ToolsCallParams](docs/ToolsCallParams.md)
 - [TimewebCloudApi.ToolsCallResult](docs/ToolsCallResult.md)
 - [TimewebCloudApi.ToolsListResult](docs/ToolsListResult.md)
 - [TimewebCloudApi.TopLevelDomain](docs/TopLevelDomain.md)
 - [TimewebCloudApi.TopLevelDomainAllowedBuyPeriodsInner](docs/TopLevelDomainAllowedBuyPeriodsInner.md)
 - [TimewebCloudApi.TrafficUsage](docs/TrafficUsage.md)
 - [TimewebCloudApi.TransferStatus](docs/TransferStatus.md)
 - [TimewebCloudApi.TransferStatusErrorsInner](docs/TransferStatusErrorsInner.md)
 - [TimewebCloudApi.TransferStorageRequest](docs/TransferStorageRequest.md)
 - [TimewebCloudApi.URLType](docs/URLType.md)
 - [TimewebCloudApi.UpdateAdmin](docs/UpdateAdmin.md)
 - [TimewebCloudApi.UpdateAgent](docs/UpdateAgent.md)
 - [TimewebCloudApi.UpdateAgentEntityLimit](docs/UpdateAgentEntityLimit.md)
 - [TimewebCloudApi.UpdateAgentTool](docs/UpdateAgentTool.md)
 - [TimewebCloudApi.UpdateAiKey](docs/UpdateAiKey.md)
 - [TimewebCloudApi.UpdateAiKey200Response](docs/UpdateAiKey200Response.md)
 - [TimewebCloudApi.UpdateAiKeyLimit](docs/UpdateAiKeyLimit.md)
 - [TimewebCloudApi.UpdateAiSolution](docs/UpdateAiSolution.md)
 - [TimewebCloudApi.UpdateAppSettings200Response](docs/UpdateAppSettings200Response.md)
 - [TimewebCloudApi.UpdateAuthRestrictionsByCountriesRequest](docs/UpdateAuthRestrictionsByCountriesRequest.md)
 - [TimewebCloudApi.UpdateAutoBackup](docs/UpdateAutoBackup.md)
 - [TimewebCloudApi.UpdateBalancer](docs/UpdateBalancer.md)
 - [TimewebCloudApi.UpdateBot](docs/UpdateBot.md)
 - [TimewebCloudApi.UpdateCluster](docs/UpdateCluster.md)
 - [TimewebCloudApi.UpdateClusterConfiguration](docs/UpdateClusterConfiguration.md)
 - [TimewebCloudApi.UpdateClusterV2](docs/UpdateClusterV2.md)
 - [TimewebCloudApi.UpdateClusterV2DiskAutoscaling](docs/UpdateClusterV2DiskAutoscaling.md)
 - [TimewebCloudApi.UpdateClusterV2MaintenanceSlot](docs/UpdateClusterV2MaintenanceSlot.md)
 - [TimewebCloudApi.UpdateDatabaseCluster200Response](docs/UpdateDatabaseCluster200Response.md)
 - [TimewebCloudApi.UpdateDatabaseInstance409Response](docs/UpdateDatabaseInstance409Response.md)
 - [TimewebCloudApi.UpdateDedicatedServerRequest](docs/UpdateDedicatedServerRequest.md)
 - [TimewebCloudApi.UpdateDocument](docs/UpdateDocument.md)
 - [TimewebCloudApi.UpdateDomain](docs/UpdateDomain.md)
 - [TimewebCloudApi.UpdateDomainAutoProlongation200Response](docs/UpdateDomainAutoProlongation200Response.md)
 - [TimewebCloudApi.UpdateDomainMailInfoRequest](docs/UpdateDomainMailInfoRequest.md)
 - [TimewebCloudApi.UpdateDomainNameServers](docs/UpdateDomainNameServers.md)
 - [TimewebCloudApi.UpdateDomainNameServersNameServersInner](docs/UpdateDomainNameServersNameServersInner.md)
 - [TimewebCloudApi.UpdateFloatingIp](docs/UpdateFloatingIp.md)
 - [TimewebCloudApi.UpdateHttpResource](docs/UpdateHttpResource.md)
 - [TimewebCloudApi.UpdateInstance](docs/UpdateInstance.md)
 - [TimewebCloudApi.UpdateKafkaConfigParameters](docs/UpdateKafkaConfigParameters.md)
 - [TimewebCloudApi.UpdateKeyRequest](docs/UpdateKeyRequest.md)
 - [TimewebCloudApi.UpdateKnowledgebase](docs/UpdateKnowledgebase.md)
 - [TimewebCloudApi.UpdateMailbox](docs/UpdateMailbox.md)
 - [TimewebCloudApi.UpdateMailboxV2](docs/UpdateMailboxV2.md)
 - [TimewebCloudApi.UpdateMailboxV2200Response](docs/UpdateMailboxV2200Response.md)
 - [TimewebCloudApi.UpdateMaxBot](docs/UpdateMaxBot.md)
 - [TimewebCloudApi.UpdateNetworkDrive](docs/UpdateNetworkDrive.md)
 - [TimewebCloudApi.UpdateNotificationSettingsRequest](docs/UpdateNotificationSettingsRequest.md)
 - [TimewebCloudApi.UpdateNotificationSettingsRequestSettingsInner](docs/UpdateNotificationSettingsRequestSettingsInner.md)
 - [TimewebCloudApi.UpdateNotificationSettingsRequestSettingsInnerChannels](docs/UpdateNotificationSettingsRequestSettingsInnerChannels.md)
 - [TimewebCloudApi.UpdatePerson](docs/UpdatePerson.md)
 - [TimewebCloudApi.UpdateProject](docs/UpdateProject.md)
 - [TimewebCloudApi.UpdateRetentionRulesIn](docs/UpdateRetentionRulesIn.md)
 - [TimewebCloudApi.UpdateRule](docs/UpdateRule.md)
 - [TimewebCloudApi.UpdateS3Backup](docs/UpdateS3Backup.md)
 - [TimewebCloudApi.UpdateServer](docs/UpdateServer.md)
 - [TimewebCloudApi.UpdateServerConfigurator](docs/UpdateServerConfigurator.md)
 - [TimewebCloudApi.UpdateServerDiskBackupRequest](docs/UpdateServerDiskBackupRequest.md)
 - [TimewebCloudApi.UpdateServerDiskRequest](docs/UpdateServerDiskRequest.md)
 - [TimewebCloudApi.UpdateServerIPRequest](docs/UpdateServerIPRequest.md)
 - [TimewebCloudApi.UpdateServerNATRequest](docs/UpdateServerNATRequest.md)
 - [TimewebCloudApi.UpdateServerOSBootModeRequest](docs/UpdateServerOSBootModeRequest.md)
 - [TimewebCloudApi.UpdateSettings](docs/UpdateSettings.md)
 - [TimewebCloudApi.UpdateSkill](docs/UpdateSkill.md)
 - [TimewebCloudApi.UpdateStorageRequest](docs/UpdateStorageRequest.md)
 - [TimewebCloudApi.UpdateStorageRequestConfigurator](docs/UpdateStorageRequestConfigurator.md)
 - [TimewebCloudApi.UpdateStorageUser200Response](docs/UpdateStorageUser200Response.md)
 - [TimewebCloudApi.UpdateStorageUserRequest](docs/UpdateStorageUserRequest.md)
 - [TimewebCloudApi.UpdateTool](docs/UpdateTool.md)
 - [TimewebCloudApi.UpdateVpc](docs/UpdateVpc.md)
 - [TimewebCloudApi.UploadResult](docs/UploadResult.md)
 - [TimewebCloudApi.UploadSuccessful](docs/UploadSuccessful.md)
 - [TimewebCloudApi.UploadSuccessfulResponse](docs/UploadSuccessfulResponse.md)
 - [TimewebCloudApi.UrlStatus](docs/UrlStatus.md)
 - [TimewebCloudApi.Use](docs/Use.md)
 - [TimewebCloudApi.UserNode](docs/UserNode.md)
 - [TimewebCloudApi.Valkey](docs/Valkey.md)
 - [TimewebCloudApi.Vds](docs/Vds.md)
 - [TimewebCloudApi.VdsDisksInner](docs/VdsDisksInner.md)
 - [TimewebCloudApi.VdsImage](docs/VdsImage.md)
 - [TimewebCloudApi.VdsNetworksInner](docs/VdsNetworksInner.md)
 - [TimewebCloudApi.VdsNetworksInnerIpsInner](docs/VdsNetworksInnerIpsInner.md)
 - [TimewebCloudApi.VdsOs](docs/VdsOs.md)
 - [TimewebCloudApi.VdsSoftware](docs/VdsSoftware.md)
 - [TimewebCloudApi.Vpc](docs/Vpc.md)
 - [TimewebCloudApi.VpcPort](docs/VpcPort.md)
 - [TimewebCloudApi.VpcPortService](docs/VpcPortService.md)
 - [TimewebCloudApi.VpcService](docs/VpcService.md)
 - [TimewebCloudApi.WorkerPresetOutApi](docs/WorkerPresetOutApi.md)


## Documentation for Authorization


Authentication schemes defined for the API:
### Bearer

- **Type**: Bearer authentication (JWT)

### AiGatewayKey

- **Type**: Bearer authentication

