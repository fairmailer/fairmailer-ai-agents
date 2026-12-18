# Migrating from Resend

FairMailer accepts Resend-style payloads, so most call sites change only the URL and the key. Do the swap, then walk the differences below before deleting the old code.

## The swap

```ts
// Before
fetch("https://api.resend.com/emails", { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` } /* … */ });
// After
fetch("https://fairmailer.com/v1/emails", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.FAIRMAILER_API_KEY}`, // ce_live_… or ce_test_…
    "Content-Type": "application/json",
    "Idempotency-Key": `order-${orderId}`,
  },
  body: JSON.stringify({
    from: "Receipts <orders@yourdomain.com>",
    to: ["customer@example.com"],
    subject: "Receipt #42",
    html: "<p>Thanks for your order.</p>",
    tags: [{ name: "type", value: "receipt" }], // an object also works
  }),
});
```

## Checklist

1. **Verify the sender domain** in FairMailer (domains.md). Resend's DNS records do not carry over. Keep Resend's records until the cut-over is done, then remove them.
2. **Recipients**: Resend allows several addresses in `to`. FairMailer takes **one** `to` address (a string or a 1-element array). Move the others to `cc` or `bcc` (10 in total), or send separate emails with `send_batch`.
3. **Fields that match**: `from`, `to`, `cc`, `bcc`, `subject`, `html`, `text`, `reply_to`, `tags` (array or object) and base64 `attachments`.
4. **Fields not in the FairMailer API**: custom `headers`, `react` rendering and attachments by URL. Render React Email to an HTML string yourself, then send it as `html`. Check the OpenAPI document before relying on any other field.
5. **Templates**: FairMailer hosted templates use `{{variable}}` and are HTML-escaped. Recreate them with `POST /v1/templates` and send with `template_id` and `variables`.
6. **Idempotency**: the `Idempotency-Key` header works the same way and is valid for 24 hours. Add it everywhere.
7. **Webhooks**: Resend signs with Svix. FairMailer sends `webhook-id`, `webhook-timestamp` and `webhook-signature`, and the signature is the **hex HMAC-SHA256** of `id.timestamp.body`. Do **not** reuse a Svix verifier. Use the `fairmailer` SDK's `verifyWebhook` or the code in webhooks.md. Event types are named `email.<status>`; map handlers to FairMailer's statuses (`delivered`, `bounced`, `complained`, …).
8. **Responses**: a send returns `202` with the email `id` and `status: queued`. Read events for the outcome.
9. **Test first** with a `ce_test_` key. It always simulates delivery. The sandbox accepts the account email or `@simulator.amazonses.com` recipients.
10. **Cut over** one email type at a time. Compare delivered and bounced counts for a day before moving the next.
