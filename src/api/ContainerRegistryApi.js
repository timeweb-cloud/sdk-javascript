/**
 * Timeweb Cloud API
 * # Введение API Timeweb Cloud позволяет вам управлять ресурсами в облаке программным способом с использованием обычных HTTP-запросов.  Множество функций, которые доступны в панели управления Timeweb Cloud, также доступны через API, что позволяет вам автоматизировать ваши собственные сценарии.  В этой документации сперва будет описан общий дизайн и принципы работы API, а после этого конкретные конечные точки. Также будут приведены примеры запросов к ним.   ## Запросы Запросы должны выполняться по протоколу `HTTPS`, чтобы гарантировать шифрование транзакций. Поддерживаются следующие методы запроса: |Метод|Применение| |--- |--- | |GET|Извлекает данные о коллекциях и отдельных ресурсах.| |POST|Для коллекций создает новый ресурс этого типа. Также используется для выполнения действий с конкретным ресурсом.| |PUT|Обновляет существующий ресурс.| |PATCH|Некоторые ресурсы поддерживают частичное обновление, то есть обновление только части атрибутов ресурса, в этом случае вместо метода PUT будет использован PATCH.| |DELETE|Удаляет ресурс.|  Методы `POST`, `PUT` и `PATCH` могут включать объект в тело запроса с типом содержимого `application/json`.  ### Параметры в запросах Некоторые коллекции поддерживают пагинацию, поиск или сортировку в запросах. В параметрах запроса требуется передать: - `limit` — обозначает количество записей, которое необходимо вернуть  - `offset` — указывает на смещение, относительно начала списка  - `search` — позволяет указать набор символов для поиска  - `sort` — можно задать правило сортировки коллекции  ## Ответы Запросы вернут один из следующих кодов состояния ответа HTTP:  |Статус|Описание| |--- |--- | |200 OK|Действие с ресурсом было выполнено успешно.| |201 Created|Ресурс был успешно создан. При этом ресурс может быть как уже готовым к использованию, так и находиться в процессе запуска.| |204 No Content|Действие с ресурсом было выполнено успешно, и ответ не содержит дополнительной информации в теле.| |400 Bad Request|Был отправлен неверный запрос, например, в нем отсутствуют обязательные параметры и т. д. Тело ответа будет содержать дополнительную информацию об ошибке.| |401 Unauthorized|Ошибка аутентификации.| |403 Forbidden|Аутентификация прошла успешно, но недостаточно прав для выполнения действия.| |404 Not Found|Запрашиваемый ресурс не найден.| |409 Conflict|Запрос конфликтует с текущим состоянием.| |423 Locked|Ресурс из запроса заблокирован от применения к нему указанного метода.| |429 Too Many Requests|Был достигнут лимит по количеству запросов в единицу времени.| |500 Internal Server Error|При выполнении запроса произошла какая-то внутренняя ошибка. Чтобы решить эту проблему, лучше всего создать тикет в панели управления.|  ### Структура успешного ответа Все конечные точки будут возвращать данные в формате `JSON`. Ответы на `GET`-запросы будут иметь на верхнем уровне следующую структуру атрибутов:  |Название поля|Тип|Описание| |--- |--- |--- | |[entity_name]|object, object[], string[], number[], boolean|Динамическое поле, которое будет меняться в зависимости от запрашиваемого ресурса и будет содержать все атрибуты, необходимые для описания этого ресурса. Например, при запросе списка баз данных будет возвращаться поле `dbs`, а при запросе конкретного облачного сервера `server`. Для некоторых конечных точек в ответе может возвращаться сразу несколько ресурсов.| |meta|object|Опционально. Объект, который содержит вспомогательную информацию о ресурсе. Чаще всего будет встречаться при запросе коллекций и содержать поле `total`, которое будет указывать на количество элементов в коллекции.| |response_id|string|Опционально. В большинстве случаев в ответе будет содержаться ID ответа в формате UUIDv4, который однозначно указывает на ваш запрос внутри нашей системы. Если вам потребуется задать вопрос нашей поддержке, приложите к вопросу этот ID— так мы сможем найти ответ на него намного быстрее. Также вы можете использовать этот ID, чтобы убедиться, что это новый ответ на запрос и результат не был получен из кэша.|  Пример запроса на получение списка SSH-ключей: ```     HTTP/2.0 200 OK     {       \"ssh_keys\":[           {             \"body\":\"ssh-rsa AAAAB3NzaC1sdfghjkOAsBwWhs= example@device.local\",             \"created_at\":\"2021-09-15T19:52:27Z\",             \"expired_at\":null,             \"id\":5297,             \"is_default\":false,             \"name\":\"example@device.local\",             \"used_at\":null,             \"used_by\":[]           }       ],       \"meta\":{           \"total\":1       },       \"response_id\":\"94608d15-8672-4eed-8ab6-28bd6fa3cdf7\"     } ```  ### Структура ответа с ошибкой |Название поля|Тип|Описание| |--- |--- |--- | |status_code|number|Короткий числовой идентификатор ошибки.| |error_code|string|Короткий текстовый идентификатор ошибки, который уточняет числовой идентификатор и удобен для программной обработки. Самый простой пример — это код `not_found` для ошибки 404.| |message|string, string[]|Опционально. В большинстве случаев в ответе будет содержаться человекочитаемое подробное описание ошибки или ошибок, которые помогут понять, что нужно исправить.| |response_id|string|Опционально. В большинстве случае в ответе будет содержаться ID ответа в формате UUIDv4, который однозначно указывает на ваш запрос внутри нашей системы. Если вам потребуется задать вопрос нашей поддержке, приложите к вопросу этот ID — так мы сможем найти ответ на него намного быстрее.|  Пример: ```     HTTP/2.0 403 Forbidden     {       \"status_code\": 403,       \"error_code\":  \"forbidden\",       \"message\":     \"You do not have access for the attempted action\",       \"response_id\": \"94608d15-8672-4eed-8ab6-28bd6fa3cdf7\"     } ```  ## Статусы ресурсов Важно учесть, что при создании большинства ресурсов внутри платформы вам будет сразу возвращен ответ от сервера со статусом `200 OK` или `201 Created` и ID созданного ресурса в теле ответа, но при этом этот ресурс может быть ещё в *состоянии запуска*.  Для того чтобы понять, в каком состоянии сейчас находится ваш ресурс, мы добавили поле `status` в ответ на получение информации о ресурсе.  Список статусов будет отличаться в зависимости от типа ресурса. Увидеть поддерживаемый список статусов вы сможете в описании каждого конкретного ресурса.     ## Ограничение скорости запросов (Rate Limiting) Чтобы обеспечить стабильность для всех пользователей, Timeweb Cloud защищает API от всплесков входящего трафика, анализируя количество запросов c каждого аккаунта к каждой конечной точке.  Если ваше приложение отправляет более 20 запросов в секунду на одну конечную точку, то для этого запроса API может вернуть код состояния HTTP `429 Too Many Requests`.   ## Аутентификация Доступ к API осуществляется с помощью JWT-токена. Токенами можно управлять внутри панели управления Timeweb Cloud в разделе *API и Terraform*.  Токен необходимо передавать в заголовке каждого запроса в формате: ```   Authorization: Bearer $TIMEWEB_CLOUD_TOKEN ```  ## Формат примеров API Примеры в этой документации описаны с помощью `curl`, HTTP-клиента командной строки. На компьютерах `Linux` и `macOS` обычно по умолчанию установлен `curl`, и он доступен для загрузки на всех популярных платформах, включая `Windows`.  Каждый пример разделен на несколько строк символом `\\`, который совместим с `bash`. Типичный пример выглядит так: ```   curl -X PATCH      -H \"Content-Type: application/json\"      -H \"Authorization: Bearer $TIMEWEB_CLOUD_TOKEN\"      -d '{\"name\":\"Cute Corvus\",\"comment\":\"Development Server\"}'      \"https://api.timeweb.cloud/api/v1/dedicated/1051\" ``` - Параметр `-X` задает метод запроса. Для согласованности метод будет указан во всех примерах, даже если он явно не требуется для методов `GET`. - Строки `-H` задают требуемые HTTP-заголовки. - Примеры, для которых требуется объект JSON в теле запроса, передают требуемые данные через параметр `-d`.  Чтобы использовать приведенные примеры, не подставляя каждый раз в них свой токен, вы можете добавить токен один раз в переменные окружения в вашей консоли. Например, на `Linux` это можно сделать с помощью команды:  ``` TIMEWEB_CLOUD_TOKEN=\"token\" ```  После этого токен будет автоматически подставляться в ваши запросы.  Обратите внимание, что все значения в этой документации являются примерами. Не полагайтесь на IDы операционных систем, тарифов и т.д., используемые в примерах. Используйте соответствующую конечную точку для получения значений перед созданием ресурсов.   ## Версионирование API построено согласно принципам [семантического версионирования](https://semver.org/lang/ru). Это значит, что мы гарантируем обратную совместимость всех изменений в пределах одной мажорной версии.  Мажорная версия каждой конечной точки обозначается в пути запроса, например, запрос `/api/v1/servers` указывает, что этот метод имеет версию 1.
 *
 * The version of the OpenAPI document: 1.0.0
 * Contact: info@timeweb.cloud
 *
 * NOTE: This class is auto generated by OpenAPI Generator (https://openapi-generator.tech).
 * https://openapi-generator.tech
 * Do not edit the class manually.
 *
 */


