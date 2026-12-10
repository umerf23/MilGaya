export async function sendEmailAlert({ to, subject, message, itemTitle, actionUrl }) {
  if (!to || !subject || !message) return;
  try {
    await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, subject, message, itemTitle, actionUrl }),
    });
  } catch {
    // Non-blocking: email failure should never break the user workflow
  }
}
