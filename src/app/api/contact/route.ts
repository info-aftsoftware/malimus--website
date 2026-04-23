import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

const RECIPIENT = 'saadet.durukan@argeteknoparkmalimusavirlik.com';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, company, phone, email, subject, message } = body as {
      name: string;
      company: string;
      phone: string;
      email: string;
      subject: string;
      message: string;
    };

    // Basic validation
    if (!name?.trim() || !phone?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: 'Ad, telefon ve e-posta zorunludur.' },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9fafb;padding:24px;border-radius:12px">
        <div style="background:linear-gradient(135deg,#0A1628 0%,#1B3478 100%);padding:20px 24px;border-radius:8px;margin-bottom:20px">
          <h2 style="color:#C8A84B;margin:0;font-size:18px">Yeni İletişim Formu Mesajı</h2>
          <p style="color:rgba(255,255,255,0.65);margin:4px 0 0;font-size:13px">argeteknoparkmalimusavirlik.com</p>
        </div>

        <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
          <tr style="background:#f1f5f9">
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;width:130px">Ad Soyad</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b;font-weight:600">${name}</td>
          </tr>
          <tr>
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Firma</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b">${company || '—'}</td>
          </tr>
          <tr style="background:#f1f5f9">
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Telefon</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b"><a href="tel:${phone}" style="color:#1B3478;font-weight:600">${phone}</a></td>
          </tr>
          <tr>
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">E-posta</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b"><a href="mailto:${email}" style="color:#1B3478">${email}</a></td>
          </tr>
          <tr style="background:#f1f5f9">
            <td style="padding:10px 16px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em">Konu</td>
            <td style="padding:10px 16px;font-size:14px;color:#1e293b">${subject || '—'}</td>
          </tr>
        </table>

        ${message ? `
        <div style="background:#fff;border-radius:8px;padding:16px;margin-top:12px;box-shadow:0 1px 3px rgba(0,0,0,0.08)">
          <p style="font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;margin:0 0 8px">Mesaj</p>
          <p style="font-size:14px;color:#334155;line-height:1.65;margin:0;white-space:pre-wrap">${message}</p>
        </div>
        ` : ''}

        <p style="font-size:11px;color:#94a3b8;margin-top:20px;text-align:center">
          Bu mesaj argeteknoparkmalimusavirlik.com iletişim formu üzerinden gönderilmiştir.
        </p>
      </div>
    `;

    await transporter.sendMail({
      from: `"Teknokent Site Formu" <${process.env.SMTP_USER}>`,
      to: RECIPIENT,
      replyTo: email,
      subject: `[Site] ${subject || 'Yeni Mesaj'} – ${name}`,
      html,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact/route] sendMail error:', err);
    return NextResponse.json(
      { error: 'Mesaj gönderilemedi. Lütfen doğrudan arayın.' },
      { status: 500 }
    );
  }
}
