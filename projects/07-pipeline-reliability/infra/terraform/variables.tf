variable "project_name" {
  description = "Short project identifier applied to resource names and tags."
  type        = string
  default     = "applied-data-science"
}

variable "environment" {
  description = "Deployment environment label (for example, ci or staging)."
  type        = string
  default     = "ci"
}

variable "artifact_bucket_name" {
  description = "Globally unique S3 bucket name for pipeline reliability artifacts."
  type        = string
  default     = "applied-data-science-ci-pipeline-artifacts"

  validation {
    condition     = can(regex("^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$", var.artifact_bucket_name))
    error_message = "artifact_bucket_name must be 3-63 characters, use only lowercase letters, numbers, and hyphens, and start and end with a letter or number."
  }
}

variable "log_retention_days" {
  description = "CloudWatch Logs retention period in days."
  type        = number
  default     = 30

  validation {
    condition     = contains([1, 3, 5, 7, 14, 30, 60, 90, 120, 150, 180, 365, 400, 545, 731, 1096, 1827, 2192, 2557, 2922, 3288, 3653], var.log_retention_days)
    error_message = "log_retention_days must be a valid AWS CloudWatch Logs retention value."
  }
}

variable "github_repo" {
  description = "GitHub repository (owner/repo) allowed to assume the OIDC runner role."
  type        = string
  default     = "AndersonTavares0/applied-data-science"

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repo))
    error_message = "github_repo must be formatted as owner/repository."
  }
}

variable "allowed_refs" {
  description = "GitHub OIDC subject ref claims allowed to assume the runner role."
  type        = list(string)
  default     = ["ref:refs/heads/main"]

  validation {
    condition     = length(var.allowed_refs) > 0 && alltrue([for ref in var.allowed_refs : length(trimspace(ref)) > 0])
    error_message = "allowed_refs must be a non-empty list of non-empty GitHub OIDC subject claims."
  }
}

variable "github_oidc_provider_arn" {
  description = "ARN of the AWS IAM OIDC provider for GitHub Actions (placeholder default for offline plan and mock tests)."
  type        = string
  default     = "arn:aws:iam::000000000000:oidc-provider/token.actions.githubusercontent.com"

  validation {
    condition     = can(regex("^arn:aws:iam::[0-9]{12}:oidc-provider/.+$", var.github_oidc_provider_arn))
    error_message = "github_oidc_provider_arn must be a valid IAM OIDC provider ARN."
  }
}
