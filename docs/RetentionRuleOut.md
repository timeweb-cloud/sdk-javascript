# TimewebCloudApi.RetentionRuleOut

## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **Number** | ID правила | 
**registryId** | **Number** | ID реестра контейнеров | 
**name** | **String** | Название правила | 
**allRepositories** | **Boolean** | Применять ко всем репозиториям | 
**repositories** | **[String]** | Список имён репозиториев | 
**keepLast** | **Number** | Количество последних сохраняемых образов | 
**keepWithin** | [**RetentionRulePeriod**](RetentionRulePeriod.md) |  | 
**protectTags** | **[String]** | Список тегов, защищённых от удаления | 
**createdAt** | **Date** | Дата и время создания правила в формате ISO8601 | 
**updatedAt** | **Date** | Дата и время обновления правила в формате ISO8601 | 


