import json, os, urllib.request, uuid

payload = json.dumps({
    "from": os.environ["EMAIL_FROM"],
    "to": os.environ["EMAIL_TO"],
    "subject": "Receipt for order 42",
    "text": "We received your payment.",
}).encode()

req = urllib.request.Request(
    f"{os.environ['EMAIL_API']}/v1/emails",
    data=payload,
    headers={
        "Authorization": f"Bearer {os.environ['EMAIL_KEY']}",
        "Content-Type": "application/json",
        "Idempotency-Key": f"order-42-{uuid.uuid4()}",
    },
)
with urllib.request.urlopen(req, timeout=10) as res:
    print(res.status, res.read().decode())
