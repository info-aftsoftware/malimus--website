import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT = 'info@teknomusavir.com';

function getRequiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, company, phone, email, subject, message, botcheck } = body as {
      name: string;
      company: string;
      phone: string;
      email: string;
      subject: string;
      message: string;
      botcheck?: string;
    };

    if (botcheck?.trim()) {
      return NextResponse.json({ ok: true });
    }

    if (!name?.trim() || !phone?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: 'Ad, telefon ve e-posta zorunludur.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Lütfen geçerli bir e-posta adresi girin.' },
        { status: 400 }
      );
    }

    const smtpHost = getRequiredEnv('SMTP_HOST');
    const smtpUser = getRequiredEnv('SMTP_USER');
    const smtpPass = getRequiredEnv('SMTP_PASS');
    const smtpPort = Number(process.env.SMTP_PORT ?? 465);
    const smtpSecure =
      process.env.SMTP_SECURE == null
        ? smtpPort === 465
        : process.env.SMTP_SECURE === 'true';
    const sender = process.env.SMTP_FROM?.trim() || smtpUser;
    const recipient = process.env.CONTACT_RECIPIENT?.trim() || DEFAULT_RECIPIENT;

    const safeName = escapeHtml(name.trim());
    const safeCompany = escapeHtml(company?.trim() || '');
    const safePhone = escapeHtml(phone.trim());
    const safeEmail = escapeHtml(email.trim());
    const safeSubject = escapeHtml(subject?.trim() || '');
    const safeMessage = escapeHtml(message?.trim() || '');

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9fafb;padding:24px;border-radius:12px">
        <div style="background:linear-gradient(135deg,#0A1628 0%,#1B3478 100%);padding:20px 24px;border-radius:8px;margin-bottom:20px">
          <h2 style="color:#C8A84B;margin:0;font-size:18px">Yeni İletişim Formu Mesajı</h2>
          <p style="color:rgba(255,255,255,0.65);margin:4px 0 0;font-size:13px">teknomusavir.com</p>
        </div>

        <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
          <tr style="background:#f1f5f9">
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;width:130px">Ad Soyad</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b;font-weight:600">${safeName}</td>
          </tr>
          <tr>
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Firma</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b">${safeCompany || '-'}</td>
          </tr>
          <tr style="background:#f1f5f9">
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Telefon</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b"><a href="tel:${safePhone}" style="color:#1B3478;font-weight:600">${safePhone}</a></td>
          </tr>
          <tr>
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">E-posta</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b"><a href="mailto:${safeEmail}" style="color:#1B3478">${safeEmail}</a></td>
          </tr>
          <tr style="background:#f1f5f9">
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Konu</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b">${safeSubject || '-'}</td>
          </tr>
        </table>

        ${
          safeMessage
            ? `
        <div style="background:#fff;border-radius:8px;padding:16px;margin-top:12px;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
          <p style="font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;margin:0 0 8px">Mesaj</p>
          <p style="font-size:14px;color:#334155;line-height:1.65;margin:0;white-space:pre-wrap">${safeMessage}</p>
        </div>
        `
            : ''
        }

        <p style="font-size:11px;color:#94a3b8;margin-top:20px;text-align:center">
          Bu mesaj teknomusavir.com iletişim formu üzerinden gönderilmiştir.
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: `"Tekno Müşavir İletişim Formu" <${sender}>`,
      to: recipient,
      replyTo: safeEmail,
      subject: `[Site] ${safeSubject || 'Yeni Mesaj'} - ${safeName}`,
      html,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact/route] sendMail error:', err);

    if (err instanceof Error && err.message.startsWith('Missing SMTP_')) {
      return NextResponse.json(
        { error: 'SMTP ayarları eksik. Lütfen mail hesabı bilgilerini kontrol edin.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Mesaj gönderilemedi. Lütfen SMTP bilgilerini kontrol edin.' },
      { status: 500 }
    );
  }
}
