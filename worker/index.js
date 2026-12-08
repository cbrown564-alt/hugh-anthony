import { EmailMessage } from "cloudflare:email";

const ALLOWED_INTENTS = new Set(["tender", "visit", "pqq"]);

const INTENT_LABELS = {
  tender: "Tender & Package Pricing",
  visit: "Site Visit & Advice",
  pqq: "PQQ & Compliance Pack",
};

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".dwg",
  ".dxf",
  ".zip",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".txt",
]);

const MAX_FILES = 5;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_TOTAL_BYTES = 15 * 1024 * 1024; // 15 MB raw (~20 MB base64, safely under Email Routing 25 MiB limit)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/enquiry") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: { Allow: "POST, OPTIONS" } });
      }
      if (request.method !== "POST") {
        return json({ ok: false, error: "Method not allowed." }, 405, { Allow: "POST, OPTIONS" });
      }
      return handleEnquiry(request, env);
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ ok: false, error: "Endpoint not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleEnquiry(request, env) {
  // Basic same-origin protection against cross-site form posts
  const origin = request.headers.get("Origin");
  const requestOrigin = new URL(request.url).origin;
  if (origin && origin !== requestOrigin) {
    return json({ ok: false, error: "Cross-origin submissions are not permitted." }, 403);
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.includes("multipart/form-data")) {
    return json({ ok: false, error: "Expected multipart/form-data payload." }, 400);
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return json({ ok: false, error: "Could not read form submission. Please check attached files and try again." }, 400);
  }

  // Honeypot anti-spam trap: pretend success so bots don't retry
  const honeypot = cleanText(formData.get("website"), 200);
  if (honeypot) {
    return json({
      ok: true,
      reference: generateReference(),
      intent: "tender",
      submittedAt: new Date().toISOString(),
    });
  }

  // Optional Cloudflare Turnstile verification when TURNSTILE_SECRET_KEY is configured
  if (env.TURNSTILE_SECRET_KEY) {
    const token = cleanText(formData.get("cf-turnstile-response"), 4096);
    if (!token) {
      return json({
        ok: false,
        code: "TURNSTILE_MISSING",
        error: "Security verification did not complete. Please wait a moment and try again.",
      }, 400);
    }
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const verifyOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, ip);
    if (!verifyOk) {
      return json({
        ok: false,
        code: "TURNSTILE_FAILED",
        error: "Security check could not be verified. Please refresh and try again.",
      }, 403);
    }
  }

  const rawIntent = cleanText(formData.get("intent"), 24).toLowerCase();
  const intent = ALLOWED_INTENTS.has(rawIntent) ? rawIntent : "tender";

  const payload = {
    intent,
    intentLabel: INTENT_LABELS[intent],
    name: cleanText(formData.get("name"), 140),
    company: cleanText(formData.get("company"), 160),
    email: cleanText(formData.get("email"), 180),
    phone: cleanText(formData.get("phone"), 60),
    role: cleanText(formData.get("role"), 80),
    services: getCleanList(formData, "services", 12, 80),
    context: getCleanList(formData, "context", 12, 80),
    pqqDocs: getCleanList(formData, "pqq_docs", 12, 100),
    location: cleanText(formData.get("location"), 140),
    returnDate: cleanText(formData.get("return_date"), 40),
    visitTiming: cleanText(formData.get("visit_timing"), 80),
    pqqRef: cleanText(formData.get("pqq_ref"), 200),
    portalUrl: cleanText(formData.get("portal_url"), 500),
    projectRef: cleanText(formData.get("project_ref"), 140),
    message: cleanMultiline(formData.get("message"), 6000),
  };

  const errors = {};
  if (!payload.name) {
    errors.name = "Please enter your name.";
  }
  if (!payload.email || !EMAIL_RE.test(payload.email)) {
    errors.email = "Please enter a valid email address.";
  }
  if ((intent === "tender" || intent === "pqq") && !payload.company) {
    errors.company = "Please enter your organisation or company name.";
  }
  if ((intent === "tender" || intent === "visit") && !payload.message) {
    errors.message =
      intent === "tender"
        ? "Please provide an outline of the project scope, approximate scale, or package details."
        : "Please share a brief overview of the building and what you would like us to look at.";
  }
  if (intent === "pqq" && !payload.pqqDocs.length && !payload.message) {
    errors.pqq_docs = "Please select at least one document or add a note on what you need.";
  }
  if (payload.portalUrl && !isSafeHttpUrl(payload.portalUrl)) {
    errors.portal_url = "Please enter a valid http:// or https:// link.";
  }

  // Validate and read file attachments
  const rawFiles = formData
    .getAll("attachments")
    .filter((entry) => entry && typeof entry === "object" && "arrayBuffer" in entry && entry.size > 0);

  if (rawFiles.length > MAX_FILES) {
    errors.attachments = `Please attach no more than ${MAX_FILES} files (or paste a tender portal link for larger packs).`;
  }

  const attachments = [];
  let totalBytes = 0;

  if (!errors.attachments) {
    for (const file of rawFiles) {
      const safeName = sanitizeFilename(file.name || "attachment");
      const ext = getExtension(safeName);
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        errors.attachments = `"${safeName}" is not an accepted file type. Allowed: PDF, Office docs, spreadsheets, DWG/DXF, ZIP, JPG, PNG.`;
        break;
      }
      if (file.size > MAX_FILE_BYTES) {
        errors.attachments = `"${safeName}" exceeds the 10 MB per-file limit. Use the tender portal link field for larger files.`;
        break;
      }
      totalBytes += file.size;
      if (totalBytes > MAX_TOTAL_BYTES) {
        errors.attachments = "Combined attachments exceed the 15 MB limit. Please share larger drawing packs via the tender portal link field.";
        break;
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      attachments.push({
        filename: safeName,
        contentType: resolveMimeType(file.type, ext),
        size: file.size,
        bytes,
      });
    }
  }

  if (Object.keys(errors).length > 0) {
    return json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Please check the highlighted fields and try again.",
        errors,
      },
      400
    );
  }

  const reference = generateReference();
  const submittedAt = new Date().toISOString();
  const fromAddress = (env.ENQUIRY_FROM || "website@hughanthony.co.uk").trim();
  const toAddress = (env.ENQUIRY_TO || "info@hughanthony.co.uk").trim();

  const subject = buildSubject(payload, reference);
  const plainBody = buildPlainTextBody(payload, attachments, reference, submittedAt);
  const htmlBody = buildHtmlBody(payload, attachments, reference, submittedAt);
  const rawMime = buildMimeMessage({
    fromName: "Hugh Anthony Website",
    fromAddress,
    toAddress,
    replyToName: payload.name,
    replyToAddress: payload.email,
    subject,
    reference,
    plainBody,
    htmlBody,
    attachments,
  });

  if (!env.ENQUIRY_EMAIL || typeof env.ENQUIRY_EMAIL.send !== "function") {
    return json(
      {
        ok: false,
        code: "EMAIL_BINDING_MISSING",
        error: "Email routing is not configured on this environment.",
      },
      503
    );
  }

  try {
    const emailMessage = new EmailMessage(fromAddress, toAddress, rawMime);
    await env.ENQUIRY_EMAIL.send(emailMessage);
  } catch (err) {
    console.error("Cloudflare Email Routing dispatch failed:", err?.message || err);
    return json(
      {
        ok: false,
        code: "EMAIL_DISPATCH_FAILED",
        error:
          "We could not transmit your enquiry automatically right now. You can copy your prepared brief below or send it directly to info@hughanthony.co.uk.",
      },
      502
    );
  }

  return json({
    ok: true,
    reference,
    intent: payload.intent,
    intentLabel: payload.intentLabel,
    submittedAt,
    attachmentNames: attachments.map((a) => a.filename),
  });
}

