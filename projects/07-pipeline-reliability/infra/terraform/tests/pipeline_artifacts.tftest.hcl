mock_provider "aws" {}

run "plan_security_and_retention_controls" {
  command = plan

  assert {
    condition     = aws_s3_bucket.artifacts.bucket == "applied-data-science-ci-pipeline-artifacts"
    error_message = "Expected default artifact bucket name."
  }

  assert {
    condition     = one(aws_s3_bucket_versioning.artifacts.versioning_configuration).status == "Enabled"
    error_message = "S3 artifact bucket versioning must be Enabled."
  }

  assert {
    condition     = one(one(aws_s3_bucket_server_side_encryption_configuration.artifacts.rule).apply_server_side_encryption_by_default).sse_algorithm == "AES256"
    error_message = "S3 artifact bucket server-side encryption must use AES256."
  }

  assert {
    condition     = aws_s3_bucket_public_access_block.artifacts.block_public_acls == true
    error_message = "block_public_acls must be true."
  }

  assert {
    condition     = aws_s3_bucket_public_access_block.artifacts.block_public_policy == true
    error_message = "block_public_policy must be true."
  }

  assert {
    condition     = aws_s3_bucket_public_access_block.artifacts.ignore_public_acls == true
    error_message = "ignore_public_acls must be true."
  }

  assert {
    condition     = aws_s3_bucket_public_access_block.artifacts.restrict_public_buckets == true
    error_message = "restrict_public_buckets must be true."
  }

  assert {
    condition     = one(aws_s3_bucket_ownership_controls.artifacts.rule).object_ownership == "BucketOwnerEnforced"
    error_message = "S3 artifact bucket ownership controls must enforce BucketOwnerEnforced."
  }

  assert {
    condition     = one(aws_s3_bucket_lifecycle_configuration.artifacts.rule).status == "Enabled"
    error_message = "S3 artifact bucket lifecycle rule must be Enabled."
  }

  assert {
    condition     = one(one(aws_s3_bucket_lifecycle_configuration.artifacts.rule).noncurrent_version_expiration).noncurrent_days == 90
    error_message = "S3 artifact bucket lifecycle rule must expire noncurrent versions after 90 days."
  }

  assert {
    condition     = one(one(aws_s3_bucket_lifecycle_configuration.artifacts.rule).abort_incomplete_multipart_upload).days_after_initiation == 7
    error_message = "S3 artifact bucket lifecycle rule must abort incomplete multipart uploads after 7 days."
  }

  assert {
    condition     = aws_cloudwatch_log_group.pipeline.retention_in_days == 30
    error_message = "CloudWatch log group retention must match var.log_retention_days (default 30)."
  }

  assert {
    condition     = aws_cloudwatch_log_group.pipeline.name == "/applied-data-science/ci/pipeline-reliability"
    error_message = "CloudWatch log group name must match project and environment."
  }

  assert {
    condition     = jsondecode(aws_iam_role.pipeline_runner.assume_role_policy).Statement[0].Condition.StringEquals["token.actions.githubusercontent.com:sub"] == ["repo:AndersonTavares0/applied-data-science:ref:refs/heads/main"]
    error_message = "IAM role OIDC trust policy must scope subject to var.github_repo and var.allowed_refs."
  }

  assert {
    condition     = !contains(keys(jsondecode(aws_iam_role.pipeline_runner.assume_role_policy).Statement[0].Condition), "StringLike")
    error_message = "IAM role OIDC trust policy must not use a wildcard StringLike condition."
  }
}

run "apply_mock_least_privilege_policy_and_outputs" {
  command = apply

  assert {
    condition     = length(jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement) == 3
    error_message = "Least-privilege IAM policy must contain exactly 3 statements."
  }

  assert {
    condition     = contains(jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[0].Action, "s3:ListBucket") && jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[0].Resource == aws_s3_bucket.artifacts.arn
    error_message = "Statement 0 must grant s3:ListBucket scoped to the artifact bucket ARN."
  }

  assert {
    condition     = contains(jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[1].Action, "s3:GetObject") && contains(jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[1].Action, "s3:PutObject") && jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[1].Resource == "${aws_s3_bucket.artifacts.arn}/*"
    error_message = "Statement 1 must grant s3:GetObject and s3:PutObject scoped to objects inside the artifact bucket."
  }

  assert {
    condition     = contains(jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[2].Action, "logs:CreateLogStream") && contains(jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[2].Action, "logs:PutLogEvents") && jsondecode(aws_iam_role_policy.pipeline_artifacts.policy).Statement[2].Resource == "${aws_cloudwatch_log_group.pipeline.arn}:*"
    error_message = "Statement 2 must grant CloudWatch log stream/event writes scoped to the pipeline log group."
  }

  assert {
    condition     = jsondecode(aws_s3_bucket_policy.artifacts_tls_only.policy).Statement[0].Effect == "Deny" && jsondecode(aws_s3_bucket_policy.artifacts_tls_only.policy).Statement[0].Action == "s3:*" && jsondecode(aws_s3_bucket_policy.artifacts_tls_only.policy).Statement[0].Condition.Bool["aws:SecureTransport"] == "false"
    error_message = "S3 artifact bucket policy must deny insecure (non-TLS) transport."
  }

  assert {
    condition     = jsondecode(aws_s3_bucket_policy.artifacts_tls_only.policy).Statement[0].Resource == [aws_s3_bucket.artifacts.arn, "${aws_s3_bucket.artifacts.arn}/*"]
    error_message = "S3 TLS-only bucket policy must cover both the bucket and its objects."
  }

  assert {
    condition     = output.artifact_bucket_id != "" && output.artifact_bucket_arn != "" && output.iam_role_arn != "" && output.log_group_arn != ""
    error_message = "Module outputs must expose non-empty bucket, IAM role, and log group identifiers."
  }
}

run "reject_invalid_log_retention_days" {
  command = plan

  variables {
    log_retention_days = 45
  }

  expect_failures = [
    var.log_retention_days
  ]
}

run "reject_invalid_bucket_name" {
  command = plan

  variables {
    artifact_bucket_name = "Invalid_Bucket_Name"
  }

  expect_failures = [
    var.artifact_bucket_name
  ]
}

run "reject_empty_allowed_refs" {
  command = plan

  variables {
    allowed_refs = []
  }

  expect_failures = [
    var.allowed_refs
  ]
}
