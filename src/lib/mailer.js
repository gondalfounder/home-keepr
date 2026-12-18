const net = require('net');
const tls = require('tls');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildVerificationEmail({ name, code, purposeLabel }) {
  const safeName = escapeHtml(name || 'there');
  const safeCode = escapeHtml(code);
  const label = escapeHtml(purposeLabel || 'Verify your email');
  const text = `Hi ${name || 'there'},\n\nYour Home Keepr verification code is: ${code}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.\n`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif; background:#f8fafc; padding:32px 16px;">
      <div style="max-width:440px; margin:0 auto; background:#ffffff; border:1px solid #e4e4e7; border-radius:20px; padding:28px;">
        <div style="font-size:15px; font-weight:700; color:#d91b5c; margin-bottom:14px;">Home Keepr</div>
        <h2 style="font-size:20px; font-weight:700; color:#18181b; margin:0 0 8px;">${label}</h2>
        <p style="font-size:14px; color:#52525b; line-height:1.55; margin:0 0 20px;">
          Hi ${safeName}, enter the 6-digit verification code below to complete your Home Keepr verification.
        </p>
        <div style="background:#f4f4f5; border:1px solid #e4e4e7; border-radius:14px; padding:16px; text-align:center; letter-spacing:8px; font-size:28px; font-weight:700; color:#18181b;">
          ${safeCode}
        </div>
        <p style="font-size:12px; color:#71717a; margin:18px 0 0;">
          This code expires in 10 minutes. Do not share it with anyone.
        </p>
      </div>
    </div>
  `.trim();
  return { text, html };
}

async function sendViaResend({ to, subject, html, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  const from = process.env.MAIL_FROM || 'Home Keepr <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Resend email failed (${res.status})`);
  }
  return { provider: 'resend', id: data.id };
}

function createSmtpSession(host, port, useImplicitTls) {
  return new Promise((resolve, reject) => {
    const connectOpts = { host, port };
    const socket = useImplicitTls
      ? tls.connect(connectOpts)
      : net.connect(connectOpts);

    let buffer = '';
    let settled = false;
    let queueResolve = null;
    let queueReject = null;

    socket.setTimeout(15000);

    function onData(chunk) {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/);
      // Check if we have a complete SMTP response (last non-empty line has space after 3 digits)
      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i];
        if (!line) continue;
        if (/^\d{3} /.test(line)) {
          const full = lines.slice(0, i + 1).join('\n');
          buffer = lines.slice(i + 1).join('\n');
          const code = Number(line.slice(0, 3));
          const cb = queueResolve;
          queueResolve = null;
          queueReject = null;
          if (cb) cb({ code, text: full });
          break;
        }
        if (/^\d{3}-/.test(line)) {
          // multi-line response still arriving
          break;
        }
      }
    }

    function onError(err) {
      if (!settled) {
        settled = true;
        reject(err);
      } else if (queueReject) {
        const rej = queueReject;
        queueResolve = null;
        queueReject = null;
        rej(err);
      }
    }

    socket.on('data', onData);
    socket.on('error', onError);
    socket.on('timeout', () => onError(new Error('SMTP connection timed out')));

    const api = {
      socket,
      waitResponse() {
        return new Promise((res, rej) => {
          queueResolve = res;
          queueReject = rej;
        });
      },
      async command(cmd, expectedCodes) {
        const p = api.waitResponse();
        if (cmd !== null) socket.write(cmd + '\r\n');
        const resp = await p;
        if (expectedCodes && !expectedCodes.includes(resp.code)) {
          throw new Error(`SMTP error (${resp.code}): ${resp.text}`);
        }
        return resp;
      },
      async upgradeTls() {
        return new Promise((res, rej) => {
          socket.removeListener('data', onData);
          const upgraded = tls.connect({ socket, servername: host }, () => {
            upgraded.on('data', onData);
            upgraded.on('error', onError);
            api.socket = upgraded;
            res();
          });
          upgraded.on('error', rej);
        });
      },
      close() {
        try {
          api.socket.end();
        } catch {}
      },
    };

    const eventName = useImplicitTls ? 'secureConnect' : 'connect';
    socket.once(eventName, async () => {
      try {
        settled = true;
        const greeting = await api.waitResponse();
        if (greeting.code !== 220) {
          throw new Error(`Unexpected SMTP greeting (${greeting.code}): ${greeting.text}`);
        }
        resolve(api);
      } catch (err) {
        reject(err);
      }
    });
  });
}

async function sendViaSmtp({ to, subject, html, text }) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 465);
  const implicitTls = port === 465 || process.env.SMTP_SECURE === 'true';
  const fromEmail = process.env.MAIL_FROM || user;
  const envelopeFrom = (fromEmail.match(/<([^>]+)>/) || [])[1] || fromEmail;

  const session = await createSmtpSession(host, port, implicitTls);
  try {
    const ehloResp = await session.command('EHLO homekeepr.local', [250]);
    if (!implicitTls && /STARTTLS/i.test(ehloResp.text)) {
      await session.command('STARTTLS', [220]);
      await session.upgradeTls();
      await session.command('EHLO homekeepr.local', [250]);
    }

    await session.command('AUTH LOGIN', [334]);
    await session.command(Buffer.from(user).toString('base64'), [334]);
    await session.command(Buffer.from(pass).toString('base64'), [235]);

    await session.command(`MAIL FROM:<${envelopeFrom}>`, [250]);
    await session.command(`RCPT TO:<${to}>`, [250, 251]);
    await session.command('DATA', [354]);

    const boundary = `hk_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const message = [
      `From: ${fromEmail}`,
      `To: <${to}>`,
      `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(text, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n'),
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(html, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n'),
      '',
      `--${boundary}--`,
      '.',
    ].join('\r\n');

    await session.command(message, [250]);
    await session.command('QUIT', [221]).catch(() => {});
    return { provider: 'smtp' };
  } finally {
    session.close();
  }
}

async function sendVerificationCodeEmail({ to, name, code, purposeLabel }) {
  const subject = `${code} is your Home Keepr verification code`;
  const { text, html } = buildVerificationEmail({ name, code, purposeLabel });

  if (process.env.RESEND_API_KEY) {
    return sendViaResend({ to, subject, html, text });
  }
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return sendViaSmtp({ to, subject, html, text });
  }

  const err = new Error(
    'Email verification delivery is not configured on the server yet. Set RESEND_API_KEY or SMTP_HOST, SMTP_USER, and SMTP_PASS in Vercel Environment Variables.'
  );
  err.code = 'MAILER_NOT_CONFIGURED';
  throw err;
}

module.exports = {
  sendVerificationCodeEmail,
};
