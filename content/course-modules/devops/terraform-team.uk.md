Terraform однієї людини має стати командним:

1. **Віддалений стан**: backend `s3` із бакетом `acme-tfstate`, ключем `shop/prod.tfstate`, шифруванням (`encrypt`) і блокуванням (`use_lockfile`).
2. Змінна **`environment`** приймає лише `dev` або `prod`: блок `validation` із `condition` (функція `contains`) та `error_message`.
3. Змінна **`services`**: мапа об'єктів, `map(object({ port = number }))`.
4. Для кожного сервісу створюється група безпеки: ресурс `aws_security_group` **`service`** із `for_each = var.services`; у назві є `each.key`.
5. База приходить із модуля **`database`**: `source = "../../modules/database"`; він отримує `environment`.
6. Output **`db_host`** бере з модуля значення `endpoint`, а output **`db_password`** — `password` і позначений як `sensitive`.
