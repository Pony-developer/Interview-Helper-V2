Створене Terraform пам'ятає у **файлі стану** `terraform.tfstate`. Він пов'язує імена з коду зі справжніми ресурсами в хмарі: `aws_s3_bucket.uploads` ↔ `acme-shop-uploads`.

```text
 код (.tf)      ──┐
 стан            ─┼─► план: що створити, змінити, видалити
 справжня хмара ──┘
```

## Чому не в Git

1. Він містить **секрети відкритим текстом**.
2. Двоє, хто одночасно запустив `apply`, його зламають.
3. Конфлікт у ньому руками не розв'язати.

Тому команда використовує **віддалений backend**: сховище з **блокуванням**, щоб змінював лише один.

```hcl
terraform {
  backend "s3" {
    bucket       = "acme-tfstate"
    key          = "shop/prod.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

В Azure це `azurerm`, у Google — `gcs`, а HCP Terraform — готовий сервіс. Увімкніть версійність бакета: це резервна копія вашого стану.

## Окремі середовища

Ніколи не тримайте dev і prod в одному стані: помилка в dev не повинна зачепити prod. Найзрозуміліше — теки:

```text
modules/
  network/   database/   service/
envs/
  dev/   main.tf   backend → dev.tfstate
  prod/  main.tf   backend → prod.tfstate
```

## Модулі

Модуль — це тека з файлами `.tf`, яку викликають із параметрами, як функцію:

```hcl
module "database" {
  source         = "../../modules/database"
  name           = "shop-prod"
  instance_class = "db.m6g.large"
  multi_az       = true
}

output "db_host" {
  value = module.database.endpoint
}
```

Для модулів із реєстру завжди фіксуйте `version`.

## Корисні команди

| Завдання | Команда |
| --- | --- |
| Що є в стані | `terraform state list` |
| Взяти під керування наявний ресурс | блок `import { }` або `terraform import` |
| Перейменувати ресурс у коді без перестворення | блок `moved { from = … to = … }` |
| Забути, але не видаляти | блок `removed { }` або `terraform state rm` |
| Перестворити один | `terraform apply -replace=ADDRESS` |
| Зняти завислий замок | `terraform force-unlock ID` |

## Terraform у конвеєрі

1. Pull request: `fmt -check`, `validate`, сканер (tflint, Trivy), `plan`; план публікують коментарем.
2. Людина читає план і схвалює.
3. Після злиття: `apply` **того самого збереженого плану** (`terraform plan -out=tfplan`, потім `terraform apply tfplan`).
