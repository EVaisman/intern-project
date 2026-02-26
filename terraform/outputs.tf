output "sqs_aggregation_dlq_monitor_id" {
  description = "ID of the SQS Aggregation DLQ monitor"
  value       = datadog_monitor.sqs_aggregation_dlq_enrichment_failures.id
}
