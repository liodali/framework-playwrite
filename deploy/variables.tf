variable "endpoint" {
  description = "Openship API base URL."
  type        = string
}

variable "organization_id" {
  description = "Organization that owns the project."
  type        = string
}

variable "server_id" {
  description = "Connected server the project deploys to."
  type        = string
}

variable "project_id" {
  description = "Id of the framework-playwrite project."
  type        = string
}

variable "image" {
  description = "Full image reference with an immutable tag (CI uses the commit SHA)."
  type        = string
}

variable "hostname" {
  description = "Public hostname of the playgrounds."
  type        = string
  default     = "playwrite.op.dev.kahuna.adetify.com"
}
