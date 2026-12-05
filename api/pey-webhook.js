import crypto from 'crypto';

// Almacén temporal en memoria (para producción/demo larga conectamos Upstash Redis en Vercel Storage)
global.paidFolios = global.paidFolios || new Map();
global.processedTxns = global.processedTxns || new Set();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const event = req.body;
    const { transactionId, concept, amount, type } = event;

    // 1. Idempotencia: evitar procesar dos veces el mismo pago (regla clave del hackatón)
    if (transactionId && global.processedTxns.has(transactionId)) {
      return res.status(200).json({ received: true, duplicate: true });
    }

    // 2. Validar evento de pago recibido
    if (type === 'codi.pn.payment_received' || type === 'codi.qr.payment_received') {
      if (transactionId) global.processedTxns.add(transactionId);

      // Extraer el folio del concepto ("Anticipo Chamania CHM-1234")
      const match = concept?.match(/CHM-[A-Z0-9-]+/i);
      const folio = match ? match[0].toUpperCase() : 'ULTIMO';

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
