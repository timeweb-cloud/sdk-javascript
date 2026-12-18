# TimewebCloudApi.DeductionTopUp

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**createdAt** | **String** | Дата и время пополнения по московскому времени в формате &#x60;YYYY-MM-DD HH:mm:ss.SSS&#x60;. | 
**amount** | **String** | Сумма пополнения. | 
**paymentMethod** | **String** | Способ пополнения баланса. | 
**invoiceId** | **String** | Идентификатор счёта или &#x60;null&#x60;, если счёта нет. | 



## Enum: PaymentMethodEnum


* `payment` (value: `"payment"`)

* `card` (value: `"card"`)

* `fast_payment` (value: `"fast_payment"`)

* `bank_app` (value: `"bank_app"`)

* `e_wallet` (value: `"e_wallet"`)

* `google_pay` (value: `"google_pay"`)

* `apple_pay` (value: `"apple_pay"`)

* `bank_transfer` (value: `"bank_transfer"`)

* `bank_receipt` (value: `"bank_receipt"`)

* `cash` (value: `"cash"`)

* `bonus` (value: `"bonus"`)

* `partner` (value: `"partner"`)

* `internal` (value: `"internal"`)

* `deferred` (value: `"deferred"`)

* `other` (value: `"other"`)




