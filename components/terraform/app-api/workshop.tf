variable "workshop_maps_enabled" {
  type    = bool
  default = false
}
locals {
  workshop_api_environment = var.workshop_maps_enabled ? {
    WORKSHOP_MAPS_ENABLED    = "true"
    WORKSHOP_POLL_FUNCTION   = "${var.project}-workshop-maps-${var.environment}"
    WORKSHOP_FILMS_TOPIC_ARN = data.terraform_remote_state.uploads_ingest[0].outputs.file_uploaded_topic_arns["films"]
  } : {}
  workshop_api_routes = var.workshop_maps_enabled ? [
    for action in ["observe", "claim", "complete", "maintain"] : {
      route_key = "POST /v1/ingest/workshop/${action}", authorization_type = "NONE"
    }
  ] : []
}

# Only the configured ingestion function can be woken on new Workshop evidence.
# A failed film can predate any conversion pin. HEAD identifies the retained
# version before the API makes a version-pinned copy to a fresh upload ticket.
resource "aws_iam_role_policy" "film_map_intake" {
  count = local.h1_film_api_enabled && var.workshop_maps_enabled ? 1 : 0
  name  = "film-map-intake"
  role  = module.app_lambda[0].role_name
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "lambda:InvokeFunction"
        Resource = "arn:aws:lambda:${var.region}:${data.aws_caller_identity.current.account_id}:function:${local.workshop_api_environment.WORKSHOP_POLL_FUNCTION}"
      },
      {
        Effect   = "Allow"
        Action   = "s3:GetObject"
        Resource = "${local.uploads_bucket_arn}/films/unprocessed/*"
      }
    ]
  })
}
