variable "movement_game_queue_enabled" {
  type        = bool
  default     = false
  description = "Deliver individual replay completions to the queue-aware movement worker."
}

locals {
  movement_worker_timeout = 360
  movement_games_enabled  = var.movement_flow_enabled && var.movement_game_queue_enabled
  movement_games_name     = "${var.project}-${var.environment}-movement-games"
}

resource "aws_sqs_queue" "movement_games_dlq" {
  count                     = local.movement_games_enabled ? 1 : 0
  name                      = "${local.movement_games_name}-dlq"
  message_retention_seconds = 1209600
  sqs_managed_sse_enabled   = true
}

resource "aws_sqs_queue" "movement_games" {
  count                      = local.movement_games_enabled ? 1 : 0
  name                       = local.movement_games_name
  visibility_timeout_seconds = 6 * local.movement_worker_timeout
  message_retention_seconds  = 604800
  receive_wait_time_seconds  = 20
  sqs_managed_sse_enabled    = true
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.movement_games_dlq[0].arn
    maxReceiveCount     = 4
  })
}

resource "aws_sqs_queue_redrive_allow_policy" "movement_games" {
  count     = local.movement_games_enabled ? 1 : 0
  queue_url = aws_sqs_queue.movement_games_dlq[0].id
  redrive_allow_policy = jsonencode({
    redrivePermission = "byQueue"
    sourceQueueArns   = [aws_sqs_queue.movement_games[0].arn]
  })
}

resource "aws_iam_role_policy" "movement_games" {
  count = local.movement_games_enabled ? 1 : 0
  name  = "receive-movement-games"
  role  = module.movement_flow[0].role_name
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["sqs:ReceiveMessage", "sqs:DeleteMessage", "sqs:GetQueueAttributes"]
      Resource = [aws_sqs_queue.movement_games[0].arn]
    }]
  })
}

resource "aws_lambda_event_source_mapping" "movement_games" {
  count            = local.movement_games_enabled ? 1 : 0
  event_source_arn = aws_sqs_queue.movement_games[0].arn
  function_name    = module.movement_flow[0].alias_arn
  batch_size       = 1
  scaling_config {
    maximum_concurrency = 4
  }
  depends_on = [aws_iam_role_policy.movement_games]
}

resource "aws_cloudwatch_metric_alarm" "movement_games" {
  for_each = local.movement_games_enabled ? {
    age = { queue = local.movement_games_name, metric = "ApproximateAgeOfOldestMessage", limit = 120 }
    dlq = { queue = "${local.movement_games_name}-dlq", metric = "ApproximateNumberOfMessagesVisible", limit = 0 }
  } : {}
  alarm_name          = "${local.movement_games_name}-${each.key}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  threshold           = each.value.limit
  namespace           = "AWS/SQS"
  metric_name         = each.value.metric
  period              = 60
  statistic           = "Maximum"
  treat_missing_data  = "notBreaching"
  dimensions          = { QueueName = each.value.queue }
}
