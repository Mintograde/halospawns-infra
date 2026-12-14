module "uploads_bucket" {
  source               = "../../../modules/s3-bucket"
  bucket_prefix        = var.storage.bucket_prefix
  environment          = var.environment
  allowed_cors_origins = var.storage.allowed_cors_origins
  cors_expose_headers  = local.asset_cors_expose_headers
  source_policy_documents = concat(
    [data.aws_iam_policy_document.immutable_replay_writes.json],
    var.cdn.enabled ? [data.aws_iam_policy_document.cloudfront_to_s3_policy[0].json] : [],
  )
}

resource "aws_s3_bucket_lifecycle_configuration" "replay_spatial_artifacts" {
  bucket = module.uploads_bucket.s3_bucket_id

  rule {
    id     = "temporary-movement-worker-cache"
    status = "Enabled"
    filter {
      prefix = "worker-cache/movement/v1/"
    }
    expiration {
      days = 30
    }
    noncurrent_version_expiration {
      noncurrent_days = 1
    }
  }

  rule {
    id     = "abort-incomplete-multipart-uploads"
    status = "Enabled"

    filter {
      prefix = ""
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = var.storage.pipeline_lifecycle.abort_incomplete_multipart_days
    }
  }

  dynamic "rule" {
    for_each = local.pipeline_lifecycle_rules

    content {
      id     = "${rule.key}-retention"
      status = "Enabled"

      filter {
        prefix = rule.value.prefix
      }

      dynamic "expiration" {
        for_each = rule.value.expiration_days == null ? [] : [rule.value.expiration_days]

        content {
          days = expiration.value
        }
      }

      noncurrent_version_expiration {
        noncurrent_days = rule.value.noncurrent_version_expiration_days
      }
    }
  }

  dynamic "rule" {
    for_each = local.pipeline_lifecycle_rules

    content {
      id     = "${rule.key}-expired-delete-markers"
      status = "Enabled"

      filter {
        prefix = rule.value.prefix
      }

      expiration {
        expired_object_delete_marker = true
      }
    }
  }

  rule {
    id     = "map-support-resource-versions"
    status = "Enabled"

    filter {
      prefix = local.map_support_resource_prefix
    }

    noncurrent_version_expiration {
      noncurrent_days = var.storage.map_support_resources.noncurrent_version_expiration_days
    }
  }

  rule {
    id     = "map-support-resource-expired-delete-markers"
    status = "Enabled"

    filter {
      prefix = local.map_support_resource_prefix
    }

    expiration {
      expired_object_delete_marker = true
    }
  }

  rule {
    id     = "replay-spatial-artifact-versions"
    status = "Enabled"

    filter {
      prefix = local.replay_spatial_artifact_prefix
    }

    noncurrent_version_expiration {
      noncurrent_days = var.storage.replay_spatial_artifacts.noncurrent_version_expiration_days
    }
  }

  rule {
    id     = "heatmap-rollup-artifact-versions"
    status = "Enabled"

    filter {
      prefix = local.heatmap_rollup_artifact_prefix
    }

    noncurrent_version_expiration {
      noncurrent_days = var.storage.heatmap_rollup_artifacts.noncurrent_version_expiration_days
    }
  }

  rule {
    id     = "heatmap-rollup-superseded-generations"
    status = "Enabled"

    filter {
      and {
        prefix                   = local.heatmap_rollup_artifact_prefix
        object_size_greater_than = 0
        object_size_less_than    = 5368709120
        tags = {
          halospawns-rollup-state = "superseded"
        }
      }
    }

    expiration {
      days = var.storage.heatmap_rollup_artifacts.superseded_expiration_days
    }
  }

  rule {
    id     = "region-stat-rollup-artifact-versions"
    status = "Enabled"

    filter {
      prefix = local.region_stat_rollup_artifact_prefix
    }

    noncurrent_version_expiration {
      noncurrent_days = var.storage.region_stat_rollup_artifacts.noncurrent_version_expiration_days
    }
  }

  rule {
    id     = "region-stat-rollup-superseded-generations"
    status = "Enabled"

    filter {
      and {
        prefix                   = local.region_stat_rollup_artifact_prefix
        object_size_greater_than = 0
        object_size_less_than    = 5368709120
        tags = {
          halospawns-rollup-state = "superseded"
        }
      }
    }

    expiration {
      days = var.storage.region_stat_rollup_artifacts.superseded_expiration_days
    }
  }

  dynamic "rule" {
    for_each = {
      replay-spatial     = local.replay_spatial_artifact_prefix
      heatmap-rollup     = local.heatmap_rollup_artifact_prefix
      region-stat-rollup = local.region_stat_rollup_artifact_prefix
    }

    content {
      id     = "${rule.key}-expired-delete-markers"
      status = "Enabled"

      filter {
        prefix = rule.value
      }

      expiration {
        expired_object_delete_marker = true
      }
    }
  }

  # Each retained generation has its own immutable key. A noncurrent-version
  # transition would miss these objects. The tag excludes clips and sidecars.
  dynamic "rule" {
    for_each = local.viewer_transition_days[*]
    content {
      id     = "replay-viewer-glacier-instant"
      status = "Enabled"
      filter {
        and {
          prefix                   = local.replay_viewer_artifact_prefix
          object_size_greater_than = local.viewer_min_bytes
          tags                     = { (local.viewer_tier_tag) = "eligible" }
        }
      }
      transition {
        days          = rule.value
        storage_class = "GLACIER_IR"
      }
    }
  }

  depends_on = [module.uploads_bucket]
}

