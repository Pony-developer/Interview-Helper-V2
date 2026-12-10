Terraform files (`*.tf`) are written in **HCL** and describe what must exist.

```hcl
terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"            # 5.x, but not 6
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

## Building blocks

| Block | Purpose |
| --- | --- |
| `provider` | which cloud or service to talk to |
| `resource` | something to create: `resource "type" "name"` |
| `data` | read something that already exists |
| `variable` / `output` | input / result |
| `locals` | computed values |
| `module` | a reusable group of resources |

One resource refers to another: `aws_s3_bucket.uploads.arn`. From such references Terraform builds a **dependency graph** and creates things in the right order.

## The workflow

```bash
terraform init       # download providers
terraform fmt        # format
terraform validate   # check the syntax
terraform plan       # what will change?
terraform apply      # do it
terraform destroy    # remove everything
```

**Read the plan**, especially these signs:

```text
 + create      ~ update in place      - destroy
 -/+ destroy and then create again    ← dangerous for a database!
```

A changed name or size can quietly mean "delete and recreate". Protect what's precious:

```hcl
lifecycle {
  prevent_destroy = true
}
```

## Several similar resources

```hcl
resource "aws_iam_user" "dev" {
  for_each = toset(["olena", "ivan"])
  name     = each.key
}
```

Prefer `for_each` to `count`: with `count`, resources are numbered, and removing the first from the list shifts and recreates all the rest.

## Variables and secrets

Values come from `terraform.tfvars`, `-var`, or environment variables `TF_VAR_name`. Mark secrets `sensitive = true`: they won't be shown in the output, **but they still get into the state file as plain text**.