async function verifyTurnstile(secret, token, remoteIp) {
  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", token);
  if (remoteIp) body.set("remoteip", remoteIp);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const data = await res.json();
    return Boolean(data && data.success);
  } catch {
    return false;
  }
}

function buildSubject(payload, reference) {
  const parts = [`[${reference}]`];
  if (payload.intent === "pqq") {
    parts.push("PQQ & Compliance Request");
  } else if (payload.intent === "visit") {
    parts.push("Site Visit Enquiry");
  } else {
    const topic =
      payload.services.length === 1
        ? payload.services[0]
        : payload.services.length > 1
          ? "Multi-Trade Tender"
          : "Project Tender";
    parts.push(topic);
  }
  const qualifier = payload.company || payload.name;
  const loc = payload.location ? ` (${payload.location})` : "";
  return `${parts.join(" ")} — ${qualifier}${loc}`;
}

function buildPlainTextBody(payload, attachments, reference, submittedAt) {
  const lines = [
    `HUGH ANTHONY INTERIORS — WEBSITE ENQUIRY`,
    `========================================`,
    `Reference:     ${reference}`,
    `Enquiry type:  ${payload.intentLabel}`,
    `Submitted:     ${formatUkTimestamp(submittedAt)}`,
    ``,
    `CONTACT DETAILS`,
    `---------------`,
    `Name:          ${payload.name}`,
    payload.company ? `Organisation:  ${payload.company}` : null,
    payload.role ? `Role:          ${payload.role}` : null,
    `Email:         ${payload.email}`,
    payload.phone ? `Telephone:     ${payload.phone}` : null,
    ``,
    `PROJECT / REQUEST SUMMARY`,
    `-------------------------`,
    payload.projectRef ? `Referred from: ${payload.projectRef}` : null,
    payload.services.length ? `Trades:        ${payload.services.join(", ")}` : null,
    payload.location ? `Site location: ${payload.location}` : null,
    payload.returnDate ? `Tender return: ${payload.returnDate}` : null,
    payload.visitTiming ? `Visit timing:  ${payload.visitTiming}` : null,
    payload.context.length ? `Site context:  ${payload.context.join(", ")}` : null,
    payload.pqqDocs.length ? `PQQ documents: ${payload.pqqDocs.join(", ")}` : null,
    payload.pqqRef ? `Portal / ref:  ${payload.pqqRef}` : null,
    payload.portalUrl ? `Tender link:   ${payload.portalUrl}` : null,
    attachments.length
      ? `Attachments:   ${attachments.map((a) => `${a.filename} (${formatBytes(a.size)})`).join(", ")}`
      : null,
    ``,
    payload.message ? `SCOPE / NOTES` : null,
    payload.message ? `-------------` : null,
    payload.message || null,
    ``,
    `Reply directly to this email to respond to ${payload.name} <${payload.email}>.`,
  ];

  return lines.filter((line) => line !== null).join("\r\n");
}

