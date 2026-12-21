mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = { account_id = "283279960672" }
  }
  mock_data "aws_partition" {
    defaults = { partition = "aws" }
  }
  mock_data "aws_iam_policy_document" {
    defaults = { json = "{\"Version\":\"2012-10-17\",\"Statement\":[]}" }
  }
}

mock_provider "aws" {
  alias = "us_east_1"
}

variables {
  environment = "dev"
  deployment = {
    github = {
      repository = "Mintograde/halospawns-svelte"
      oidc       = { create_provider = true }
    }
  }
  dns = {
    domain_name = "dev.halospawns.com"
    hosted_zone = { id = "Z123456789" }
    certificate = { arn = "arn:aws:acm:us-east-1:283279960672:certificate/00000000-0000-0000-0000-000000000000" }
  }
}

run "no_proxy_by_default" {
  command = plan
  assert {
    condition     = length(aws_route53_record.posthog_proxy) == 0
    error_message = "The proxy must be opt-in per environment."
  }
}

run "proxy_in_site_zone" {
  command = plan
  variables {
    dns = merge(var.dns, {
      posthog_proxy = { label = "e", target = "example.cf-prod-us-proxy.proxyhog.com." }
    })
  }
  assert {
    condition = (
      aws_route53_record.posthog_proxy[0].zone_id == var.dns.hosted_zone.id &&
      aws_route53_record.posthog_proxy[0].name == "e.dev.halospawns.com" &&
      aws_route53_record.posthog_proxy[0].type == "CNAME" &&
      one(aws_route53_record.posthog_proxy[0].records) == var.dns.posthog_proxy.target
    )
    error_message = "Only the dedicated analytics hostname should point at PostHog."
  }
}

run "reject_unrelated_target" {
  command = plan
  variables {
    dns = merge(var.dns, {
      posthog_proxy = { label = "e", target = "example.cf-prod-us-proxy.proxyhog.com.example.org" }
    })
  }
  expect_failures = [var.dns]
}