import ApiClient from "../ApiClient";
import ComponentsSchemasBaseError from '../model/ComponentsSchemasBaseError';
import GcScansListResponse from '../model/GcScansListResponse';
import GetAccountDeductions403Response from '../model/GetAccountDeductions403Response';
import GetFinances400Response from '../model/GetFinances400Response';
import GetFinances401Response from '../model/GetFinances401Response';
import GetFinances429Response from '../model/GetFinances429Response';
import GetFinances500Response from '../model/GetFinances500Response';
import GetImage404Response from '../model/GetImage404Response';
import RegistriesResponse from '../model/RegistriesResponse';
import RegistryEdit from '../model/RegistryEdit';
import RegistryIn from '../model/RegistryIn';
import RegistryResponse from '../model/RegistryResponse';
import RepositoriesResponse from '../model/RepositoriesResponse';
import RepositoriesTagsResponse from '../model/RepositoriesTagsResponse';
import RetentionRulesListResponse from '../model/RetentionRulesListResponse';
import RetentionRulesResponse from '../model/RetentionRulesResponse';
import SchemasPresetsResponse from '../model/SchemasPresetsResponse';
import StartGcScanResponse from '../model/StartGcScanResponse';
import UpdateRetentionRulesIn from '../model/UpdateRetentionRulesIn';

