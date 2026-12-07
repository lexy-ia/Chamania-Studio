import crypto from 'node:crypto';

// Almacén temporal en memoria (para producción/demo larga conectamos Upstash Redis en Vercel Storage)
global.paidFolios = global.paidFolios || new Map();
global.processedTxns = global.processedTxns || new Set();

function verifyStandardWebhook(rawBody, headers, secret) {
  const webhookId = headers['webhook-id'];
  const webhookTimestamp = headers['webhook-timestamp'];
  const webhookSignature = headers['webhook-signature'];

  if (!webhookId || !webhookTimestamp || !webhookSignature) return false;

  const tsNum = Number(webhookTimestamp);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > 300) return false;

  const secretKey = secret.startsWith('whsec_') ? secret.slice(6) : secret;
  const keyBytes = Buffer.from(secretKey, 'base64');
  const expectedSig = crypto
    .createHmac('sha256', keyBytes)
    .update(`${webhookId}.${webhookTimestamp}.${rawBody}`, 'utf8')
    .digest('base64');

  const candidates = String(webhookSignature)
    .split(' ')
    .map((part) => part.split(',')[1] || '');

  return candidates.some((candidate) => {
    if (!candidate) return false;
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const webhookSecret = process.env.PEY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return res.status(503).json({ error: 'PEY_WEBHOOK_SECRET no configurado' });
    }

    const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
    if (!verifyStandardWebhook(rawBody, req.headers, webhookSecret)) {
      return res.status(401).json({ error: 'Firma de webhook inválida' });
    }

    const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { transactionId, concept, amount, type, metadata } = event;

    if (transactionId && global.processedTxns.has(transactionId)) {
      return res.status(200).json({ received: true, duplicate: true });
    }

    if (type === 'codi.pn.payment_received' || type === 'codi.qr.payment_received') {
      if (transactionId) global.processedTxns.add(transactionId);

      const metaFolio = metadata?.externalMetadata?.folio || metadata?.folio;
      const match = concept?.match(/CHM-[A-Z0-9-]+/i);
      const folio = (metaFolio || (match ? match[0] : 'ULTIMO')).toUpperCase();

      global.paidFolios.set(folio, {
        status: 'PAID',
        transactionId,
        amount,
        paidAt: new Date().toISOString(),
      });
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    return res.status(500).json({ error: 'Error procesando webhook', details: err.message });
  }
}
