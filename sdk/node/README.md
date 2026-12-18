# fairmailer

Official zero-dependency Node.js & TypeScript SDK for the [FairMailer](https://fairmailer.com) transactional email API (Node 20.3+).

## Quickstart

```ts
import { FairMailer } from "fairmailer";

const mail = new FairMailer(process.env.FAIRMAILER_API_KEY);

const sent = await mail.emails.send(
  {
    from: "Receipts <orders@yourdomain.com>",
    to: ["customer@example.com"],
    cc: ["accounting@yourdomain.com"],
    subject: "Receipt #42",
    text: "Thanks for your order.",
    tags: { type: "receipt", env: "prod" },
    attachments: [
      {
        filename: "receipt-42.pdf",
        content: Buffer.from("%PDF-1.4 ..."),
        content_type: "application/pdf",
      },
    ],
  },
  { idempotencyKey: "receipt-42" },
);

console.log(sent.id, sent.status);
```

## Hosted templates, batch & suppressions

```ts
await mail.templates.create({
  id: "welcome",
  name: "Welcome",
  subject: "Welcome to {{app_name}}, {{name}}",
  html: "<p>Hi {{name}}, welcome aboard!</p>",
});

await mail.emails.send({
  from: "App <hello@yourdomain.com>",
  to: "user@example.com",
  template_id: "welcome",
  variables: { app_name: "Acme", name: "Alex" },
});

await mail.emails.sendBatch([
  { from: "hello@yourdomain.com", to: "a@example.com", subject: "Hi A", text: "A" },
  { from: "hello@yourdomain.com", to: "b@example.com", subject: "Hi B", text: "B" },
]);

await mail.suppressions.add("bounce@example.com", "manual");
await mail.suppressions.remove("bounce@example.com");
```

## Verify webhooks

```ts
import { verifyWebhook } from "fairmailer";

const valid = verifyWebhook(process.env.WEBHOOK_SECRET!, req.headers, rawBody);
```
