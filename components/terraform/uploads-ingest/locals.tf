locals {
  pipelines = {
    for name, pipeline in var.pipelines : name => merge(pipeline, {
      unprocessed_prefix = "${trim(pipeline.unprocessed_prefix, "/")}/"
      processed_prefix   = pipeline.processed_prefix == null ? null : "${trim(pipeline.processed_prefix, "/")}/"
      failed_prefix      = pipeline.failed_prefix == null ? null : "${trim(pipeline.failed_prefix, "/")}/"
    })
  }

  source_notifications = merge(
    { for name, pipeline in local.pipelines : name => { pipeline = name, prefix = pipeline.unprocessed_prefix } },
    { for entry in flatten([for name, pipeline in local.pipelines : [
      for index, prefix in pipeline.additional_source_prefixes : {
        id = "${name}-source-${index}", pipeline = name, prefix = "${trim(prefix, "/")}/"
      }
    ]]) : entry.id => entry }
  )

  replay_spatial_artifact_prefix     = "${trim(var.storage.replay_spatial_artifacts.prefix, "/")}/"
  replay_viewer_artifact_prefix      = "${trim(var.storage.replay_viewer_artifacts.prefix, "/")}/"
  replay_processed_prefix            = try(local.pipelines.replays.processed_prefix, null)
  heatmap_rollup_artifact_prefix     = "${trim(var.storage.heatmap_rollup_artifacts.prefix, "/")}/"
  region_stat_rollup_artifact_prefix = "${trim(var.storage.region_stat_rollup_artifacts.prefix, "/")}/"
  map_support_resource_prefix        = "${trim(var.storage.map_support_resources.prefix, "/")}/"
  uploads_bucket_arn                 = "arn:${data.aws_partition.current.partition}:s3:::${var.storage.bucket_prefix}-${var.environment}-${data.aws_caller_identity.current.account_id}"

  asset_cors_expose_headers = ["Content-Type", "Content-Length", "Accept-Ranges", "Content-Range", "ETag"]
  asset_download_object_arns = concat(
    ["${local.uploads_bucket_arn}/heatmaps/precomputed/v1/*/views/*.json"],
    try([for suffix in ["*.glb", "*.json", "*.png", "*.jpg", "*.jpeg", "*.webp"] :
      "${local.uploads_bucket_arn}/${local.pipelines.maps.processed_prefix}${suffix}"
    ], []),
    local.replay_processed_prefix == null ? [] : ["${local.uploads_bucket_arn}/${local.replay_processed_prefix}*.zst"],
    ["${local.uploads_bucket_arn}/${local.replay_viewer_artifact_prefix}*.hsrv"],
    ["${local.uploads_bucket_arn}/${local.replay_viewer_artifact_prefix}clips/thumbnails/v1/*.webp"],
    ["${local.uploads_bucket_arn}/${local.replay_viewer_artifact_prefix}*/generations/*/h1-client-diagnostics.v1.*.h1diag"],
    ["${local.uploads_bucket_arn}/${local.replay_viewer_artifact_prefix}client-views/*/generations/*/h1-client-view-timeline.v1.*.json"],
  )
  asset_trusted_key_groups = var.cdn.enabled && var.asset_delivery_mode != "cloudfront" ? [aws_cloudfront_key_group.main[0].id] : []
  asset_cache_ttls = {
    mutable   = { default = 300, max = 300 }
    immutable = { default = 86400, max = 31536000 }
  }

  floor_plan_path = "${try(local.pipelines.maps.processed_prefix, "maps/processed/")}*/floors/v1/*.json"
  immutable_replay_object_arns = concat(
    ["${local.uploads_bucket_arn}/${local.floor_plan_path}"],
    ["${local.uploads_bucket_arn}/heatmaps/precomputed/*"],
    local.replay_processed_prefix == null ? [] : [
      "${local.uploads_bucket_arn}/${local.replay_processed_prefix}*/sources/*",
    ],
    ["${local.uploads_bucket_arn}/${local.replay_viewer_artifact_prefix}*"],
  )

  pipeline_lifecycle_rules = merge(
    {
      for name, pipeline in local.pipelines : "${name}-unprocessed" => {
        prefix                             = pipeline.unprocessed_prefix
        expiration_days                    = null
        noncurrent_version_expiration_days = var.storage.pipeline_lifecycle.temporary_noncurrent_version_expiration_days
      } if !pipeline.preserve_source_versions
    },
    {
      for name, pipeline in local.pipelines : "${name}-processed" => {
        prefix                             = pipeline.processed_prefix
        expiration_days                    = null
        noncurrent_version_expiration_days = var.storage.pipeline_lifecycle.processed_noncurrent_version_expiration_days
      } if pipeline.processed_prefix != null && !pipeline.preserve_processed_versions
    },
    {
      for name, pipeline in local.pipelines : "${name}-failed" => {
        prefix                             = pipeline.failed_prefix
        expiration_days                    = var.storage.pipeline_lifecycle.failed_expiration_days
        noncurrent_version_expiration_days = var.storage.pipeline_lifecycle.failed_noncurrent_version_expiration_days
      } if pipeline.failed_prefix != null
    },
  )

  full_domain_name = coalesce(var.cdn.domain_name, "api-${var.environment}.halospawns.com")

  remote_cdn_hosted_zone_id = try(
    data.terraform_remote_state.environment_dns[0].outputs.zones[var.cdn.hosted_zone_key].zone_id,
    null,
  )
  cdn_hosted_zone_id = (
    var.cdn.hosted_zone_id != null ? var.cdn.hosted_zone_id :
    local.remote_cdn_hosted_zone_id
  )
  create_managed_cdn_certificate = var.cdn.enabled && var.cdn.create_certificate
  create_cdn_dns_records         = var.cdn.enabled && var.cdn.create_dns_records
  validate_managed_cdn_certificate = (
    local.create_managed_cdn_certificate &&
    var.cdn.create_dns_records
  )
  cdn_certificate_arn = !var.cdn.enabled ? null : (
    var.cdn.create_certificate ? (
      local.validate_managed_cdn_certificate ?
      aws_acm_certificate_validation.cdn[0].certificate_arn :
      aws_acm_certificate.cert[0].arn
    ) :
    var.cdn.certificate_arn
  )

  upload_signing_private_key_parameter_name = coalesce(
    var.cdn.private_key_parameter_name,
    "/${var.project}/${var.environment}/cloudfront/upload-signing/private-key",
  )
  upload_signing_private_key_parameter_arn = "arn:${data.aws_partition.current.partition}:ssm:${var.region}:${data.aws_caller_identity.current.account_id}:parameter${local.upload_signing_private_key_parameter_name}"
  upload_signing_public_key_parameter_name = coalesce(
    var.cdn.public_key_parameter_name,
    "/${var.project}/${var.environment}/cloudfront/upload-signing/public-key",
  )
}
