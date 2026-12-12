const { Resend } = require("resend");
const resend = new Resend(process.env.RESEND_API_KEY);

const sendOrderConfirmEmail = async ({ to, name, orderId, items, total, paymentMethod }) => {
  const itemRows = items.map(i =>
    `<tr>
      <td style="padding:8px 0;border-bottom:1px solid #f0f0f0">${i.name} (${i.size || ""})</td>
      <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;text-align:center">${i.quantity}</td>
      <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;text-align:right">৳${i.price * i.quantity}</td>
    </tr>`
  ).join("");

  await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to,
    subject: `Order Confirmed — ${orderId} | Naheed`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
        <h2 style="font-family:Georgia,serif;color:#1a1a1a">Hi ${name}, your order is confirmed! 🎉</h2>
        <p style="color:#666">Order ID: <strong style="color:#c4894a">${orderId}</strong></p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <thead><tr style="font-size:12px;color:#999;text-transform:uppercase">
            <th style="text-align:left;padding-bottom:8px">Item</th>
            <th style="text-align:center;padding-bottom:8px">Qty</th>
            <th style="text-align:right;padding-bottom:8px">Price</th>
          </tr></thead>
          <tbody>${itemRows}</tbody>
        </table>
        <p style="text-align:right;font-weight:bold;font-size:16px">Total: ৳${total}</p>
        <p style="color:#666;font-size:14px">Payment: <strong>${paymentMethod.toUpperCase()}</strong></p>
        <p style="color:#666;font-size:14px">Estimated delivery: <strong>2–3 business days</strong></p>
        <hr style="border:none;border-top:1px solid #f0f0f0;margin:24px 0"/>
        <p style="color:#999;font-size:12px">Questions? WhatsApp us or reply to this email.</p>
      </div>
    `,
  });
};

const sendStatusUpdateEmail = async ({ to, name, orderId, status, trackingId }) => {
  const messages = {
    confirmed:  "Your order has been confirmed and is being prepared.",
    shipped:    `Your order is on the way! Tracking ID: <strong>${trackingId}</strong>`,
    delivered:  "Your order has been delivered. Enjoy your purchase! ❤️",
    cancelled:  "Your order has been cancelled. Refund (if any) will be processed within 3 days.",
  };

  await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to,
    subject: `Order ${status.charAt(0).toUpperCase() + status.slice(1)} — ${orderId} | Naheed`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:24px">
        <h2 style="font-family:Georgia,serif">Hi ${name}!</h2>
        <p style="color:#555;font-size:15px">${messages[status] || `Your order status: <strong>${status}</strong>`}</p>
        <p style="color:#999;font-size:13px">Order ID: ${orderId}</p>
      </div>
    `,
  });
};

module.exports = { sendOrderConfirmEmail, sendStatusUpdateEmail };
