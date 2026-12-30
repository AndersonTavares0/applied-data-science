# Project 07 — AWS Pipeline Artifacts Terraform Module

This Terraform module defines the minimal AWS infrastructure required to store
reproducible pipeline artifacts and structured execution logs for **Project 07 —
Pipeline Reliability & Reproducibility**:

- **S3 artifact bucket** (`aws_s3_bucket.artifacts`) with versioning enabled,
  `AES256` server-side encryption, and all four public access blocks enabled.
- **CloudWatch log group** (`aws_cloudwatch_log_group.pipeline`) with validated
  retention (`log_retention_days`, default `30`).
- **GitHub Actions OIDC IAM role & inline policy** (`aws_iam_role.pipeline_runner`,
  `aws_iam_role_policy.pipeline_artifacts`) scoped to `var.github_repo`, with
  least-privilege permissions limited to `s3:ListBucket`, `s3:GetObject`,
  `s3:PutObject` on the artifact bucket and `logs:CreateLogStream`,
  `logs:PutLogEvents` on the pipeline log group.

## Validation (Offline / Zero Credentials)

No remote backend is configured, and unit tests use Terraform 1.7+ native
`mock_provider "aws" {}`, so validation runs locally and in CI without AWS
credentials:

```bash
cd projects/07-pipeline-reliability/infra/terraform
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
terraform test
```

## Limitations (ADR 0016)

Per [ADR 0016](../../../../docs/decisions/0016-pipeline-reliability-study.md),
these checks are **engineering acceptance evidence only**, not study outcomes
and not a live cloud deployment:

- `mock_provider "aws" {}` validates HCL syntax, variable constraints, resource
  graph wiring, and rendered IAM policy structure offline.
- It does **not** prove that the live AWS API accepts the configuration, nor
  does it verify real IAM policy limits, OIDC federation trust against a live
  AWS account, or actual cloud cost behaviour.