data "aws_iam_policy_document" "s3_to_sns_policy" {
  for_each = local.pipelines

  statement {
    effect    = "Allow"
    actions   = ["sns:Publish"]
    resources = [aws_sns_topic.file_uploaded[each.key].arn]

    principals {
      type        = "Service"
      identifiers = ["s3.amazonaws.com"]
    }

    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [module.uploads_bucket.s3_bucket_arn]
    }
  }
}

resource "aws_sns_topic_policy" "s3_publish_permission" {
  for_each = local.pipelines
  arn      = aws_sns_topic.file_uploaded[each.key].arn
  policy   = data.aws_iam_policy_document.s3_to_sns_policy[each.key].json
}

resource "aws_s3_bucket_notification" "uploads_notification" {
  bucket = module.uploads_bucket.s3_bucket_id

  dynamic "topic" {
    for_each = local.source_notifications
    content {
      topic_arn     = aws_sns_topic.file_uploaded[topic.value.pipeline].arn
      events        = ["s3:ObjectCreated:*"]
      filter_prefix = topic.value.prefix
    }
  }

  depends_on = [aws_sns_topic_policy.s3_publish_permission]
}

resource "aws_sns_topic" "file_uploaded" {
  for_each = local.pipelines
  name     = "${each.key}-uploaded-topic"
}

resource "aws_sqs_queue" "file_processing" {
  for_each                   = local.pipelines
  name                       = "${each.key}-processing-queue"
  visibility_timeout_seconds = each.value.visibility_timeout_seconds
  message_retention_seconds  = each.value.message_retention_seconds
  receive_wait_time_seconds  = each.value.receive_wait_time_seconds
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.file_dlq[each.key].arn
    maxReceiveCount     = each.value.max_receive_count
  })
}

resource "aws_sqs_queue" "file_dlq" {
  for_each = local.pipelines
  name     = "${each.key}-processing-dlq"
}

resource "aws_sqs_queue_redrive_allow_policy" "example" {
  for_each  = local.pipelines
  queue_url = aws_sqs_queue.file_dlq[each.key].id
  redrive_allow_policy = jsonencode({
    redrivePermission = "byQueue",
    sourceQueueArns   = [aws_sqs_queue.file_processing[each.key].arn]
  })
}

resource "aws_sns_topic_subscription" "file_subscription" {
  for_each   = local.pipelines
  topic_arn  = aws_sns_topic.file_uploaded[each.key].arn
  protocol   = "sqs"
  endpoint   = aws_sqs_queue.file_processing[each.key].arn
  depends_on = [aws_sqs_queue_policy.file_policy]
}

data "aws_iam_policy_document" "file_sqs_policy" {
  for_each = local.pipelines

  statement {
    actions   = ["sqs:SendMessage"]
    resources = [aws_sqs_queue.file_processing[each.key].arn]

    principals {
      type        = "Service"
      identifiers = ["sns.amazonaws.com"]
    }

    condition {
      test     = "ArnEquals"
      variable = "aws:SourceArn"
      values   = [aws_sns_topic.file_uploaded[each.key].arn]
    }
  }
}

