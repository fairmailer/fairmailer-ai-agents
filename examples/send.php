<?php
$ch = curl_init(getenv('EMAIL_API') . '/v1/emails');
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_TIMEOUT => 10,
  CURLOPT_HTTPHEADER => [
    'Authorization: Bearer ' . getenv('EMAIL_KEY'),
    'Content-Type: application/json',
    'Idempotency-Key: order-42-' . bin2hex(random_bytes(8)),
  ],
  CURLOPT_POSTFIELDS => json_encode([
    'from' => getenv('EMAIL_FROM'),
    'to' => getenv('EMAIL_TO'),
    'subject' => 'Receipt for order 42',
    'text' => 'We received your payment.',
  ]),
]);
$res = curl_exec($ch);
echo curl_getinfo($ch, CURLINFO_HTTP_CODE) . " " . $res . "\n";
