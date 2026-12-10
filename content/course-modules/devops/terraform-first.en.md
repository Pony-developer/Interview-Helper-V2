Describe storage for backups in AWS:

1. A `terraform` block that requires the provider `hashicorp/aws`, version `~> 5.0`.
2. The variable **`environment`**: type `string`, without a default, so it must be given.
3. The bucket `aws_s3_bucket` **`backups`** named `acme-backups-<environment>`: insert the variable into the string.
4. The bucket has a tag `Environment` with the same variable.
5. Terraform must **never destroy** it (`prevent_destroy`).
6. The resource `aws_s3_bucket_versioning` **`backups`** turns versioning on (`status = "Enabled"`); it refers to the bucket **by reference** (`aws_s3_bucket.backups.id`), not by text.
7. The output **`bucket_arn`** returns the bucket's ARN.