resource "aws_sqs_queue_policy" "file_policy" {
  for_each = local.pipelines

  queue_url = aws_sqs_queue.file_processing[each.key].id
  policy    = data.aws_iam_policy_document.file_sqs_policy[each.key].json
}

resource "aws_cloudfront_origin_access_control" "uploads_oac" {
  count = var.cdn.enabled ? 1 : 0

  name                              = "OAC for ${module.uploads_bucket.s3_bucket_id}"
  description                       = "Origin Access Control for S3 uploads"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_iam_policy_document" "cloudfront_to_s3_policy" {
  count = var.cdn.enabled ? 1 : 0

  dynamic "statement" {
    for_each = local.original_film_downloads ? [1] : []
    content {
      sid       = "SignedOriginalFilmVersionDownloads"
      actions   = ["s3:GetObjectVersion"]
      resources = ["${local.uploads_bucket_arn}/${local.pipelines.films.unprocessed_prefix}*"]
      principals {
        type        = "Service"
        identifiers = ["cloudfront.amazonaws.com"]
      }
      condition {
        test     = "StringEquals"
        variable = "AWS:SourceArn"
        values   = [aws_cloudfront_distribution.original_films[0].arn]
      }
    }
  }

  statement {
    actions   = ["s3:GetObject", "s3:GetObjectVersion"]
    resources = local.asset_download_object_arns

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.s3_distribution[0].arn]
    }
  }
}

resource "aws_ssm_parameter" "upload_signing_public_key" {
  name        = local.upload_signing_public_key_parameter_name
  description = "Public key for signing CloudFront upload URLs for ${local.full_domain_name}"
  type        = "String"
  value       = "PENDING_PUBLIC_KEY_SEED"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_cloudfront_public_key" "main" {
  count = var.cdn.enabled ? 1 : 0

  comment     = "Public key for signing upload URLs"
  encoded_key = nonsensitive(aws_ssm_parameter.upload_signing_public_key.value)
  name        = var.cdn.public_key_name

  lifecycle {
    precondition {
      condition = (
        startswith(trimspace(nonsensitive(aws_ssm_parameter.upload_signing_public_key.value)), "-----BEGIN PUBLIC KEY-----") &&
        endswith(trimspace(nonsensitive(aws_ssm_parameter.upload_signing_public_key.value)), "-----END PUBLIC KEY-----")
      )
      error_message = "Seed ${local.upload_signing_public_key_parameter_name} with a PEM public key before applying CloudFront resources."
    }
  }
}

resource "aws_cloudfront_key_group" "main" {
  count = var.cdn.enabled ? 1 : 0

  comment = "Key group for signing upload URLs"
  items   = [aws_cloudfront_public_key.main[0].id]
  name    = var.cdn.key_group_name
}

resource "aws_acm_certificate" "cert" {
  count = local.create_managed_cdn_certificate ? 1 : 0

  domain_name       = local.full_domain_name
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_route53_record" "cdn_certificate_validation" {
  for_each = local.validate_managed_cdn_certificate ? {
    for option in aws_acm_certificate.cert[0].domain_validation_options :
    option.domain_name => {
      name   = option.resource_record_name
      record = option.resource_record_value
      type   = option.resource_record_type
    }
  } : {}

  allow_overwrite = true
  name            = each.value.name
  records         = [each.value.record]
  ttl             = 60
  type            = each.value.type
  zone_id         = local.cdn_hosted_zone_id
}

resource "aws_acm_certificate_validation" "cdn" {
  count = local.validate_managed_cdn_certificate ? 1 : 0

  certificate_arn         = aws_acm_certificate.cert[0].arn
  validation_record_fqdns = [for record in aws_route53_record.cdn_certificate_validation : record.fqdn]
}

