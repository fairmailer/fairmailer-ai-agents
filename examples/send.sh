#!/usr/bin/env bash
# Send one receipt and read its status.
# Needs EMAIL_API, EMAIL_KEY, EMAIL_FROM and EMAIL_TO.
set -euo pipefail

response=$(curl --silent --show-error --fail-with-body --max-time 15 "$EMAIL_API/v1/emails" \
  -H "Authorization: Bearer $EMAIL_KEY" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: ${ORDER_ID:-receipt-42}" \
  -d "{\"from\":\"$EMAIL_FROM\",\"to\":\"$EMAIL_TO\",\"subject\":\"Receipt\",\"text\":\"We received your payment.\"}")
echo "$response"

id=$(printf '%s' "$response" | sed -E 's/.*"id":"([^"]+)".*/\1/')
curl --silent --show-error --fail-with-body --max-time 15 "$EMAIL_API/v1/emails/$id" \
  -H "Authorization: Bearer $EMAIL_KEY"
echo
