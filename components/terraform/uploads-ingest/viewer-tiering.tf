locals {
  viewer_transition_days = var.storage.replay_viewer_artifacts.glacier_instant_days
  viewer_tiering_enabled = local.viewer_transition_days != null
  viewer_min_bytes       = 1048576
  viewer_tier_tag        = "halospawns-viewer-tier"
  viewer_tagger_name     = "${var.project}-${var.environment}-viewer-tiering"
}

# S3 request metrics don't expose object age. Track the entire prefix and
# separately measure the cost of advancing the transition to day three.
resource "aws_s3_bucket_metric" "viewer" {
  count  = local.viewer_tiering_enabled ? 1 : 0
  bucket = module.uploads_bucket.s3_bucket_id
  name   = "replay-viewer"
  filter {
    prefix = local.replay_viewer_artifact_prefix
  }
}

resource "aws_s3_bucket_metric" "viewer_candidate" {
  count  = coalesce(local.viewer_transition_days, 0) > 3 ? 1 : 0
  bucket = module.uploads_bucket.s3_bucket_id
  name   = "replay-viewer-days-3-to-${coalesce(local.viewer_transition_days, 0)}"
  filter {
    prefix = local.replay_viewer_artifact_prefix
    tags   = { (local.viewer_tier_tag) = "candidate" }
  }
}

data "archive_file" "viewer_tagger" {
  count       = local.viewer_tiering_enabled ? 1 : 0
  type        = "zip"
  source_file = "${path.module}/../../../lambda/viewer_tiering/handler.py"
  output_path = "${path.module}/.terraform/viewer-tiering.zip"
}

resource "aws_cloudwatch_log_group" "viewer_tagger" {
  count             = local.viewer_tiering_enabled ? 1 : 0
  name              = "/aws/lambda/${local.viewer_tagger_name}"
  retention_in_days = 60
}

resource "aws_iam_role" "viewer_tagger" {
  count = local.viewer_tiering_enabled ? 1 : 0
  name  = local.viewer_tagger_name
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "viewer_tagger" {
  count = local.viewer_tiering_enabled ? 1 : 0
  name  = "viewer-version-tags"
  role  = aws_iam_role.viewer_tagger[0].id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect    = "Allow"
        Action    = "s3:ListBucketVersions"
        Resource  = local.uploads_bucket_arn
        Condition = { StringEquals = { "s3:prefix" = local.replay_viewer_artifact_prefix } }
      },
      {
        Effect   = "Allow"
        Action   = ["s3:GetObjectVersionTagging", "s3:PutObjectVersionTagging"]
        Resource = "${local.uploads_bucket_arn}/${local.replay_viewer_artifact_prefix}*/generations/*/*.hsrv"
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "${aws_cloudwatch_log_group.viewer_tagger[0].arn}:*"
      }
    ]
  })
}

resource "aws_lambda_function" "viewer_tagger" {
  count                          = local.viewer_tiering_enabled ? 1 : 0
  function_name                  = local.viewer_tagger_name
  role                           = aws_iam_role.viewer_tagger[0].arn
  runtime                        = "python3.12"
  handler                        = "handler.handler"
  filename                       = data.archive_file.viewer_tagger[0].output_path
  source_code_hash               = data.archive_file.viewer_tagger[0].output_base64sha256
  timeout                        = 900
  memory_size                    = 512
  reserved_concurrent_executions = 1

  environment {
    variables = {
      BUCKET          = module.uploads_bucket.s3_bucket_id
      VIEWER_PREFIX   = local.replay_viewer_artifact_prefix
      TRANSITION_DAYS = tostring(local.viewer_transition_days)
      MIN_BYTES       = tostring(local.viewer_min_bytes)
      TIER_TAG        = local.viewer_tier_tag
    }
  }

  depends_on = [aws_iam_role_policy.viewer_tagger]
}

resource "aws_cloudwatch_event_rule" "viewer_tagger" {
  count               = local.viewer_tiering_enabled ? 1 : 0
  name                = local.viewer_tagger_name
  schedule_expression = "cron(0 0 * * ? *)"
}

resource "aws_lambda_permission" "viewer_tagger" {
  count         = local.viewer_tiering_enabled ? 1 : 0
  statement_id  = "DailyViewerTiering"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.viewer_tagger[0].function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.viewer_tagger[0].arn
}

resource "aws_cloudwatch_event_target" "viewer_tagger" {
  count      = local.viewer_tiering_enabled ? 1 : 0
  rule       = aws_cloudwatch_event_rule.viewer_tagger[0].name
  arn        = aws_lambda_function.viewer_tagger[0].arn
  depends_on = [aws_lambda_permission.viewer_tagger]
}
