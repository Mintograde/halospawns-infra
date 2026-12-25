variable "asset_delivery_mode" {
  description = "Shared stack download mode, also consumed by uploads-ingest."
  type        = string
  default     = "s3"

  validation {
    condition     = contains(["s3", "cloudfront", "cloudfront_signed"], var.asset_delivery_mode)
    error_message = "asset_delivery_mode must be s3, cloudfront, or cloudfront_signed."
  }
}

variable "enabled" {
  description = "Whether to create app API resources."
  type        = bool
  default     = true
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

variable "tags" {
  description = "Additional tags to apply to resources."
  type        = map(string)
  default     = {}
}

variable "dependencies" {
  description = "Remote-state and existing queue dependencies."
  type = object({
    state_bucket = optional(string)
    state_keys = optional(object({
      environment_dns = optional(string)
      frontend_site   = optional(string)
      uploads_ingest  = optional(string)
    }), {})
    queues = optional(object({
      map_rendering                       = optional(string)
      map_rendering_dlq                   = optional(string)
      map_rendering_age_threshold_seconds = optional(number, 300)
      replay_processing                   = optional(string)
      movement_game                       = optional(string)
    }), {})
  })
  default = {}

  validation {
    condition     = var.dependencies.queues.map_rendering_age_threshold_seconds > 0
    error_message = "dependencies.queues.map_rendering_age_threshold_seconds must be positive."
  }
}

variable "domain" {
  description = "App API public URL, custom domain, certificate, and DNS configuration."
  type = object({
    base_url           = optional(string)
    name               = optional(string)
    hosted_zone_id     = optional(string)
    hosted_zone_key    = optional(string)
    certificate_arn    = optional(string)
    create_certificate = optional(bool, true)
    create_dns_records = optional(bool, true)
  })
  default = {}

  validation {
    condition     = var.domain.base_url == null || can(regex("^https?://", trimspace(var.domain.base_url)))
    error_message = "domain.base_url must start with http:// or https:// when set."
  }

  validation {
    condition     = var.domain.hosted_zone_key == null || trimspace(var.domain.hosted_zone_key) != ""
    error_message = "domain.hosted_zone_key must not be empty when set."
  }
}

variable "cors" {
  description = "App API CORS configuration."
  type = object({
    allowed_origins = optional(set(string), [])
  })
  default = {}
}

variable "supabase" {
  description = "Public Supabase identifiers, JWT configuration, and SSM parameter names."
  type = object({
    project_ref = optional(string)
    url         = optional(string)
    jwt = optional(object({
      issuer            = optional(string)
      audience          = optional(string, "authenticated")
      create_authorizer = optional(bool, true)
    }), {})
    parameters = optional(object({
      database_url_name             = optional(string)
      service_role_name             = optional(string)
      create_service_role_parameter = optional(bool, false)
    }), {})
  })

  validation {
    condition = (
      var.supabase.parameters.database_url_name == null ||
      trimspace(var.supabase.parameters.database_url_name) != ""
    )
    error_message = "supabase.parameters.database_url_name must not be empty when set."
  }

  validation {
    condition = (
      var.supabase.parameters.service_role_name == null ||
      trimspace(var.supabase.parameters.service_role_name) != ""
    )
    error_message = "supabase.parameters.service_role_name must not be empty when set."
  }
}

variable "heatmap_response_cache_enabled" {
  description = "Enable private, generation-keyed response snapshots for heatmaps."
  type        = bool
  default     = false
}

variable "player_distribution_cache_enabled" {
  description = "Enable the private, disposable S3 cache for player distributions."
  type        = bool
  default     = false
}

variable "uploads" {
  description = "Uploads bucket prefixes and presigned URL behavior exposed to the app API."
  type = object({
    maps = optional(object({
      upload_prefix                 = optional(string, "maps/unprocessed")
      asset_read_prefix             = optional(string, "maps/processed")
      support_resource_prefix       = optional(string, "maps/support-resources")
      support_resource_auto_approve = optional(bool, false)
    }), {})
    replays = optional(object({
      upload_prefix                      = optional(string, "replays/unprocessed")
      asset_read_prefix                  = optional(string, "replays/processed")
      spatial_artifact_prefix            = optional(string, "replays/derived/spatial")
      viewer_artifact_prefix             = optional(string, "replays/derived/viewer")
      viewer_artifact_serving_mode       = optional(string, "legacy")
      heatmap_rollup_artifact_prefix     = optional(string, "replays/derived/heatmap-rollups")
      region_stat_rollup_artifact_prefix = optional(string, "replays/derived/region-stat-rollups")
    }), {})
    url_ttl_seconds = optional(number, 900)
  })
  default = {}

  validation {
    condition = contains(
      ["legacy", "prefer_viewer", "require_viewer"],
      var.uploads.replays.viewer_artifact_serving_mode,
    )
    error_message = "uploads.replays.viewer_artifact_serving_mode must be legacy, prefer_viewer, or require_viewer."
  }
}

variable "rendering" {
  description = "Map screenshot render-job contract exposed to the app API."
  type = object({
    output_prefix_template = optional(string, "maps/processed/{upload_id}/screenshots/v1/")
    screenshot_ingest_path = optional(string, "/v1/ingest/map-screenshots")
    render_set = optional(object({
      name    = optional(string, "default-map-screenshots")
      version = optional(number, 1)
    }), {})
  })
  default = {}

  validation {
    condition     = startswith(var.rendering.screenshot_ingest_path, "/")
    error_message = "rendering.screenshot_ingest_path must start with '/'."
  }
}

variable "observability" {
  description = "App API dashboard, saved queries, alerts, and X-Ray tracing configuration. Alert subscriptions are optional and keyed by a stable subscription name."
  type = object({
    enabled                = optional(bool, false)
    additional_alarm_names = optional(set(string), [])
    alert_subscriptions = optional(map(object({
      protocol = string
      endpoint = string
    })), {})
  })
  default = {}

  validation {
    condition = alltrue([
      for name, subscription in var.observability.alert_subscriptions :
      trimspace(name) != "" && trimspace(subscription.protocol) != "" && trimspace(subscription.endpoint) != ""
    ])
    error_message = "observability.alert_subscriptions keys, protocols, and endpoints must be non-empty."
  }

  validation {
    condition = alltrue([
      for alarm_name in var.observability.additional_alarm_names :
      trimspace(alarm_name) != ""
    ])
    error_message = "observability.additional_alarm_names values must be non-empty."
  }
}

variable "release" {
  description = "App Lambda runtime, artifact publishing, updater, and GitHub OIDC configuration."
  type = object({
    artifact_prefix = optional(string, "releases/")
    retention = optional(object({
      expiration_days                    = optional(number, 90)
      noncurrent_version_expiration_days = optional(number, 30)
      abort_incomplete_multipart_days    = optional(number, 7)
    }), {})
    lambda = optional(object({
      runtime         = optional(string, "python3.12")
      handler         = optional(string, "halospawns_api.lambda_handler.handler")
      memory_mb       = optional(number, 512)
      timeout_seconds = optional(number, 30)
      alias_name      = optional(string, "live")
    }), {})
    updater_reserved_concurrent_executions = optional(number)
    promote_configuration                  = optional(bool, false)
    github = object({
      repository  = string
      environment = optional(string)
      branch      = optional(string, "main")
      subject     = optional(string)
      oidc = optional(object({
        provider_arn    = optional(string)
        create_provider = optional(bool, false)
        thumbprint_list = optional(list(string), ["6938fd4d98bab03faadb97b34396831e3780aea1"])
      }), {})
    })
  })

  validation {
    condition     = !var.release.promote_configuration || var.release.updater_reserved_concurrent_executions == 1
    error_message = "Configuration promotion requires updater_reserved_concurrent_executions = 1."
  }

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.release.github.repository))
    error_message = "release.github.repository must be in owner/name form."
  }

  validation {
    condition = (
      var.release.retention.expiration_days > 0 &&
      var.release.retention.noncurrent_version_expiration_days > 0 &&
      var.release.retention.abort_incomplete_multipart_days > 0
    )
    error_message = "Release artifact lifecycle values must use positive day counts."
  }
}

variable "trusted_services" {
  description = "Trusted HMAC client SSM parameter names and request timestamp tolerance."
  type = object({
    parameter_names             = optional(map(string), {})
    timestamp_tolerance_seconds = optional(number)
  })
  default = {}

  validation {
    condition = alltrue([
      for client, parameter_name in var.trusted_services.parameter_names :
      trimspace(client) != "" && trimspace(parameter_name) != ""
    ])
    error_message = "trusted_services.parameter_names keys and values must be non-empty."
  }

  validation {
    condition     = var.trusted_services.timestamp_tolerance_seconds == null || var.trusted_services.timestamp_tolerance_seconds > 0
    error_message = "trusted_services.timestamp_tolerance_seconds must be positive when set."
  }
}
