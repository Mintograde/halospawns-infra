variable "independent_snapshots_enabled" {
  description = "Refresh series, alias reviews and the default pistol rankings independently."
  type        = bool
  default     = false
}

locals {
  alias_event_source = "${var.project}.${var.environment}.player-aliases"
  snapshot_jobs = var.enabled && var.independent_snapshots_enabled ? {
    player-aliases  = "halospawns.playerAliases.v1"
    series          = "halospawns.seriesSnapshots.v1"
    pistol-rankings = "halospawns.pistolRankings.v1"
  } : {}
}

resource "aws_cloudwatch_event_rule" "snapshot" {
  for_each            = local.snapshot_jobs
  name                = "${var.project}-${var.environment}-${each.key}-snapshot"
  schedule_expression = "rate(1 minute)"
  event_pattern = each.key == "player-aliases" ? jsonencode({
    source        = [local.alias_event_source]
    "detail-type" = ["Refresh player aliases"]
  }) : null
}

resource "aws_lambda_permission" "snapshot" {
  for_each      = local.snapshot_jobs
  statement_id  = "AllowSnapshot-${each.key}"
  action        = "lambda:InvokeFunction"
  function_name = module.app_lambda[0].function_name
  qualifier     = module.app_lambda[0].alias_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.snapshot[each.key].arn
}

resource "aws_cloudwatch_event_target" "snapshot" {
  for_each = local.snapshot_jobs
  rule     = aws_cloudwatch_event_rule.snapshot[each.key].name
  arn      = module.app_lambda[0].alias_arn
  input    = jsonencode({ schema = each.value })
  retry_policy {
    maximum_event_age_in_seconds = 60
    maximum_retry_attempts       = 0
  }
  depends_on = [aws_lambda_permission.snapshot]
}

resource "aws_iam_role_policy" "alias_refresh" {
  count = var.enabled && var.independent_snapshots_enabled ? 1 : 0
  name  = "request-alias-refresh"
  role  = module.app_lambda[0].role_name
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "events:PutEvents"
      Resource = "arn:${data.aws_partition.current.partition}:events:${var.region}:${data.aws_caller_identity.current.account_id}:event-bus/default"
      Condition = {
        StringEquals = {
          "events:source"      = local.alias_event_source
          "events:detail-type" = "Refresh player aliases"
        }
      }
    }]
  })
}
