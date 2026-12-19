import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@7";

Deno.serve(async (req) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  const respond = (body: object, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers,
    });

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers });
  }

  if (req.method !== "POST") {
    return respond({ error: "Method not allowed" }, 405);
  }

  try {
    // Benutzeranmeldung prüfen
    const authorization =
      req.headers.get("Authorization") || "";

    if (!authorization.startsWith("Bearer ")) {
      return respond({ error: "Nicht angemeldet" }, 401);
    }

    const client = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      {
        global: {
          headers: {
            Authorization: authorization,
          },
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await client.auth.getUser();

    if (authError || !user) {
      return respond({ error: "Nicht angemeldet" }, 401);
    }

    // Einladungsdaten prüfen
    const { farm_id, email, redirect_base } =
      await req.json();

    if (
      typeof farm_id !== "string" ||
      typeof email !== "string" ||
      typeof redirect_base !== "string"
    ) {
      return respond({ error: "Ungültige Angaben" }, 400);
    }

    const recipient = email.trim().toLowerCase();

    if (
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(
        recipient
      )
    ) {
      return respond(
        { error: "Ungültige E-Mail-Adresse" },
        400
      );
    }

    // App-Adresse prüfen
    const origin = new URL(redirect_base);

    if (
      origin.protocol !== "https:" ||
      origin.username ||
      origin.password ||
      origin.search ||
      origin.hash
    ) {
      return respond(
        { error: "Ungültige Weiterleitung" },
        400
      );
    }

    const allowed = (
      Deno.env.get("INVITE_APP_URL") || ""
    ).replace(/\/$/, "");

    if (
      !allowed ||
      redirect_base.replace(/\/$/, "") !== allowed
    ) {
      return respond(
        { error: "App-Adresse nicht freigegeben" },
        400
      );
    }

    // STRATO SMTP-Konfiguration laden
    const host = Deno.env.get("SMTP_HOST");
    const port = Number(Deno.env.get("SMTP_PORT"));
    const smtpUser = Deno.env.get("SMTP_USER");
    const password = Deno.env.get("SMTP_PASSWORD");
    const from = Deno.env.get("INVITE_FROM_EMAIL");

    if (
      !host ||
      port !== 465 ||
      !smtpUser ||
      !password ||
      !from
    ) {
      console.error("SMTP configuration incomplete");

      return respond(
        { error: "E-Mail-Versand nicht eingerichtet" },
        500
      );
    }

    // Einladung in der Datenbank erstellen
    const { data: token, error: inviteError } =
      await client.rpc("create_farm_invitation", {
        p_farm_id: farm_id,
        p_email: recipient,
      });

    if (inviteError) {
      console.error(
        "Invitation RPC failed",
        inviteError.code
      );

      return respond(
        { error: "Einladung konnte nicht erstellt werden" },
        400
      );
    }

    if (typeof token !== "string" || !token) {
      return respond(
        { error: "Einladungslink konnte nicht erstellt werden" },
        500
      );
    }

    // Einladungslink erstellen
    const link = new URL(redirect_base);
    link.searchParams.set("invite", token);

    const invitationUrl = link.toString();

    // Dynamische Inhalte für HTML absichern
    const escapeHtml = (value: string): string =>
      value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const safeInvitationUrl = escapeHtml(invitationUrl);
    const safeRecipient = escapeHtml(recipient);

    // HTML-E-Mail im CalfManager-Pro-Design
    const html = `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport"
        content="width=device-width, initial-scale=1.0">
  <title>Deine Einladung zu CalfManager Pro</title>
</head>

<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#334155;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;">
<tr>
<td align="center" style="padding:30px 12px;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">

<!-- Kopfbereich mit CMan-Logo -->
<tr>
<td align="center" style="background-color:#1e3a5f;padding:30px 20px;">

<img
  src="https://henningstehle-dot.github.io/calfmanager-pro/icon-512.png"
  alt="CalfManager Pro"
  width="120"
  height="120"
  style="display:block;width:120px;height:120px;border:0;border-radius:16px;margin:0 auto 18px;color:#ffffff;"
>

<div style="font-size:30px;font-weight:bold;color:#ffffff;">
CalfManager <span style="color:#86c440;">Pro</span>
</div>

<div style="font-size:13px;color:#e2e8f0;margin-top:8px;">
Dein digitales Kälbermanagement
</div>

</td>
</tr>

<!-- Grüner Akzent -->
<tr>
<td style="height:5px;background-color:#86c440;"></td>
</tr>

<!-- Hauptbereich -->
<tr>
<td style="padding:32px 26px;">

<h1 style="font-size:24px;color:#1e3a5f;margin:0 0 24px;">
Du bist eingeladen!
</h1>

<p style="font-size:16px;line-height:1.7;">
Hallo,
</p>

<p style="font-size:16px;line-height:1.7;">
du wurdest eingeladen, einem Betrieb in CalfManager Pro beizutreten.
</p>

<p style="font-size:16px;line-height:1.7;">
Mit CalfManager Pro könnt ihr euer Kälbermanagement gemeinsam digital, übersichtlich und praxisnah organisieren.
</p>

<!-- Einladungsinformationen -->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
<tr>
<td style="background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:20px;">

<p style="font-size:15px;font-weight:bold;color:#166534;margin:0 0 14px;">
Deine persönliche Betriebseinladung
</p>

<p style="font-size:12px;font-weight:bold;color:#64748b;margin:0 0 6px;">
EINGELADENE E-MAIL-ADRESSE
</p>

<p style="font-size:15px;font-weight:bold;color:#1e3a5f;word-break:break-all;margin:0 0 16px;">
${safeRecipient}
</p>

<p style="font-size:12px;font-weight:bold;color:#64748b;margin:0 0 6px;">
GÜLTIGKEITSDAUER
</p>

<p style="font-size:15px;font-weight:bold;color:#166534;margin:0;">
7 Tage
</p>

</td>
</tr>
</table>

<!-- Schaltfläche -->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0">
<tr>
<td align="center" style="padding:30px 0;">

<a href="${safeInvitationUrl}"
style="display:inline-block;background-color:#1e3a5f;color:#ffffff;text-decoration:none;font-size:16px;font-weight:bold;padding:16px 26px;border-radius:8px;">
Einladung annehmen
</a>

</td>
</tr>
</table>

<!-- Anleitung -->
<h2 style="font-size:18px;color:#1e3a5f;margin:0 0 16px;">
So einfach funktioniert es:
</h2>

<table role="presentation" width="100%" cellspacing="0" cellpadding="0">

<tr>
<td width="38" valign="top" style="padding:0 10px 18px 0;">
<div style="background-color:#1e3a5f;color:#ffffff;font-size:15px;font-weight:bold;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;">
1
</div>
</td>

<td valign="top" style="padding:3px 0 18px;font-size:15px;line-height:1.6;">
Klicke auf <strong>Einladung annehmen</strong>.
</td>
</tr>

<tr>
<td width="38" valign="top" style="padding:0 10px 18px 0;">
<div style="background-color:#1e3a5f;color:#ffffff;font-size:15px;font-weight:bold;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;">
2
</div>
</td>

<td valign="top" style="padding:3px 0 18px;font-size:15px;line-height:1.6;">
Melde dich mit der eingeladenen E-Mail-Adresse an oder erstelle ein neues Benutzerkonto.
</td>
</tr>

<tr>
<td width="38" valign="top" style="padding:0 10px 18px 0;">
<div style="background-color:#1e3a5f;color:#ffffff;font-size:15px;font-weight:bold;width:28px;height:28px;line-height:28px;text-align:center;border-radius:50%;">
3
</div>
</td>

<td valign="top" style="padding:3px 0 18px;font-size:15px;line-height:1.6;">
Nach deiner Anmeldung wird die Einladung angenommen und du kannst entsprechend deinen zugewiesenen Berechtigungen im Betrieb mitarbeiten.
</td>
</tr>

</table>

<!-- Sicherheitshinweis -->
<div style="background-color:#f1f5f9;border-left:4px solid #86c440;padding:16px;border-radius:6px;margin:12px 0 24px;">

<p style="font-size:14px;font-weight:bold;color:#1e3a5f;margin:0 0 10px;">
Wichtiger Hinweis
</p>

<p style="margin:0;font-size:13px;line-height:1.6;">
Diese Einladung ist persönlich und sieben Tage gültig. Bitte leite den Einladungslink nicht an andere Personen weiter.
<br><br>
Falls du diese Einladung nicht erwartet hast, kannst du diese E-Mail ignorieren.
</p>

</div>

<!-- Alternativer Einladungslink -->
<p style="font-size:14px;line-height:1.6;">
Sollte die Schaltfläche nicht funktionieren, kopiere folgenden Link in deinen Browser:
</p>

<p style="font-size:12px;line-height:1.6;word-break:break-all;overflow-wrap:anywhere;">
<a href="${safeInvitationUrl}" style="color:#1e3a5f;">
${safeInvitationUrl}
</a>
</p>

<!-- Grußformel -->
<p style="font-size:16px;line-height:1.7;margin-top:28px;">
Viele Grüße<br>
<strong>Dein CalfManager Pro Team</strong>
</p>

</td>
</tr>

<!-- Fußzeile -->
<tr>
<td align="center" style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 20px;">

<p style="font-size:15px;font-weight:bold;color:#1e3a5f;margin:0 0 8px;">
CalfManager Pro
</p>

<p style="font-size:12px;color:#64748b;margin:0 0 12px;">
Digital. Übersichtlich. Praxisnah.
</p>

<p style="font-size:11px;color:#64748b;line-height:1.6;margin:0;">
Diese E-Mail wurde automatisch erstellt.<br>
Bitte antworte nicht auf diese Nachricht.
</p>

</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
`;

    // STRATO SMTP-Verbindung
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: true,
      auth: {
        user: smtpUser,
        pass: password,
      },
      tls: {
        rejectUnauthorized: true,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    try {
      // Einladungsmail versenden
      const info = await transporter.sendMail({
        from: {
          name: "CalfManager Pro",
          address: from,
        },

        to: recipient,

        subject: "Deine Einladung zu CalfManager Pro",

        // Textversion für E-Mail-Programme ohne HTML
        text:
          "Hallo!\n\n" +
          "Du wurdest eingeladen, einem Betrieb " +
          "in CalfManager Pro beizutreten.\n\n" +
          "Über folgenden Link kannst du die " +
          "Einladung annehmen:\n\n" +
          invitationUrl +
          "\n\n" +
          "Die Einladung ist sieben Tage gültig.\n\n" +
          "Melde dich mit dieser E-Mail-Adresse an " +
          "oder registriere dich.\n\n" +
          "Die Einladung wird erst nach deiner " +
          "Anmeldung angenommen.\n\n" +
          "Viele Grüße\n" +
          "Dein CalfManager Pro Team",

        // Professionelle HTML-Version
        html: html,
      });

      if (!info.accepted || info.accepted.length === 0) {
        throw new Error("SMTP recipient not accepted");
      }

      console.info("Team invitation sent successfully");

      return respond({ ok: true });

    } catch (error) {
      const err = error as {
        code?: string;
        command?: string;
        responseCode?: number;
      };

      console.error("SMTP invitation failed", {
        code: err.code ?? "UNKNOWN",
        command: err.command ?? null,
        responseCode: err.responseCode ?? null,
      });

      return respond(
        { error: "Einladungsmail konnte nicht versendet werden" },
        502
      );

    } finally {
      transporter.close();
    }

  } catch (error) {
    console.error(
      "Invitation processing failed",
      error instanceof Error ? error.name : "UNKNOWN"
    );

    return respond(
      { error: "Einladung konnte nicht verarbeitet werden" },
      400
    );
  }
});