/**
* ContainerRegistry service.
* @module api/ContainerRegistryApi
* @version 1.0.0
*/
export default class ContainerRegistryApi {

    /**
    * Constructs a new ContainerRegistryApi. 
    * @alias module:api/ContainerRegistryApi
    * @class
    * @param {module:ApiClient} [apiClient] Optional API client implementation to use,
    * default to {@link module:ApiClient#instance} if unspecified.
    */
    constructor(apiClient) {
        this.apiClient = apiClient || ApiClient.instance;
    }


    /**
     * Callback function to receive the result of the createRegistry operation.
     * @callback module:api/ContainerRegistryApi~createRegistryCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RegistryResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Создание реестра
     * Чтобы создать реестр, отправьте POST-запрос на `/api/v1/container-registry`.
     * @param {module:model/RegistryIn} registryIn 
     * @param {module:api/ContainerRegistryApi~createRegistryCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RegistryResponse}
     */
    createRegistry(registryIn, callback) {
      let postBody = registryIn;
      // verify the required parameter 'registryIn' is set
      if (registryIn === undefined || registryIn === null) {
        throw new Error("Missing the required parameter 'registryIn' when calling createRegistry");
      }

      let pathParams = {
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = ['application/json'];
      let accepts = ['application/json'];
      let returnType = RegistryResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry', 'POST',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the deleteRegistry operation.
     * @callback module:api/ContainerRegistryApi~deleteRegistryCallback
     * @param {String} error Error message, if any.
     * @param data This operation does not return a value.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Удаление реестра
     * Чтобы удалить реестр, отправьте DELETE-запрос в `/api/v1/container-registry/{registry_id}`
     * @param {Number} registryId ID реестра
     * @param {module:api/ContainerRegistryApi~deleteRegistryCallback} callback The callback function, accepting three arguments: error, data, response
     */
    deleteRegistry(registryId, callback) {
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling deleteRegistry");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = null;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}', 'DELETE',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistries operation.
     * @callback module:api/ContainerRegistryApi~getRegistriesCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RegistriesResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение списка реестров контейнеров
     * Чтобы получить список реестров, отправьте GET-запрос на `/api/v1/container-registry`.
     * @param {module:api/ContainerRegistryApi~getRegistriesCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RegistriesResponse}
     */
    getRegistries(callback) {
      let postBody = null;

      let pathParams = {
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = RegistriesResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistry operation.
     * @callback module:api/ContainerRegistryApi~getRegistryCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RegistryResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение информации о реестре
     * Чтобы получить информацию о реестре, отправьте GET-запрос в `/api/v1/container-registry/{registry_id}`
     * @param {Number} registryId ID реестра
     * @param {module:api/ContainerRegistryApi~getRegistryCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RegistryResponse}
     */
    getRegistry(registryId, callback) {
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling getRegistry");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = RegistryResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistryGcScanReport operation.
     * @callback module:api/ContainerRegistryApi~getRegistryGcScanReportCallback
     * @param {String} error Error message, if any.
     * @param {File} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Скачивание текстового отчёта сканирования реестра
     * Чтобы скачать `.txt`-отчёт по выбранному сканированию с перечнем тегов к удалению, отправьте GET-запрос на `/api/v1/container-registry/{registry_id}/gc-scans/{scan_id}/report`.
     * @param {Number} registryId ID реестра контейнеров
     * @param {Number} scanId ID сканирования
     * @param {Object} opts Optional parameters
     * @param {module:model/String} [lang = 'RU')] Язык отчёта
     * @param {String} [tz = 'Europe/Moscow')] IANA-таймзона для форматирования даты в отчёте
     * @param {module:api/ContainerRegistryApi~getRegistryGcScanReportCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link File}
     */
    getRegistryGcScanReport(registryId, scanId, opts, callback) {
      opts = opts || {};
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling getRegistryGcScanReport");
      }
      // verify the required parameter 'scanId' is set
      if (scanId === undefined || scanId === null) {
        throw new Error("Missing the required parameter 'scanId' when calling getRegistryGcScanReport");
      }

      let pathParams = {
        'registry_id': registryId,
        'scan_id': scanId
      };
      let queryParams = {
        'lang': opts['lang'],
        'tz': opts['tz']
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['text/plain', 'application/json'];
      let returnType = File;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/gc-scans/{scan_id}/report', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistryGcScans operation.
     * @callback module:api/ContainerRegistryApi~getRegistryGcScansCallback
     * @param {String} error Error message, if any.
     * @param {module:model/GcScansListResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение истории сканирований реестра
     * Чтобы получить пагинированный список завершённых ручных сканирований реестра контейнеров и флаг текущего выполнения `is_running`, отправьте GET-запрос на `/api/v1/container-registry/{registry_id}/gc-scans`.
     * @param {Number} registryId ID реестра контейнеров
     * @param {Object} opts Optional parameters
     * @param {Number} [limit = 10)] Размер страницы
     * @param {Number} [offset = 0)] Смещение страницы
     * @param {module:api/ContainerRegistryApi~getRegistryGcScansCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/GcScansListResponse}
     */
    getRegistryGcScans(registryId, opts, callback) {
      opts = opts || {};
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling getRegistryGcScans");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
        'limit': opts['limit'],
        'offset': opts['offset']
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = GcScansListResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/gc-scans', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistryPresets operation.
     * @callback module:api/ContainerRegistryApi~getRegistryPresetsCallback
     * @param {String} error Error message, if any.
     * @param {module:model/SchemasPresetsResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение списка тарифов
     * Чтобы получить список тарифов, отправьте GET-запрос в `/api/v1/container-registry/presets`.
     * @param {module:api/ContainerRegistryApi~getRegistryPresetsCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/SchemasPresetsResponse}
     */
    getRegistryPresets(callback) {
      let postBody = null;

      let pathParams = {
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = SchemasPresetsResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/presets', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistryRepositories operation.
     * @callback module:api/ContainerRegistryApi~getRegistryRepositoriesCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RepositoriesResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение списка репозиториев
     * Чтобы получить список репозиториев, отправьте GET-запрос в `/api/v1/container-registry/{registry_id}/repositories`.
     * @param {Number} registryId ID реестра
     * @param {module:api/ContainerRegistryApi~getRegistryRepositoriesCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RepositoriesResponse}
     */
    getRegistryRepositories(registryId, callback) {
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling getRegistryRepositories");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = RepositoriesResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/repositories', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistryRepositoriesTags operation.
     * @callback module:api/ContainerRegistryApi~getRegistryRepositoriesTagsCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RepositoriesTagsResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение списка репозиториев и их тегов
     * Чтобы получить облегчённый список репозиториев и имён их тегов без метаданных манифестов, отправьте GET-запрос на `/api/v1/container-registry/{registry_id}/repositories/tags`.
     * @param {Number} registryId ID реестра контейнеров
     * @param {module:api/ContainerRegistryApi~getRegistryRepositoriesTagsCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RepositoriesTagsResponse}
     */
    getRegistryRepositoriesTags(registryId, callback) {
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling getRegistryRepositoriesTags");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = RepositoriesTagsResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/repositories/tags', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the getRegistryRetentionRules operation.
     * @callback module:api/ContainerRegistryApi~getRegistryRetentionRulesCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RetentionRulesListResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Получение правил политики удаления образов
     * Чтобы получить список правил политики удаления (GC) реестра контейнеров, отправьте GET-запрос на `/api/v1/container-registry/{registry_id}/retention-rules`.
     * @param {Number} registryId ID реестра контейнеров
     * @param {module:api/ContainerRegistryApi~getRegistryRetentionRulesCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RetentionRulesListResponse}
     */
    getRegistryRetentionRules(registryId, callback) {
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling getRegistryRetentionRules");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = RetentionRulesListResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/retention-rules', 'GET',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the startRegistryGcScan operation.
     * @callback module:api/ContainerRegistryApi~startRegistryGcScanCallback
     * @param {String} error Error message, if any.
     * @param {module:model/StartGcScanResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Запуск ручного сканирования реестра
     * Чтобы асинхронно запустить пробное (`dry-run`) сканирование реестра без удаления образов, отправьте POST-запрос на `/api/v1/container-registry/{registry_id}/gc-scans`. Статус завершения можно отслеживать через GET-запрос на `/api/v1/container-registry/{registry_id}/gc-scans` по полю `is_running`.
     * @param {Number} registryId ID реестра контейнеров
     * @param {module:api/ContainerRegistryApi~startRegistryGcScanCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/StartGcScanResponse}
     */
    startRegistryGcScan(registryId, callback) {
      let postBody = null;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling startRegistryGcScan");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = [];
      let accepts = ['application/json'];
      let returnType = StartGcScanResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/gc-scans', 'POST',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the updateRegistry operation.
     * @callback module:api/ContainerRegistryApi~updateRegistryCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RegistryResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Обновление информации о реестре
     * Чтобы обновить информацию о реестре, отправьте PATCH-запрос в `/api/v1/container-registry/{registry_id}`
     * @param {Number} registryId ID реестра
     * @param {module:model/RegistryEdit} registryEdit 
     * @param {module:api/ContainerRegistryApi~updateRegistryCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RegistryResponse}
     */
    updateRegistry(registryId, registryEdit, callback) {
      let postBody = registryEdit;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling updateRegistry");
      }
      // verify the required parameter 'registryEdit' is set
      if (registryEdit === undefined || registryEdit === null) {
        throw new Error("Missing the required parameter 'registryEdit' when calling updateRegistry");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = ['application/json'];
      let accepts = ['application/json'];
      let returnType = RegistryResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}', 'PATCH',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }

    /**
     * Callback function to receive the result of the updateRegistryRetentionRules operation.
     * @callback module:api/ContainerRegistryApi~updateRegistryRetentionRulesCallback
     * @param {String} error Error message, if any.
     * @param {module:model/RetentionRulesResponse} data The data returned by the service call.
     * @param {String} response The complete HTTP response.
     */

    /**
     * Сохранение правил политики удаления образов
     * Чтобы полностью обновить правила политики удаления (GC) реестра контейнеров, отправьте PUT-запрос на `/api/v1/container-registry/{registry_id}/retention-rules`. Передача пустого массива `rules: []` удаляет все правила.
     * @param {Number} registryId ID реестра контейнеров
     * @param {module:model/UpdateRetentionRulesIn} updateRetentionRulesIn 
     * @param {module:api/ContainerRegistryApi~updateRegistryRetentionRulesCallback} callback The callback function, accepting three arguments: error, data, response
     * data is of type: {@link module:model/RetentionRulesResponse}
     */
    updateRegistryRetentionRules(registryId, updateRetentionRulesIn, callback) {
      let postBody = updateRetentionRulesIn;
      // verify the required parameter 'registryId' is set
      if (registryId === undefined || registryId === null) {
        throw new Error("Missing the required parameter 'registryId' when calling updateRegistryRetentionRules");
      }
      // verify the required parameter 'updateRetentionRulesIn' is set
      if (updateRetentionRulesIn === undefined || updateRetentionRulesIn === null) {
        throw new Error("Missing the required parameter 'updateRetentionRulesIn' when calling updateRegistryRetentionRules");
      }

      let pathParams = {
        'registry_id': registryId
      };
      let queryParams = {
      };
      let headerParams = {
      };
      let formParams = {
      };

      let authNames = ['Bearer'];
      let contentTypes = ['application/json'];
      let accepts = ['application/json'];
      let returnType = RetentionRulesResponse;
      return this.apiClient.callApi(
        '/api/v1/container-registry/{registry_id}/retention-rules', 'PUT',
        pathParams, queryParams, headerParams, formParams, postBody,
        authNames, contentTypes, accepts, returnType, null, callback
      );
    }


}
