// Send one receipt from TypeScript. Node 22.18 or newer runs this file as is.
// Needs EMAIL_API, EMAIL_KEY, EMAIL_FROM and EMAIL_TO.
type Message = {
  from: string;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  reply_to?: string;
};
type Accepted = { id: string; status: "queued" };
type ApiError = {
  error: { code: string; message: string; request_id: string };
};

async function send(
  message: Message,
  idempotencyKey: string,
): Promise<Accepted> {
  const response = await fetch(`${process.env.EMAIL_API}/v1/emails`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.EMAIL_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status !== 202) {
    const { error } = (await response.json()) as ApiError;
    throw new Error(`${response.status} ${error.code}: ${error.message}`);
  }
  return (await response.json()) as Accepted;
}

const accepted = await send(
  {
    from: process.env.EMAIL_FROM ?? "",
    to: process.env.EMAIL_TO ?? "",
    subject: "Receipt",
    text: "We received your payment.",
  },
  process.env.ORDER_ID ?? "receipt-44",
);
console.log(accepted.id, accepted.status);
