import QRCode from 'qrcode';

const PEY_CODI_PN_ENDPOINT = 'https://api.pey.mx/codi/pn';
const PEY_CODI_QR_ENDPOINT = 'https://api.pey.mx/codi/qr';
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

async function resolveQrDataUrl(peyData) {
  const candidates = [
    peyData?.qrCode,
    peyData?.image,
    peyData?.qrImage,
    peyData?.data?.qrCode,
    peyData?.data?.image,
    peyData?.data?.qrImage,
  ].filter((v) => typeof v === 'string' && v.trim());

  const qrStringCandidate = [
    peyData?.qrString,
    peyData?.data?.qrString,
    peyData?.cadenaCodi,
    peyData?.qr,
  ].find((v) => typeof v === 'string' && v.trim());

  for (const raw of candidates) {
    const val = raw.trim();
    if (val.startsWith('data:image/') || val.startsWith('https://') || val.startsWith('http://')) {
      return { qrImage: val, qrString: qrStringCandidate || null };
    }
    // Base64 PNG typically starts with iVBOR and has no JSON braces or whitespace
    if (/^[A-Za-z0-9+/=]{64,}$/.test(val) && !val.startsWith('{')) {
      return { qrImage: `data:image/png;base64,${val}`, qrString: qrStringCandidate || null };
    }
    // Otherwise it may actually be the raw CoDi string payload
    const generated = await QRCode.toDataURL(val, {
      width: 320,
      margin: 2,
      color: { dark: '#1C1917', light: '#FFFFFF' },
    });
    return { qrImage: generated, qrString: val };
  }

  if (qrStringCandidate) {
    const val = qrStringCandidate.trim();
    const generated = await QRCode.toDataURL(val, {
      width: 320,
      margin: 2,
      color: { dark: '#1C1917', light: '#FFFFFF' },
    });
    return { qrImage: generated, qrString: val };
  }

  return { qrImage: null, qrString: null };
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
    const paymentMethod = req.body?.paymentMethod === 'qr' ? 'qr' : 'push';

    let cleanPhone = '';
    if (paymentMethod === 'push') {
      const rawPhone = req.body?.phoneNumber ?? req.body?.phone ?? '';
      cleanPhone = String(rawPhone).replace(/\D/g, '');
      if (!/^\d{10}$/.test(cleanPhone)) {
        return res.status(400).json({
          error: 'Ingresa un número celular válido de 10 dígitos en México.',
        });
      }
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

    const targetEndpoint = paymentMethod === 'qr' ? PEY_CODI_QR_ENDPOINT : PEY_CODI_PN_ENDPOINT;
    const requestPayload =
      paymentMethod === 'qr'
        ? {
            amount: PROTOTYPE_AMOUNT_MXN,
            concept,
            expiration: 600,
            generateImage: true,
            ...(bankAccountId ? { bankAccountId } : {}),
          }
        : {
            phoneNumber: cleanPhone,
            amount: PROTOTYPE_AMOUNT_MXN,
            concept,
            expiration: 360,
            ...(bankAccountId ? { bankAccountId } : {}),
          };

    const peyResponse = await fetch(targetEndpoint, {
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

    let qrImage = null;
    let qrString = null;
    if (paymentMethod === 'qr') {
      const resolved = await resolveQrDataUrl(peyData);
      qrImage = resolved.qrImage;
      qrString = resolved.qrString;
      if (!qrImage) {
        return res.status(502).json({
          error: 'Pey generó la transacción pero no devolvió el código QR CoDi.',
          details: peyData,
        });
      }
    }

    return res.status(peyResponse.status === 201 ? 201 : 200).json({
      ok: true,
      method: paymentMethod,
      folio,
      amount: PROTOTYPE_AMOUNT_MXN,
      transactionId,
      status,
      qrImage,
      qrString,
      pey: peyData,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return res.status(502).json({
      error: `Error de conexión con la API de Pey: ${message}`,
    });
  }
}
