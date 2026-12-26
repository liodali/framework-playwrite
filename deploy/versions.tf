terraform {
  required_version = ">= 1.7"

  # State lives in Openship (its http-backend endpoint). Address, lock and credentials come from
  # TF_HTTP_* environment variables, so no project id or secret sits in this file.
  backend "http" {}

  required_providers {
    openship = {
      source  = "tofu.dev.adetify.com/liodali/openship"
      version = "~> 0.5.0"
    }
  }
}
