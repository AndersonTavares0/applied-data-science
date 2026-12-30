output "artifact_bucket_id" {
  description = "Name (ID) of the S3 artifact bucket."
  value       = aws_s3_bucket.artifacts.id
}

output "artifact_bucket_arn" {
  description = "ARN of the S3 artifact bucket."
  value       = aws_s3_bucket.artifacts.arn
}

output "iam_role_arn" {
  description = "ARN of the GitHub Actions OIDC IAM role for the pipeline runner."
  value       = aws_iam_role.pipeline_runner.arn
}

output "log_group_name" {
  description = "Name of the CloudWatch log group for pipeline reliability logs."
  value       = aws_cloudwatch_log_group.pipeline.name
}

output "log_group_arn" {
  description = "ARN of the CloudWatch log group for pipeline reliability logs."
  value       = aws_cloudwatch_log_group.pipeline.arn
}
