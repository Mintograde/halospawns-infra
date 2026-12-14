variable "asset_delivery_mode" {
  description = "Shared stack download mode. Only cloudfront permits unsigned CDN reads; s3 retains the signed CDN for rollback."
  type        = string
  default     = "s3"

  validation {
    condition     = contains(["s3", "cloudfront", "cloudfront_signed"], var.asset_delivery_mode)
    error_message = "asset_delivery_mode must be s3, cloudfront, or cloudfront_signed."
  }

  validation {
    condition     = var.asset_delivery_mode == "s3" || var.cdn.enabled
    error_message = "Provision the CDN once before selecting a CloudFront delivery mode."
  }
}

variable "region" {
  description = "Region to deploy resources."
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Environment name."
  type        = string
}

variable "project" {
  description = "Project name."
  type        = string
  default     = "halospawns"
}

variable "profile" {
  description = "AWS profile name."
  type        = string
  default     = null
  nullable    = true
}

variable "dependencies" {
  description = "Optional remote-state dependencies."
  type = object({
    state_bucket = optional(string)
    state_keys = optional(object({
      environment_dns = optional(string)
    }), {})
  })
  default = {}
}

variable "storage" {
  description = "Uploads bucket configuration."
  type = object({
    bucket_prefix        = optional(string, "uploads")
    allowed_cors_origins = optional(set(string), [])
    pipeline_lifecycle = optional(object({
      temporary_noncurrent_version_expiration_days = optional(number, 7)
      processed_noncurrent_version_expiration_days = optional(number, 30)
      failed_expiration_days                       = optional(number, 90)
      failed_noncurrent_version_expiration_days    = optional(number, 7)
      abort_incomplete_multipart_days              = optional(number, 7)
    }), {})
    map_support_resources = optional(object({
      prefix                             = optional(string, "maps/support-resources")
      noncurrent_version_expiration_days = optional(number, 30)
    }), {})
    replay_spatial_artifacts = optional(object({
      prefix                             = optional(string, "replays/derived/spatial")
      noncurrent_version_expiration_days = optional(number, 30)
    }), {})
    replay_viewer_artifacts = optional(object({
      prefix               = optional(string, "replays/derived/viewer")
      glacier_instant_days = optional(number)
    }), {})
    heatmap_rollup_artifacts = optional(object({
      prefix                             = optional(string, "replays/derived/heatmap-rollups")
      superseded_expiration_days         = optional(number, 30)
      noncurrent_version_expiration_days = optional(number, 30)
    }), {})
    region_stat_rollup_artifacts = optional(object({
      prefix                             = optional(string, "replays/derived/region-stat-rollups")
      superseded_expiration_days         = optional(number, 30)
      noncurrent_version_expiration_days = optional(number, 30)
    }), {})
  })
  default = {}

  validation {
    condition     = trimspace(var.storage.bucket_prefix) != ""
    error_message = "storage.bucket_prefix must not be empty."
  }

  validation {
    condition = (
      var.storage.pipeline_lifecycle.temporary_noncurrent_version_expiration_days > 0 &&
      var.storage.pipeline_lifecycle.processed_noncurrent_version_expiration_days > 0 &&
      var.storage.pipeline_lifecycle.failed_expiration_days > 0 &&
      var.storage.pipeline_lifecycle.failed_noncurrent_version_expiration_days > 0 &&
      var.storage.pipeline_lifecycle.abort_incomplete_multipart_days > 0
    )
    error_message = "Upload pipeline lifecycle values must use positive day counts."
  }

  validation {
    condition = (
      trim(var.storage.map_support_resources.prefix, "/") != "" &&
      var.storage.map_support_resources.noncurrent_version_expiration_days > 0
    )
    error_message = "Map support-resource lifecycle values must use a non-empty prefix and a positive day count."
  }

  validation {
    condition = (
      trim(var.storage.replay_spatial_artifacts.prefix, "/") != "" &&
      var.storage.replay_spatial_artifacts.noncurrent_version_expiration_days > 0
    )
    error_message = "Replay spatial artifact lifecycle values must use a non-empty prefix and a positive day count."
  }

  validation {
    condition     = trim(var.storage.replay_viewer_artifacts.prefix, "/") != ""
    error_message = "Replay viewer artifact prefix must not be empty."
  }

  validation {
    condition = var.storage.replay_viewer_artifacts.glacier_instant_days == null ? true : (
      var.storage.replay_viewer_artifacts.glacier_instant_days >= 1 &&
      floor(var.storage.replay_viewer_artifacts.glacier_instant_days) == var.storage.replay_viewer_artifacts.glacier_instant_days &&
      can(regex("^[a-zA-Z0-9_./-]+$", var.storage.replay_viewer_artifacts.prefix))
    )
    error_message = "Viewer tiering needs a positive whole number of days and a literal viewer prefix."
  }

  validation {
    condition = (
      trim(var.storage.heatmap_rollup_artifacts.prefix, "/") != "" &&
      var.storage.heatmap_rollup_artifacts.superseded_expiration_days > 0 &&
      var.storage.heatmap_rollup_artifacts.noncurrent_version_expiration_days > 0
    )
    error_message = "Heatmap rollup artifact lifecycle values must use a non-empty prefix and positive day counts."
  }

  validation {
    condition = (
      trim(var.storage.region_stat_rollup_artifacts.prefix, "/") != "" &&
      var.storage.region_stat_rollup_artifacts.superseded_expiration_days > 0 &&
      var.storage.region_stat_rollup_artifacts.noncurrent_version_expiration_days > 0
    )
    error_message = "Region-stat rollup artifact lifecycle values must use a non-empty prefix and positive day counts."
  }
}

