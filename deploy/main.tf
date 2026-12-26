# Framework Playwrite on Openship: one project, one public service.
# The hostname resolves through the wildcard record of the zone; nothing here manages DNS.

provider "openship" {
  endpoint        = var.endpoint
  organization_id = var.organization_id
  # The token is read from OPENSHIP_TOKEN, never stored.
}

data "openship_server" "target" {
  id = var.server_id
}

# The project is created once by hand: its own state is stored in it.
import {
  to = openship_project.playwrite
  id = var.project_id
}

resource "openship_project" "playwrite" {
  name      = "framework-playwrite"
  server_id = data.openship_server.target.id
}

resource "openship_service" "web" {
  project_id = openship_project.playwrite.id
  name       = "web"
  image      = var.image
  ports      = ["18020:3000"] # loopback, for checks from the server

  custom_domain = var.hostname
  exposed_port  = 3000

  readiness {
    enabled         = true
    path            = "/healthz"
    port            = 3000
    timeout_seconds = 120
    on_failure      = "fail"
  }
}
