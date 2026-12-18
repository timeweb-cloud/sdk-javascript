# TimewebCloudApi.PaymentsApi

All URIs are relative to *https://api.timeweb.cloud*

Method | HTTP request | Description
------------- | ------------- | -------------
[**getAccountDeductions**](PaymentsApi.md#getAccountDeductions) | **GET** /api/v1/account/charges | Получение истории списаний
[**getFinances**](PaymentsApi.md#getFinances) | **GET** /api/v1/account/finances | Получение платежной информации
[**getServicePrices**](PaymentsApi.md#getServicePrices) | **GET** /api/v1/account/services/cost | Получение стоимости сервисов



## getAccountDeductions

> GetAccountDeductions200Response getAccountDeductions(dateFrom, dateTo, opts)

Получение истории списаний

Возвращает списания и пополнения баланса аккаунта по дням. Для запроса нужен доступ к разделу «Финансы».  **История доступна с 1 мая 2026 года.** Если &#x60;date_from&#x60; раньше этой даты, API вернёт данные с 1 мая. Если &#x60;date_to&#x60; тоже раньше этой даты, массив &#x60;deductions&#x60; будет пустым.  Обе даты входят в период. Границы дня определяются по московскому времени (UTC+3). Чтобы получить данные за один день, укажите одинаковые даты. Если &#x60;date_to&#x60; в будущем, период заканчивается текущим днём.  API возвращает только дни со списаниями или пополнениями. Пагинации нет. При ошибке &#x60;too_many_charges&#x60; сократите период запроса.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.PaymentsApi();
let dateFrom = Fri May 01 00:00:00 UTC 2026; // Date | Начало периода в формате `YYYY-MM-DD`.
let dateTo = Sun May 31 00:00:00 UTC 2026; // Date | Конец периода в формате `YYYY-MM-DD`. Дата должна быть не раньше `date_from`.
let opts = {
  'grouping': resource // String | Группировка списаний внутри дня. `service_type` объединяет списания по типу услуги, проекту и типу списания. `resource` дополнительно разделяет их по ресурсам. Если ресурс за день сменил проект, списания по каждому проекту возвращаются отдельно.
};
apiInstance.getAccountDeductions(dateFrom, dateTo, opts, (error, data, response) => {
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
 **dateFrom** | **Date**| Начало периода в формате &#x60;YYYY-MM-DD&#x60;. | 
 **dateTo** | **Date**| Конец периода в формате &#x60;YYYY-MM-DD&#x60;. Дата должна быть не раньше &#x60;date_from&#x60;. | 
 **grouping** | **String**| Группировка списаний внутри дня. &#x60;service_type&#x60; объединяет списания по типу услуги, проекту и типу списания. &#x60;resource&#x60; дополнительно разделяет их по ресурсам. Если ресурс за день сменил проект, списания по каждому проекту возвращаются отдельно. | [optional] [default to &#39;service_type&#39;]

### Return type

[**GetAccountDeductions200Response**](GetAccountDeductions200Response.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getFinances

> GetFinances200Response getFinances()

Получение платежной информации

Чтобы получить платежную информацию, отправьте GET-запрос на &#x60;/api/v1/account/finances&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.PaymentsApi();
apiInstance.getFinances((error, data, response) => {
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

[**GetFinances200Response**](GetFinances200Response.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json


## getServicePrices

> GetServicePrices200Response getServicePrices()

Получение стоимости сервисов

Чтобы получить информацию о стоимости всех активных сервисов аккаунта, отправьте GET-запрос на &#x60;/api/v1/account/services/cost&#x60;.

### Example

```javascript
import TimewebCloudApi from 'timeweb_cloud_api';
let defaultClient = TimewebCloudApi.ApiClient.instance;
// Configure Bearer (JWT) access token for authorization: Bearer
let Bearer = defaultClient.authentications['Bearer'];
Bearer.accessToken = "YOUR ACCESS TOKEN"

let apiInstance = new TimewebCloudApi.PaymentsApi();
apiInstance.getServicePrices((error, data, response) => {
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

[**GetServicePrices200Response**](GetServicePrices200Response.md)

### Authorization

[Bearer](../README.md#Bearer)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json

