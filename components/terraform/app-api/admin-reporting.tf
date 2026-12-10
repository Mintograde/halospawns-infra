variable "admin_reporting_enabled" {
  type        = bool
  default     = false
  description = "Refresh private reporting facts and process admin exports."
}

resource "aws_cloudwatch_event_rule" "admin_reports" {
  count               = var.enabled && var.admin_reporting_enabled ? 1 : 0
  name                = "${var.project}-${var.environment}-admin-reports"
  schedule_expression = "rate(1 minute)"
}

resource "aws_lambda_permission" "admin_reports" {
  count         = length(aws_cloudwatch_event_rule.admin_reports)
  statement_id  = "AllowAdminReportingSchedule"
  action        = "lambda:InvokeFunction"
  function_name = module.app_lambda[0].function_name
  qualifier     = module.app_lambda[0].alias_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.admin_reports[0].arn
}

resource "aws_cloudwatch_event_target" "admin_reports" {
  count = length(aws_cloudwatch_event_rule.admin_reports)
  rule  = aws_cloudwatch_event_rule.admin_reports[0].name
  arn   = module.app_lambda[0].alias_arn
  input = jsonencode({ schema = "halospawns.adminReports.v1" })
  retry_policy {
    maximum_event_age_in_seconds = 60
    maximum_retry_attempts       = 1
  }
  depends_on = [aws_lambda_permission.admin_reports]
}
