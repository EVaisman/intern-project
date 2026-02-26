# -----------------------------------------------------------------------------
# SQS Dead Letter Queue Monitors
# Recreated from existing Datadog monitors (original monitor ID: 17967528)
# -----------------------------------------------------------------------------

resource "datadog_monitor" "sqs_aggregation_dlq_enrichment_failures" {
  name = "[SQS] Aggregation DLQ - Enrichment Processing Failures"
  type = "query alert"

  query = "avg(last_1h):avg:aws.sqs.approximate_number_of_messages_visible{queuename:*aggregation-dlq*} by {queuename,aws_account} >= 1"

  message = <<-EOT
Aggregation enrichment failing. DLQ {{queuename.name}} has {{value}} failed messages.
Aggregation workers process behavioral histograms hourly - failures affect enrichment data quality.

Queue: {{queuename.name}}
Account: {{aws_account.name}}

Respond:
1. Check the aggregation worker Lambda logs for errors
2. Verify ClickHouse connectivity (aggregation reads/writes to ClickHouse)
3. Inspect DLQ messages to identify failing enrichment type
4. Check if the issue is transient (ClickHouse timeout) or systemic

${var.notification_channel}
EOT

  monitor_thresholds {
    critical = 1
  }

  notify_no_data    = false
  renotify_interval = 60
  notify_audit      = false
  include_tags      = true

  tags = concat(var.tags, [
    "service:aggregation",
    "queue-type:dlq",
    "alert-type:sqs",
  ])
}