resource "aws_cloudfront_distribution" "s3_distribution" {
  count = var.cdn.enabled ? 1 : 0

  origin {
    domain_name              = module.uploads_bucket.bucket_regional_domain_name
    origin_id                = "S3-${module.uploads_bucket.s3_bucket_id}"
    origin_access_control_id = aws_cloudfront_origin_access_control.uploads_oac[0].id
  }

  enabled         = true
  is_ipv6_enabled = true
  comment         = "CDN for ${local.full_domain_name}"

  aliases = [local.full_domain_name]

  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD", "OPTIONS"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = "S3-${module.uploads_bucket.s3_bucket_id}"

    trusted_key_groups         = local.asset_trusted_key_groups
    cache_policy_id            = aws_cloudfront_cache_policy.assets["mutable"].id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.asset_cors[0].id
    response_headers_policy_id = try(aws_cloudfront_response_headers_policy.asset_cors[0].id, null)

    viewer_protocol_policy = "redirect-to-https"
    compress               = false
  }

  ordered_cache_behavior {
    path_pattern               = "heatmaps/precomputed/*"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    target_origin_id           = "S3-${module.uploads_bucket.s3_bucket_id}"
    trusted_key_groups         = local.asset_trusted_key_groups
    cache_policy_id            = aws_cloudfront_cache_policy.assets["immutable"].id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.asset_cors[0].id
    response_headers_policy_id = try(aws_cloudfront_response_headers_policy.asset_cors[0].id, null)
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = false
  }

  ordered_cache_behavior {
    path_pattern               = local.floor_plan_path
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    target_origin_id           = "S3-${module.uploads_bucket.s3_bucket_id}"
    trusted_key_groups         = local.asset_trusted_key_groups
    cache_policy_id            = aws_cloudfront_cache_policy.assets["immutable"].id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.asset_cors[0].id
    response_headers_policy_id = try(aws_cloudfront_response_headers_policy.asset_cors[0].id, null)
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = false
  }

  ordered_cache_behavior {
    path_pattern               = "${local.replay_viewer_artifact_prefix}*"
    allowed_methods            = ["GET", "HEAD", "OPTIONS"]
    cached_methods             = ["GET", "HEAD"]
    target_origin_id           = "S3-${module.uploads_bucket.s3_bucket_id}"
    trusted_key_groups         = local.asset_trusted_key_groups
    cache_policy_id            = aws_cloudfront_cache_policy.assets["immutable"].id
    origin_request_policy_id   = aws_cloudfront_origin_request_policy.asset_cors[0].id
    response_headers_policy_id = try(aws_cloudfront_response_headers_policy.asset_cors[0].id, null)
    viewer_protocol_policy     = "redirect-to-https"
    compress                   = false
  }

  dynamic "custom_error_response" {
    for_each = [403, 404]
    content {
      error_code            = custom_error_response.value
      error_caching_min_ttl = 1
    }
  }

  viewer_certificate {
    acm_certificate_arn      = local.cdn_certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  price_class = var.cdn.price_class

  lifecycle {
    precondition {
      condition     = var.region == "us-east-1"
      error_message = "The signed-upload CloudFront certificate must be created or supplied in us-east-1."
    }

    precondition {
      condition     = var.cdn.create_certificate || var.cdn.certificate_arn != null
      error_message = "An enabled signed-upload CDN requires cdn.create_certificate = true or cdn.certificate_arn."
    }

    precondition {
      condition     = !local.create_cdn_dns_records || local.cdn_hosted_zone_id != null
      error_message = "cdn.create_dns_records requires cdn.hosted_zone_id or environment-dns remote state."
    }

    precondition {
      condition = (
        var.cdn.hosted_zone_key == null ||
        (
          var.dependencies.state_bucket != null &&
          var.dependencies.state_keys.environment_dns != null
        )
      )
      error_message = "cdn.hosted_zone_key requires dependencies.state_bucket and dependencies.state_keys.environment_dns."
    }
  }
}

resource "aws_route53_record" "cdn_a" {
  count = local.create_cdn_dns_records ? 1 : 0

  name    = local.full_domain_name
  type    = "A"
  zone_id = local.cdn_hosted_zone_id

  alias {
    evaluate_target_health = false
    name                   = aws_cloudfront_distribution.s3_distribution[0].domain_name
    zone_id                = aws_cloudfront_distribution.s3_distribution[0].hosted_zone_id
  }
}

resource "aws_route53_record" "cdn_aaaa" {
  count = local.create_cdn_dns_records && var.cdn.create_aaaa_record ? 1 : 0

  name    = local.full_domain_name
  type    = "AAAA"
  zone_id = local.cdn_hosted_zone_id

  alias {
    evaluate_target_health = false
    name                   = aws_cloudfront_distribution.s3_distribution[0].domain_name
    zone_id                = aws_cloudfront_distribution.s3_distribution[0].hosted_zone_id
  }
}
