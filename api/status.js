const postgres = require('postgres');
const sql = postgres(process.env.DATABASE_URL, { prepare: false });

module.exports = async (req, res) => {
  const sessionId = req.query.id; // Called as /api/status?id=sess_123

  try {
    const [session] = await sql`SELECT status FROM sessions WHERE id = ${sessionId}`;
    if (!session) return res.status(404).json({ ok: false });
    res.status(200).json({ ok: true, status: session.status });
  } catch (err) {
    res.status(500).json({ ok: false });
  }
};