function buildHtmlBody(payload, attachments, reference, submittedAt) {
  const rows = [
    ["Reference", reference],
    ["Enquiry type", payload.intentLabel],
    ["Submitted", formatUkTimestamp(submittedAt)],
    ["Name", payload.name],
    payload.company ? ["Organisation", payload.company] : null,
    payload.role ? ["Role", payload.role] : null,
    ["Email", payload.email],
    payload.phone ? ["Telephone", payload.phone] : null,
    payload.projectRef ? ["Referred from", payload.projectRef] : null,
    payload.services.length ? ["Trades", payload.services.join(", ")] : null,
    payload.location ? ["Site location", payload.location] : null,
    payload.returnDate ? ["Tender return date", payload.returnDate] : null,
    payload.visitTiming ? ["Preferred timing", payload.visitTiming] : null,
    payload.context.length ? ["Site context", payload.context.join(", ")] : null,
    payload.pqqDocs.length ? ["Documents requested", payload.pqqDocs.join(", ")] : null,
    payload.pqqRef ? ["Portal / deadline", payload.pqqRef] : null,
  ].filter(Boolean);

  const tableRows = rows
    .map(
      ([label, value]) =>
        `<tr><th style="text-align:left;padding:8px 14px 8px 0;border-bottom:1px solid #d9ddd8;color:#4f6162;font-weight:600;width:165px;vertical-align:top;font-size:13px;">${escapeHtml(label)}</th><td style="padding:8px 0;border-bottom:1px solid #d9ddd8;color:#1b2220;font-size:14px;">${escapeHtml(value)}</td></tr>`
    )
    .join("");

  const portalBlock = payload.portalUrl
    ? `<p style="margin:16px 0 0;font-size:14px;"><strong>Tender portal / file link:</strong> <a href="${escapeHtml(payload.portalUrl)}" style="color:#1e3b31;">${escapeHtml(payload.portalUrl)}</a></p>`
    : "";

  const attachmentBlock = attachments.length
    ? `<p style="margin:14px 0 0;font-size:14px;"><strong>Attached files (${attachments.length}):</strong> ${attachments.map((a) => `${escapeHtml(a.filename)} (${formatBytes(a.size)})`).join(" &middot; ")}</p>`
    : "";

  const messageBlock = payload.message
    ? `<div style="margin-top:20px;padding:16px 18px;background:#ecece7;border-left:3px solid #a47c29;"><div style="font-size:12px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#4f6162;margin-bottom:8px;">Project scope &amp; notes</div><div style="white-space:pre-wrap;font-size:14px;line-height:1.55;color:#1b2220;">${escapeHtml(payload.message)}</div></div>`
    : "";

  return `<!doctype html>
<html lang="en-GB">
<body style="margin:0;padding:24px;background:#f6f6f3;font-family:'Helvetica Neue',Arial,sans-serif;color:#1b2220;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d0d4cf;border-top:4px solid #1e3b31;">
    <div style="padding:20px 24px;background:#1e3b31;color:#f0f2ec;">
      <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#d8b35a;margin-bottom:6px;">Hugh Anthony Website &middot; ${escapeHtml(reference)}</div>
      <h1 style="margin:0;font-size:21px;font-weight:500;color:#ffffff;">${escapeHtml(payload.intentLabel)}</h1>
    </div>
    <div style="padding:22px 24px;">
      <table style="width:100%;border-collapse:collapse;">${tableRows}</table>
      ${portalBlock}
      ${attachmentBlock}
      ${messageBlock}
      <p style="margin:22px 0 0;font-size:13px;color:#4f6162;">Reply directly to this email to respond to <strong>${escapeHtml(payload.name)}</strong> (${escapeHtml(payload.email)}).</p>
    </div>
  </div>
</body>
</html>`;
}

