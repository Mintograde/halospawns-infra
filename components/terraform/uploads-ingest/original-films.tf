locals {
  original_film_downloads = var.cdn.enabled && var.cdn.original_film_downloads
}

resource "aws_cloudfront_function" "original_film_attachment" {
  count   = local.original_film_downloads ? 1 : 0
  name    = "${var.project}-${var.environment}-original-film-attachment"
  runtime = "cloudfront-js-2.0"
  comment = "Download an original film with a safe filename and remove upload metadata."
  publish = true
  code    = replace(file("${path.module}/original-film-attachment.js"), "\r\n", "\n")
}

# The public asset distribution has no origin grant for film uploads.
resource "aws_cloudfront_distribution" "original_films" {
  count           = local.original_film_downloads ? 1 : 0
  enabled         = true
  is_ipv6_enabled = true
  price_class     = var.cdn.price_class
  comment         = "Signed original H1 films for ${var.project}-${var.environment}"

  origin {
    domain_name              = module.uploads_bucket.bucket_regional_domain_name
    origin_id                = "original-films"
    origin_access_control_id = aws_cloudfront_origin_access_control.uploads_oac[0].id
  }

  default_cache_behavior {
    target_origin_id       = "original-films"
    viewer_protocol_policy = "https-only"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = aws_cloudfront_cache_policy.assets["immutable"].id
    trusted_key_groups     = [aws_cloudfront_key_group.main[0].id]
    compress               = false
    function_association {
      event_type   = "viewer-response"
      function_arn = aws_cloudfront_function.original_film_attachment[0].arn
    }
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
  viewer_certificate {
    cloudfront_default_certificate = true
  }
}
