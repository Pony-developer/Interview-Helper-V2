Файли Terraform (`*.tf`) пишуть мовою **HCL** й описують, що має існувати.

```hcl
terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"            # 5.x, але не 6
    }
  }
}

provider "aws" {
  region = var.region
}

variable "region" {
  type    = string
  default = "eu-central-1"
}

resource "aws_s3_bucket" "uploads" {
  bucket = "acme-shop-uploads"
  tags   = { Project = "shop" }
}

output "bucket_arn" {
  value = aws_s3_bucket.uploads.arn
}
```

## Блоки

| Блок | Для чого |
| --- | --- |
| `provider` | з якою хмарою чи сервісом працювати |
| `resource` | що створити: `resource "тип" "ім'я"` |
| `data` | прочитати те, що вже існує |
| `variable` / `output` | вхід / результат |
| `locals` | обчислені значення |
| `module` | група ресурсів для повторного використання |

Один ресурс посилається на інший: `aws_s3_bucket.uploads.arn`. З таких посилань Terraform будує **граф залежностей** і створює все в правильному порядку.

## Робочий процес

```bash
terraform init       # завантажити провайдери
terraform fmt        # відформатувати
terraform validate   # перевірити синтаксис
terraform plan       # що зміниться?
terraform apply      # виконати
terraform destroy    # видалити все
```

**Читайте план**, особливо ці знаки:

```text
 + create      ~ update in place      - destroy
 -/+ знищити і створити знову         ← небезпечно для бази!
```

Зміна імені чи розміру може тихо означати «видалити й створити заново». Захищайте цінне:

```hcl
lifecycle {
  prevent_destroy = true
}
```

## Кілька схожих ресурсів

```hcl
resource "aws_iam_user" "dev" {
  for_each = toset(["olena", "ivan"])
  name     = each.key
}
```

Краще `for_each`, ніж `count`: із `count` ресурси нумеруються, і видалення першого зі списку зсуває та перестворює решту.

## Змінні та секрети

Значення беруться з `terraform.tfvars`, `-var` або змінних середовища `TF_VAR_name`. Секрети позначайте `sensitive = true`: їх не покажуть у виводі, **але у файл стану вони все одно потраплять відкритим текстом**.