function buildMimeMessage({
  fromName,
  fromAddress,
  toAddress,
  replyToName,
  replyToAddress,
  subject,
  reference,
  plainBody,
  htmlBody,
  attachments,
}) {
  const domain = (fromAddress.split("@")[1] || "hughanthony.co.uk").replace(/[^a-zA-Z0-9.-]/g, "");
  const messageId = `<${reference.toLowerCase()}.${crypto.randomUUID().slice(0, 8)}@${domain}>`;
  const altBoundary = `ha_alt_${crypto.randomUUID().replace(/-/g, "")}`;
  const mixBoundary = `ha_mix_${crypto.randomUUID().replace(/-/g, "")}`;

  const headers = [
    `From: ${formatAddress(fromName, fromAddress)}`,
    `To: ${sanitizeHeaderValue(toAddress)}`,
    `Reply-To: ${formatAddress(replyToName, replyToAddress)}`,
    `Subject: ${encodeMimeWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: ${messageId}`,
    `X-Enquiry-Ref: ${sanitizeHeaderValue(reference)}`,
    `MIME-Version: 1.0`,
  ];

  const altPart = [
    `--${altBoundary}`,
    `Content-Type: text/plain; charset="utf-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapBase64(encodeUtf8Base64(plainBody)),
    `--${altBoundary}`,
    `Content-Type: text/html; charset="utf-8"`,
    `Content-Transfer-Encoding: base64`,
    ``,
    wrapBase64(encodeUtf8Base64(htmlBody)),
    `--${altBoundary}--`,
  ].join("\r\n");

  if (!attachments.length) {
    headers.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
    return `${headers.join("\r\n")}\r\n\r\n${altPart}\r\n`;
  }

  headers.push(`Content-Type: multipart/mixed; boundary="${mixBoundary}"`);
  const parts = [
    `--${mixBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    ``,
    altPart,
  ];

  for (const att of attachments) {
    const safeFilename = att.filename.replace(/["\\]/g, "_");
    parts.push(
      `--${mixBoundary}`,
      `Content-Type: ${att.contentType}; name="${safeFilename}"`,
      `Content-Disposition: attachment; filename="${safeFilename}"`,
      `Content-Transfer-Encoding: base64`,
      ``,
      wrapBase64(bytesToBase64(att.bytes))
    );
  }

  parts.push(`--${mixBoundary}--`);
  return `${headers.join("\r\n")}\r\n\r\n${parts.join("\r\n")}\r\n`;
}

function generateReference() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `HA-${y}${m}${d}-${suffix}`;
}

function cleanText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
}

function cleanMultiline(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim().slice(0, maxLen);
}

function getCleanList(formData, key, maxItems, maxLen) {
  return formData
    .getAll(key)
    .map((v) => cleanText(v, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function isSafeHttpUrl(raw) {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function sanitizeHeaderValue(value) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim();
}

function formatAddress(displayName, address) {
  const cleanAddr = sanitizeHeaderValue(address).replace(/[<>]/g, "");
  const cleanName = sanitizeHeaderValue(displayName);
  if (!cleanName) return cleanAddr;
  return `${encodeMimeWord(cleanName)} <${cleanAddr}>`;
}

function encodeMimeWord(text) {
  const clean = sanitizeHeaderValue(text);
  if (/^[\x20-\x7E]*$/.test(clean) && !clean.includes("=?") && !clean.includes('"')) {
    return clean;
  }
  return `=?UTF-8?B?${encodeUtf8Base64(clean)}?=`;
}

function encodeUtf8Base64(text) {
  return bytesToBase64(new TextEncoder().encode(text));
}

function bytesToBase64(bytes) {
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function wrapBase64(b64) {
  return b64.replace(/.{1,76}/g, "$&\r\n").replace(/\r\n$/, "");
}

function sanitizeFilename(name) {
  const base = String(name || "attachment").split(/[/\\]/).pop() || "attachment";
  return base.replace(/[^\w.\-() ]+/g, "_").trim().slice(0, 120) || "attachment";
}

function getExtension(filename) {
  const idx = filename.lastIndexOf(".");
  return idx >= 0 ? filename.slice(idx).toLowerCase() : "";
}

function resolveMimeType(rawType, ext) {
  const fallback = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".csv": "text/csv",
    ".dwg": "application/acad",
    ".dxf": "application/dxf",
    ".zip": "application/zip",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".txt": "text/plain",
  };
  if (rawType && /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(rawType)) {
    return rawType;
  }
  return fallback[ext] || "application/octet-stream";
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatUkTimestamp(iso) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso)) + " (UK)";
  } catch {
    return iso;
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
