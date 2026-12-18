// Send one receipt, retrying safely. Node 20.3 or newer, no dependencies.
// Needs EMAIL_API, EMAIL_KEY, EMAIL_FROM and EMAIL_TO.
const { EMAIL_API, EMAIL_KEY, EMAIL_FROM, EMAIL_TO } = process.env;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function send(message, idempotencyKey) {
  for (let attempt = 0; ; attempt++) {
    let response;
    try {
      response = await fetch(`${EMAIL_API}/v1/emails`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${EMAIL_KEY}`,
          "Content-Type": "application/json",
          // The same key on every retry, so one order never sends twice.
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      if (attempt === 3) throw error;
      await sleep(500 * 2 ** attempt);
      continue;
    }
    if (response.status === 202) return response.json();
    const retryable = response.status === 429 || response.status >= 500;
    const wait = Number(response.headers.get("retry-after")) || 2 ** attempt;
    if (!retryable || wait > 60 || attempt === 3) {
      const { error } = await response.json();
      throw new Error(`${response.status} ${error.code}: ${error.message}`);
    }
    await sleep(wait * 1000);
  }
}

const accepted = await send(
  {
    from: EMAIL_FROM,
    to: EMAIL_TO,
    subject: "Receipt",
    text: "We received your payment.",
  },
  process.env.ORDER_ID ?? "receipt-43",
);
console.log(accepted.id, accepted.status);
