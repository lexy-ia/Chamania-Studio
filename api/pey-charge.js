export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const { phone, amount = 1, folio } = req.body;

    if (!phone || phone.length !== 10 || !folio) {
      return res.status(400).json({ error: 'Teléfono a 10 dígitos y folio requeridos' });
    }

    const response = await fetch('https://api.pey.mx/codi/pn', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.PEY_API_KEY}`,
      },
      body: JSON.stringify({
        phoneNumber: phone,
        amount: Number(amount),
        concept: `Anticipo Chamania ${folio}`,
        reference: folio.replace(/[^a-zA-Z0-9]/g, '').slice(0, 7),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Error al crear cobro en Pey', details: data });
    }

    return res.status(200).json({ ok: true, folio, pey: data });
  } catch (err) {
    return res.status(500).json({ error: 'Error interno conectando con Pey', details: err.message });
  }
}
