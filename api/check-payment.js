const PEY_TRANSACTION_BASE_URL = 'https://api.pey.mx/transaction';
const PAID_STATUS_SET = new Set([
  'PAID',
  'PAGADO',
  'LIQUIDADO',
  'LIQUIDATED',
  'SETTLED',
  'COMPLETED',
  'APPROVED',
]);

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
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Usa GET o POST.' });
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
    const rawTxId =
      req.method === 'GET'
        ? req.query?.transactionId ?? req.query?.id ?? ''
        : req.body?.transactionId ?? req.body?.id ?? '';
    const transactionId = String(rawTxId).trim();

    if (!/^[A-Za-z0-9_-]{4,80}$/.test(transactionId)) {
      return res.status(400).json({
        error: 'Se requiere un ID de transacción válido para consultar en Pey.',
      });
    }

    const rawFolio =
      req.method === 'GET'
        ? req.query?.folio ?? ''
        : req.body?.folio ?? '';
    const requestFolio = String(rawFolio).trim().toUpperCase();

    const peyResponse = await fetch(
      `${PEY_TRANSACTION_BASE_URL}/${encodeURIComponent(transactionId)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${peyApiKey}`,
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(12000),
      },
    );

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

    const rawStatus =
      (typeof peyData?.status === 'string' && peyData.status.trim()) ||
      (typeof peyData?.data?.status === 'string' && peyData.data.status.trim()) ||
      (typeof peyData?.state === 'string' && peyData.state.trim()) ||
      (peyData?.datePaid || peyData?.paidAt ? 'PAID' : 'PENDING');

    const normalizedStatus = rawStatus.toUpperCase();
    const isPaid =
      PAID_STATUS_SET.has(normalizedStatus) ||
      Boolean(peyData?.datePaid || peyData?.data?.datePaid);

    const resolvedFolio =
      (typeof peyData?.metadata?.externalMetadata?.folio === 'string' &&
        peyData.metadata.externalMetadata.folio.trim().toUpperCase()) ||
      (typeof peyData?.metadata?.folio === 'string' &&
        peyData.metadata.folio.trim().toUpperCase()) ||
      (/^[A-Z0-9-]{4,32}$/.test(requestFolio) ? requestFolio : '');

    if (isPaid && resolvedFolio) {
      global.paidFolios.set(resolvedFolio, {
        folio: resolvedFolio,
        status: 'PAID',
        transactionId,
        paidAt: peyData?.datePaid || peyData?.paidAt || new Date().toISOString(),
      });
    }

    return res.status(200).json({
      ok: true,
      transactionId,
      status: rawStatus,
      normalizedStatus,
      isPaid,
      folio: resolvedFolio || undefined,
      paidAt: peyData?.datePaid ?? peyData?.paidAt ?? null,
      pey: peyData,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return res.status(502).json({
      error: `Error al consultar el estatus en Pey: ${message}`,
    });
  }
}
