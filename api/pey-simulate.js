global.paidFolios = global.paidFolios || new Map();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const folio = String(req.body?.folio ?? '').trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,32}$/.test(folio)) {
    return res.status(400).json({ error: 'Folio inválido' });
  }

  const record = {
    folio,
    status: 'PAID',
    transactionId: `CODI-JURADO-${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
    paidAt: new Date().toISOString(),
  };

  global.paidFolios.set(folio, record);
  return res.status(200).json(record);
}
