Terraform remembers what it created in a **state file**, `terraform.tfstate`. It links the names in your code to real resources in the cloud: `aws_s3_bucket.uploads` ↔ `acme-shop-uploads`.

```text
 code (.tf)  ──┐
 state        ─┼─► plan: what to create, change, delete
 real cloud  ──┘
```

## Why not in Git

1. It contains **secrets in plain text**.
2. Two people running `apply` at once will break it.
3. A conflict in it can't be resolved by hand.

That's why a team uses a **remote backend**: storage with **locking**, so only one person changes at a time.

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

Azure has `azurerm`, Google has `gcs`, and HCP Terraform is a ready-made service. Turn on versioning of the bucket: it's the backup of your state.

## Separate environments

Never keep dev and prod in one state: a mistake in dev must not be able to touch prod. The clearest way is folders:

```text
modules/
  network/   database/   service/
envs/
  dev/   main.tf   backend → dev.tfstate
  prod/  main.tf   backend → prod.tfstate
```

## Modules

A module is a folder with `.tf` files that is called with parameters, like a function:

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

For modules from a registry always fix the `version`.

## Handy commands

| Task | Command |
| --- | --- |
| What's in the state | `terraform state list` |
| Adopt an existing resource | an `import { }` block or `terraform import` |
| Renamed a resource in code without recreating it | a `moved { from = … to = … }` block |
| Forget, but don't delete | a `removed { }` block or `terraform state rm` |
| Recreate one | `terraform apply -replace=ADDRESS` |
| Release a stuck lock | `terraform force-unlock ID` |

## Terraform in a pipeline

1. Pull request: `fmt -check`, `validate`, a scanner (tflint, Trivy), `plan`; the plan is posted as a comment.
2. A person reads the plan and approves.
3. After merge: `apply` **of that same saved plan** (`terraform plan -out=tfplan`, then `terraform apply tfplan`).
