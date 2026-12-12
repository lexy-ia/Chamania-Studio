const PEY_CODI_ENDPOINT = 'https://api.pey.mx/codi/pn';
const PROTOTYPE_AMOUNT_MXN = 1;

global.paidFolios = global.paidFolios || new Map();

function extractPeyError(payload, rawText, fallbackStatus) {
  if (payload && typeof payload === 'object') {
    if (typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message.trim();
    }
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error.trim();
    }
    if (Array.isArray(payload.message) && payload.message.length > 0) {
      return payload.message.map((item) => String(item)).join(', ');
    }
    if (typeof payload.details === 'string' && payload.details.trim()) {
      return payload.details.trim();
    }
  }
  if (typeof rawText === 'string' && rawText.trim()) {
    return rawText.trim().slice(0, 300);
  }
  return `Pey respondió con error HTTP ${fallbackStatus}.`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Usa POST.' });
  }

  const peyApiKey = process.env.PEY_API_KEY
    ?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
  if (!peyApiKey) {
    return res.status(503).json({
      error: 'PEY_API_KEY no está configurada en las variables de entorno del servidor.',
    });
  }

  try {
    const rawPhone = req.body?.phoneNumber ?? req.body?.phone ?? '';
    const cleanPhone = String(rawPhone).replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        error: 'Ingresa un número celular válido de 10 dígitos en México.',
      });
    }

    const rawAmount = req.body?.amount ?? PROTOTYPE_AMOUNT_MXN;
    const parsedAmount = Number(rawAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount !== PROTOTYPE_AMOUNT_MXN) {
      return res.status(400).json({
        error: 'El monto autorizado para activar el prototipo es de $1.00 MXN.',
      });
    }

    const rawFolio = typeof req.body?.folio === 'string' ? req.body.folio.trim().toUpperCase() : '';
    const folio = /^[A-Z0-9-]{4,32}$/.test(rawFolio) ? rawFolio : `CHM-${Date.now()}`;

    const concept = `Anticipo Chamania ${folio}`.slice(0, 40);
    const bankAccountId = process.env.PEY_BANK_ACCOUNT_ID?.trim();
    const requestPayload = {
      phoneNumber: cleanPhone,
      amount: PROTOTYPE_AMOUNT_MXN,
      concept,
      expiration: 360,
      ...(bankAccountId ? { bankAccountId } : {}),
    };

    const peyResponse = await fetch(PEY_CODI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${peyApiKey}`,
      },
      body: JSON.stringify(requestPayload),
      signal: AbortSignal.timeout(15000),
    });

    const rawText = await peyResponse.text();
    let peyData = {};
    try {
      peyData = rawText ? JSON.parse(rawText) : {};
    } catch {
      peyData = {};
    }

    if (!peyResponse.ok) {
      const exactMessage = extractPeyError(peyData, rawText, peyResponse.status);
      return res.status(peyResponse.status).json({
        error: exactMessage,
        statusCode: peyResponse.status,
        details: peyData,
      });
    }

    const transactionId =
      (typeof peyData?.transactionId === 'string' && peyData.transactionId.trim()) ||
      (typeof peyData?.id === 'string' && peyData.id.trim()) ||
      (typeof peyData?.data?.transactionId === 'string' && peyData.data.transactionId.trim()) ||
      (typeof peyData?.data?.id === 'string' && peyData.data.id.trim()) ||
      null;

    if (!transactionId) {
      return res.status(502).json({
        error: 'Pey respondió correctamente pero no devolvió un ID de transacción.',
        details: peyData,
      });
    }

    const status =
      (typeof peyData?.status === 'string' && peyData.status.trim()) ||
      (typeof peyData?.data?.status === 'string' && peyData.data.status.trim()) ||
      'PENDING';

    return res.status(peyResponse.status === 201 ? 201 : 200).json({
      ok: true,
      folio,
      amount: PROTOTYPE_AMOUNT_MXN,
      transactionId,
      status,
      pey: peyData,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return res.status(502).json({
      error: `Error de conexión con la API de Pey: ${message}`,
    });
  }
}
