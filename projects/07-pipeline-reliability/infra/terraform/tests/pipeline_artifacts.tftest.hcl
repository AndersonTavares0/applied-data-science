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
    condition     = aws_cloudwatch_log_group.pipeline.retention_in_days == 30
    error_message = "CloudWatch log group retention must match var.log_retention_days (default 30)."
  }

  assert {
    condition     = aws_cloudwatch_log_group.pipeline.name == "/applied-data-science/ci/pipeline-reliability"
    error_message = "CloudWatch log group name must match project and environment."
  }

  assert {
    condition     = jsondecode(aws_iam_role.pipeline_runner.assume_role_policy).Statement[0].Condition.StringLike["token.actions.githubusercontent.com:sub"] == "repo:AndersonTavares0/applied-data-science:*"
    error_message = "IAM role OIDC trust policy must scope subject to var.github_repo."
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
