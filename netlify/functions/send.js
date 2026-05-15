exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const { name, contact, message } = JSON.parse(event.body);

  const BOT_TOKEN = process.env.BOT_TOKEN;
  const CHAT_ID = process.env.CHAT_ID;

  const ip = event.headers['x-forwarded-for'] || event.headers['client-ip'] || 'неизвестен';

  const text = `📩 Новая заявка с портфолио!\n\n👤 Имя: ${name}\n📬 Контакт: ${contact}\n💬 Задача: ${message}\n🌐 IP: ${ip}`;

  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT_ID, text })
  });

  return { statusCode: 200, body: 'ok' };
};