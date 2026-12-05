global.paidFolios = global.paidFolios || new Map();

export default async function handler(req, res) {
  const { folio } = req.query;
  if (!folio) return res.status(400).json({ error: 'Falta el parámetro folio' });

  const record = global.paidFolios.get(folio.toUpperCase());

  if (record && record.status === 'PAID') {
    return res.status(200).json(record);
  }

  return res.status(200).json({ status: 'PENDING' });
}
