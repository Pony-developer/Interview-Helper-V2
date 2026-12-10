Опишіть сховище для резервних копій в AWS:

1. Блок `terraform`, що вимагає провайдер `hashicorp/aws` версії `~> 5.0`.
2. Змінна **`environment`**: тип `string`, без типового значення, тобто її треба задати.
3. Бакет `aws_s3_bucket` **`backups`** з назвою `acme-backups-<environment>`: вставте змінну в рядок.
4. Бакет має тег `Environment` із тією самою змінною.
5. Terraform **ніколи не має його знищувати** (`prevent_destroy`).
6. Ресурс `aws_s3_bucket_versioning` **`backups`** вмикає версійність (`status = "Enabled"`); на бакет він вказує **посиланням** (`aws_s3_bucket.backups.id`), а не текстом.
7. Output **`bucket_arn`** повертає ARN бакета.
