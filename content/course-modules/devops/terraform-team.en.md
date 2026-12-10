One person's Terraform must become a team's:

1. **Remote state**: a backend `s3` with the bucket `acme-tfstate`, the key `shop/prod.tfstate`, encryption (`encrypt`) and locking (`use_lockfile`).
2. The variable **`environment`** accepts only `dev` or `prod`: a `validation` block with a `condition` (the function `contains`) and an `error_message`.
3. The variable **`services`**: a map of objects, `map(object({ port = number }))`.
4. For every service a security group is created: the resource `aws_security_group` **`service`** with `for_each = var.services`; its name contains `each.key`.
5. The database comes from the module **`database`**: `source = "../../modules/database"`; it receives `environment`.
6. The output **`db_host`** takes the module's value `endpoint`, and the output **`db_password`** takes `password` and is marked `sensitive`.
