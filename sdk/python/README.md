# fairmailer (Python SDK)

Official zero-dependency Python SDK (Python 3.9+) for [FairMailer](https://fairmailer.com).

## Install

```sh
pip install fairmailer
```

## Quickstart

```python
import os
from fairmailer import FairMailer

mail = FairMailer(os.environ["FAIRMAILER_API_KEY"])

sent = mail.emails.send(
    {
        "from": "Receipts <orders@yourdomain.com>",
        "to": "customer@example.com",
        "subject": "Receipt #42",
        "text": "Thanks for your order.",
        "tags": {"type": "receipt"},
        "attachments": [
            {
                "filename": "receipt.pdf",
                "content": b"%PDF-1.4 ...",
                "content_type": "application/pdf",
            }
        ],
    },
    idempotency_key="receipt-42",
)
print(sent["id"], sent["status"])
```

## Send with a hosted template

```python
mail.templates.create(
    {
        "id": "welcome",
        "name": "Welcome",
        "subject": "Welcome to {{app_name}}, {{name}}",
        "html": "<p>Hi {{name}}, welcome aboard!</p>",
    }
)

mail.emails.send(
    {
        "from": "App <hello@yourdomain.com>",
        "to": "user@example.com",
        "template_id": "welcome",
        "variables": {"app_name": "Acme", "name": "Alex"},
    }
)
```

## Batch send & webhook verification

```python
from fairmailer import verify_webhook

mail.emails.send_batch([
    {"from": "hello@yourdomain.com", "to": "a@example.com", "subject": "Hi A", "text": "Hello A"},
    {"from": "hello@yourdomain.com", "to": "b@example.com", "subject": "Hi B", "text": "Hello B"},
])

valid = verify_webhook(os.environ["WEBHOOK_SECRET"], request.headers, raw_body)
```
