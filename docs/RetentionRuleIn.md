# TimewebCloudApi.RetentionRuleIn

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **Number** | ID существующего правила (опускается для нового правила) | [optional] 
**name** | **String** | Название правила | 
**allRepositories** | **Boolean** | Применять правило ко всем репозиториям реестра | 
**repositories** | **[String]** | Список имён репозиториев (пустой, если all_repositories &#x3D; true) | 
**keepLast** | **Number** | Количество последних образов, которые необходимо сохранить | [optional] 
**keepWithin** | [**RetentionRulePeriod**](RetentionRulePeriod.md) |  | [optional] 
**protectTags** | **[String]** | Список тегов, защищённых от удаления | 