variable "pipelines" {
  description = "Upload notification and processing queue configuration keyed by stable upload type."
  type = map(object({
    unprocessed_prefix          = string
    additional_source_prefixes  = optional(list(string), [])
    processed_prefix            = optional(string)
    failed_prefix               = optional(string)
    preserve_source_versions    = optional(bool, false)
    preserve_processed_versions = optional(bool, false)
    visibility_timeout_seconds  = optional(number, 300)
    message_retention_seconds   = optional(number, 604800)
    receive_wait_time_seconds   = optional(number, 20)
    max_receive_count           = optional(number, 4)
  }))
  default = {
    maps = {
      unprocessed_prefix         = "maps/unprocessed/"
      processed_prefix           = "maps/processed/"
      failed_prefix              = "maps/failed/"
      visibility_timeout_seconds = 900
    }
    replays = {
      unprocessed_prefix = "replays/unprocessed/"
      processed_prefix   = "replays/processed/"
      failed_prefix      = "replays/failed/"
    }
  }

  validation {
    condition = length(var.pipelines) > 0 && alltrue([
      for name, pipeline in var.pipelines :
      trimspace(name) != "" && trim(pipeline.unprocessed_prefix, "/") != "" &&
      alltrue([for prefix in pipeline.additional_source_prefixes : trim(prefix, "/") != ""]) &&
      (length(pipeline.additional_source_prefixes) == 0 || pipeline.preserve_source_versions)
    ])
    error_message = "pipelines must contain at least one non-empty key and unprocessed prefix."
  }

  validation {
    condition = alltrue([
      for pipeline in values(var.pipelines) :
      pipeline.visibility_timeout_seconds > 0 &&
      pipeline.message_retention_seconds > 0 &&
      pipeline.receive_wait_time_seconds >= 0 &&
      pipeline.max_receive_count > 0
    ])
    error_message = "Pipeline queue timeouts and max_receive_count must be valid positive values."
  }
}

variable "observability" {
  description = "Processing queue age and dead-letter queue alarm configuration."
  type = object({
    enabled                     = optional(bool, false)
    queue_age_threshold_seconds = optional(map(number), {})
  })
  default = {}

  validation {
    condition = alltrue([
      for threshold in values(var.observability.queue_age_threshold_seconds) :
      threshold > 0
    ])
    error_message = "observability.queue_age_threshold_seconds values must be positive."
  }
}

variable "cdn" {
  description = "Asset CDN provisioning configuration. Keep enabled after setup; use asset_delivery_mode for switching. Private keys are externally managed in Parameter Store."
  type = object({
    enabled                    = optional(bool, true)
    original_film_downloads    = optional(bool, false)
    domain_name                = optional(string)
    hosted_zone_id             = optional(string)
    hosted_zone_key            = optional(string)
    certificate_arn            = optional(string)
    create_certificate         = optional(bool, true)
    create_dns_records         = optional(bool, false)
    create_aaaa_record         = optional(bool, true)
    private_key_parameter_name = optional(string)
    public_key_parameter_name  = optional(string)
    public_key_name            = optional(string, "s3-upload-key")
    key_group_name             = optional(string, "s3-upload-key-group")
    price_class                = optional(string, "PriceClass_All")
  })
  default = {}

  validation {
    condition     = var.cdn.domain_name == null || trimspace(var.cdn.domain_name) != ""
    error_message = "cdn.domain_name must not be empty when set."
  }

  validation {
    condition     = var.cdn.hosted_zone_key == null || trimspace(var.cdn.hosted_zone_key) != ""
    error_message = "cdn.hosted_zone_key must not be empty when set."
  }

  validation {
    condition     = var.cdn.certificate_arn == null || trimspace(var.cdn.certificate_arn) != ""
    error_message = "cdn.certificate_arn must not be empty when set."
  }

  validation {
    condition     = var.cdn.private_key_parameter_name == null || trimspace(var.cdn.private_key_parameter_name) != ""
    error_message = "cdn.private_key_parameter_name must not be empty when set."
  }
}
