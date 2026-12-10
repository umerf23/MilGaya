// Vercel Serverless Function: POST /api/notify
// Sends instant email alerts via Resend API (server-side only).

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { to, subject, message, itemTitle, actionUrl } = req.body || {};
  if (!to || !subject || !message) {
    return res.status(400).json({ error: "Missing required email fields." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ sent: false, skipped: true });
  }

  const from = process.env.NOTIFY_FROM_EMAIL || "MilGaya <onboarding@resend.dev>";

  const html = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; background:#FAF8F4; padding:24px; color:#34312E;">
      <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1px solid #E7E1D8; border-radius:12px; padding:24px;">
        <p style="font-size:12px; letter-spacing:0.05em; text-transform:uppercase; color:#A35F3E; margin:0 0 8px;">MilGaya Alert</p>
        <h2 style="margin:0 0 12px; font-size:20px; color:#34312E;">${itemTitle || subject}</h2>
        <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#6B6159;">${message}</p>
        ${
          actionUrl
            ? `<a href="${actionUrl}" style="display:inline-block; background:#A35F3E; color:#FFFFFF; text-decoration:none; padding:10px 20px; border-radius:9999px; font-size:13px; font-weight:600;">View in MilGaya</a>`
            : ""
        }
      </div>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });

    if (!response.ok) {
      return res.status(200).json({ sent: false });
    }

    return res.status(200).json({ sent: true });
  } catch {
    return res.status(200).json({ sent: false });
  }
}
