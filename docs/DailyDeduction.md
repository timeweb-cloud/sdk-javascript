# TimewebCloudApi.DailyDeduction

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**date** | **Date** | Дата операций по московскому времени. | 
**amount** | **String** | Общая сумма списаний за день. Пополнения в неё не входят. | 
**services** | [**[DeductionService]**](DeductionService.md) | Списания за день по убыванию суммы. Если за день были только пополнения, массив пуст. | 
**topUps** | [**[DeductionTopUp]**](DeductionTopUp.md) | Пополнения баланса за день, начиная с последнего. | 


