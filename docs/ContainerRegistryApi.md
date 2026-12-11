# TimewebCloudApi.ContainerRegistryApi

All URIs are relative to *https://api.timeweb.cloud*

Method | HTTP request | Description
------------- | ------------- | -------------
[**createRegistry**](ContainerRegistryApi.md#createRegistry) | **POST** /api/v1/container-registry | Создание реестра
[**deleteRegistry**](ContainerRegistryApi.md#deleteRegistry) | **DELETE** /api/v1/container-registry/{registry_id} | Удаление реестра
[**getRegistries**](ContainerRegistryApi.md#getRegistries) | **GET** /api/v1/container-registry | Получение списка реестров контейнеров
[**getRegistry**](ContainerRegistryApi.md#getRegistry) | **GET** /api/v1/container-registry/{registry_id} | Получение информации о реестре
[**getRegistryGcScanReport**](ContainerRegistryApi.md#getRegistryGcScanReport) | **GET** /api/v1/container-registry/{registry_id}/gc-scans/{scan_id}/report | Скачивание текстового отчёта сканирования реестра
[**getRegistryGcScans**](ContainerRegistryApi.md#getRegistryGcScans) | **GET** /api/v1/container-registry/{registry_id}/gc-scans | Получение истории сканирований реестра
[**getRegistryPresets**](ContainerRegistryApi.md#getRegistryPresets) | **GET** /api/v1/container-registry/presets | Получение списка тарифов
[**getRegistryRepositories**](ContainerRegistryApi.md#getRegistryRepositories) | **GET** /api/v1/container-registry/{registry_id}/repositories | Получение списка репозиториев
[**getRegistryRepositoriesTags**](ContainerRegistryApi.md#getRegistryRepositoriesTags) | **GET** /api/v1/container-registry/{registry_id}/repositories/tags | Получение списка репозиториев и их тегов
[**getRegistryRetentionRules**](ContainerRegistryApi.md#getRegistryRetentionRules) | **GET** /api/v1/container-registry/{registry_id}/retention-rules | Получение правил политики удаления образов
[**startRegistryGcScan**](ContainerRegistryApi.md#startRegistryGcScan) | **POST** /api/v1/container-registry/{registry_id}/gc-scans | Запуск ручного сканирования реестра
[**updateRegistry**](ContainerRegistryApi.md#updateRegistry) | **PATCH** /api/v1/container-registry/{registry_id} | Обновление информации о реестре
[**updateRegistryRetentionRules**](ContainerRegistryApi.md#updateRegistryRetentionRules) | **PUT** /api/v1/container-registry/{registry_id}/retention-rules | Сохранение правил политики удаления образов



## createRegistry

> RegistryResponse createRegistry(registryIn)

Создание реестра

Чтобы создать реестр, отправьте POST-запрос на &#x60;/api/v1/container-registry&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryIn = new TimewebCloudApi.RegistryIn(); // RegistryIn | 
apiInstance.createRegistry(registryIn, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryIn** | [**RegistryIn**](RegistryIn.md)|  | 

### Return type

[**RegistryResponse**](RegistryResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json


## deleteRegistry

> deleteRegistry(registryId)

Удаление реестра

Чтобы удалить реестр, отправьте DELETE-запрос в &#x60;/api/v1/container-registry/{registry_id}&#x60;

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 56; // Number | ID реестра
apiInstance.deleteRegistry(registryId, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully.');
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра | 

### Return type

null (empty response body)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistries

> RegistriesResponse getRegistries()

Получение списка реестров контейнеров

Чтобы получить список реестров, отправьте GET-запрос на &#x60;/api/v1/container-registry&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
apiInstance.getRegistries((error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**RegistriesResponse**](RegistriesResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistry

> RegistryResponse getRegistry(registryId)

Получение информации о реестре

Чтобы получить информацию о реестре, отправьте GET-запрос в &#x60;/api/v1/container-registry/{registry_id}&#x60;

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 56; // Number | ID реестра
apiInstance.getRegistry(registryId, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра | 

### Return type

[**RegistryResponse**](RegistryResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistryGcScanReport

> File getRegistryGcScanReport(registryId, scanId, opts)

Скачивание текстового отчёта сканирования реестра

Чтобы скачать &#x60;.txt&#x60;-отчёт по выбранному сканированию с перечнем тегов к удалению, отправьте GET-запрос на &#x60;/api/v1/container-registry/{registry_id}/gc-scans/{scan_id}/report&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 1; // Number | ID реестра контейнеров
let scanId = 1; // Number | ID сканирования
let opts = {
  'lang': RU, // String | Язык отчёта
  'tz': Europe/Moscow // String | IANA-таймзона для форматирования даты в отчёте
};
apiInstance.getRegistryGcScanReport(registryId, scanId, opts, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра контейнеров | 
 **scanId** | **Number**| ID сканирования | 
 **lang** | **String**| Язык отчёта | [optional] [default to &#39;RU&#39;]
 **tz** | **String**| IANA-таймзона для форматирования даты в отчёте | [optional] [default to &#39;Europe/Moscow&#39;]

### Return type

**File**

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: text/plain, application/json


## getRegistryGcScans

> GcScansListResponse getRegistryGcScans(registryId, opts)

Получение истории сканирований реестра

Чтобы получить пагинированный список завершённых ручных сканирований реестра контейнеров и флаг текущего выполнения &#x60;is_running&#x60;, отправьте GET-запрос на &#x60;/api/v1/container-registry/{registry_id}/gc-scans&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 1; // Number | ID реестра контейнеров
let opts = {
  'limit': 10, // Number | Размер страницы
  'offset': 0 // Number | Смещение страницы
};
apiInstance.getRegistryGcScans(registryId, opts, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра контейнеров | 
 **limit** | **Number**| Размер страницы | [optional] [default to 10]
 **offset** | **Number**| Смещение страницы | [optional] [default to 0]

### Return type

[**GcScansListResponse**](GcScansListResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistryPresets

> SchemasPresetsResponse getRegistryPresets()

Получение списка тарифов

Чтобы получить список тарифов, отправьте GET-запрос в &#x60;/api/v1/container-registry/presets&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
apiInstance.getRegistryPresets((error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**SchemasPresetsResponse**](SchemasPresetsResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistryRepositories

> RepositoriesResponse getRegistryRepositories(registryId)

Получение списка репозиториев

Чтобы получить список репозиториев, отправьте GET-запрос в &#x60;/api/v1/container-registry/{registry_id}/repositories&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 56; // Number | ID реестра
apiInstance.getRegistryRepositories(registryId, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра | 

### Return type

[**RepositoriesResponse**](RepositoriesResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistryRepositoriesTags

> RepositoriesTagsResponse getRegistryRepositoriesTags(registryId)

Получение списка репозиториев и их тегов

Чтобы получить облегчённый список репозиториев и имён их тегов без метаданных манифестов, отправьте GET-запрос на &#x60;/api/v1/container-registry/{registry_id}/repositories/tags&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 1; // Number | ID реестра контейнеров
apiInstance.getRegistryRepositoriesTags(registryId, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра контейнеров | 

### Return type

[**RepositoriesTagsResponse**](RepositoriesTagsResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getRegistryRetentionRules

> RetentionRulesListResponse getRegistryRetentionRules(registryId)

Получение правил политики удаления образов

Чтобы получить список правил политики удаления (GC) реестра контейнеров, отправьте GET-запрос на &#x60;/api/v1/container-registry/{registry_id}/retention-rules&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 1; // Number | ID реестра контейнеров
apiInstance.getRegistryRetentionRules(registryId, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра контейнеров | 

### Return type

[**RetentionRulesListResponse**](RetentionRulesListResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## startRegistryGcScan

> StartGcScanResponse startRegistryGcScan(registryId)

Запуск ручного сканирования реестра

Чтобы асинхронно запустить пробное (&#x60;dry-run&#x60;) сканирование реестра без удаления образов, отправьте POST-запрос на &#x60;/api/v1/container-registry/{registry_id}/gc-scans&#x60;. Статус завершения можно отслеживать через GET-запрос на &#x60;/api/v1/container-registry/{registry_id}/gc-scans&#x60; по полю &#x60;is_running&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 1; // Number | ID реестра контейнеров
apiInstance.startRegistryGcScan(registryId, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра контейнеров | 

### Return type

[**StartGcScanResponse**](StartGcScanResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## updateRegistry

> RegistryResponse updateRegistry(registryId, registryEdit)

Обновление информации о реестре

Чтобы обновить информацию о реестре, отправьте PATCH-запрос в &#x60;/api/v1/container-registry/{registry_id}&#x60;

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 56; // Number | ID реестра
let registryEdit = new TimewebCloudApi.RegistryEdit(); // RegistryEdit | 
apiInstance.updateRegistry(registryId, registryEdit, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра | 
 **registryEdit** | [**RegistryEdit**](RegistryEdit.md)|  | 

### Return type

[**RegistryResponse**](RegistryResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json


## updateRegistryRetentionRules

> RetentionRulesResponse updateRegistryRetentionRules(registryId, updateRetentionRulesIn)

Сохранение правил политики удаления образов

Чтобы полностью обновить правила политики удаления (GC) реестра контейнеров, отправьте PUT-запрос на &#x60;/api/v1/container-registry/{registry_id}/retention-rules&#x60;. Передача пустого массива &#x60;rules: []&#x60; удаляет все правила.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.ContainerRegistryApi();
let registryId = 1; // Number | ID реестра контейнеров
let updateRetentionRulesIn = new TimewebCloudApi.UpdateRetentionRulesIn(); // UpdateRetentionRulesIn | 
apiInstance.updateRegistryRetentionRules(registryId, updateRetentionRulesIn, (error, data, response) => {
  if (error) {
    console.error(error);
  } else {
    console.log('API called successfully. Returned data: ' + data);
  }
});
```

### Parameters


Name | Type | Description  | Notes
------------- | ------------- | ------------- | -------------
 **registryId** | **Number**| ID реестра контейнеров | 
 **updateRetentionRulesIn** | [**UpdateRetentionRulesIn**](UpdateRetentionRulesIn.md)|  | 

### Return type

[**RetentionRulesResponse**](RetentionRulesResponse.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json

