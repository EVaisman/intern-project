variable "datadog_api_key" {
  description = "Datadog API key"
  type        = string
  sensitive   = true
}

variable "datadog_app_key" {
  description = "Datadog Application key"
  type        = string
  sensitive   = true
}

variable "datadog_api_url" {
  description = "Datadog API URL (e.g. https://api.us5.datadoghq.com/ for US5 site)"
  type        = string
  default     = "https://api.us5.datadoghq.com/"
}

variable "notification_channel" {
  description = "Default Slack notification channel for alerts"
  type        = string
  default     = "@slack-infrastructure-alerts"
}

variable "environment" {
  description = "Environment tag (e.g. production, staging)"
  type        = string
  default     = "production"
}

variable "tags" {
  description = "Common tags to apply to all monitors"
  type        = list(string)
  default     = ["managed-by:terraform", "team:infrastructure"]
}
