variable "preflight_enabled" {
  description = "Use a dedicated 204 handler for Gateway's unauthenticated OPTIONS route."
  type        = bool
  default     = false
}

locals {
  preflight_enabled = var.enabled && var.preflight_enabled
  preflight_name    = "${var.project}-${var.environment}-api-preflight"
}

# Gateway owns the CORS policy. The handler has no database, secret or AWS API access.
resource "aws_iam_role" "preflight" {
  count = local.preflight_enabled ? 1 : 0
  name  = local.preflight_name
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Action    = "sts:AssumeRole"
      Principal = { Service = "lambda.amazonaws.com" }
    }]
  })
}

data "archive_file" "preflight" {
  count                   = local.preflight_enabled ? 1 : 0
  type                    = "zip"
  output_path             = "${path.root}/api-preflight.zip"
  source_content_filename = "preflight.py"
  source_content          = <<-PY
    def handler(event, context):
        return {"statusCode": 204, "body": ""}
  PY
}

resource "aws_lambda_function" "preflight" {
  count            = local.preflight_enabled ? 1 : 0
  function_name    = local.preflight_name
  role             = aws_iam_role.preflight[0].arn
  filename         = data.archive_file.preflight[0].output_path
  source_code_hash = data.archive_file.preflight[0].output_base64sha256
  runtime          = var.release.lambda.runtime
  handler          = "preflight.handler"
  memory_size      = 128
  timeout          = 3
  tags             = var.tags
}
