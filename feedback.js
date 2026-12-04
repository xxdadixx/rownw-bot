/* RO:NW Bot update site: the Feedback form.
   Without this script the form is a plain GET to <repo>/issues/new (title = category prefix, body = message).
   With it: checks the fields (and, when the form has data-relay, sends the report to the relay instead), writes a full title and body, opens GitHub in a new tab and says what to do next.
   Every word people read comes from the form's data-* attributes (English or Thai panel); none is in here. */
"use strict";

const PREFIXES = {"[Bug] ": "Bug report", "[Feature] ": "Feature request", "[Feedback] ": "General feedback"};
const MAX_URL = 4000;           // logged-out GitHub answers 500 near 7000 chars; signed-in cookies need room too
const TITLE_MAX = 80;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 4000;
const CONTACT_MAX = 100;
const VERSION_MAX = 20;
const SHORTENED = "[Message shortened to fit: paste the rest here.]";

function validate(fields) {
  const errors = [];
  if (!Object.prototype.hasOwnProperty.call(PREFIXES, fields.title || "")) errors.push("category");
  const size = Array.from((fields.body || "").trim()).length;
  if (size < MESSAGE_MIN || size > MESSAGE_MAX) errors.push("message");
  if (Array.from(fields.contact || "").length > CONTACT_MAX) errors.push("contact");
  if (Array.from((fields.version || "").trim()).length > VERSION_MAX) errors.push("version");
  return errors;
}

function issueTitle(prefix, message) {
  const line = message.split(/\r?\n/).map((s) => s.trim()).find((s) => s) || "";
  const room = TITLE_MAX - prefix.length;
  const chars = Array.from(line);
  return prefix + (chars.length > room ? chars.slice(0, room - 1).join("") + "…" : line);
}

function issueBody(fields, lang, message, shortened) {
  const contact = (fields.contact || "").trim();
  const version = (fields.version || "").trim();
  return [
    "**Category:** " + PREFIXES[fields.title],
    "**Contact:** " + (contact || "not given"),
    "",
    "**Message:**",
    message,
    ...(shortened ? ["", SHORTENED] : []),
    "",
    "Version (the (i) button at the top right of the app):" + (version ? " " + version : ""),
    "Logs sent on Discord: yes / no",
    "_Sent from the website Feedback form (" + String(lang || "en").toUpperCase() + ")_",
  ].join("\n");
}

function issueUrl(base, title, body) {
  return base + "?" + new URLSearchParams({title: title, body: body}).toString();
}

function buildIssue(fields, repoUrl, lang) {
  const base = String(repoUrl).replace(/\/+$/, "") + "/issues/new";
  const message = (fields.body || "").trim();
  const title = issueTitle(fields.title, message);
  let body = issueBody(fields, lang, message, false);
  let url = issueUrl(base, title, body);
  if (url.length <= MAX_URL) return {url: url, title: title, body: body, trimmed: false};
  const chars = Array.from(message);                      // cut whole characters, never half an emoji
  let keep = chars.length;
  while (keep > 0) {
    const over = url.length - MAX_URL;
    keep = Math.max(0, keep - Math.max(20, Math.ceil(over / 9)));   // a Thai letter is 9 encoded bytes
    body = issueBody(fields, lang, chars.slice(0, keep).join("") + " …", true);
    url = issueUrl(base, title, body);
    if (url.length <= MAX_URL) break;
  }
  return {url: url, title: title, body: body, trimmed: true};
}

const FIELD_OF = {category: "title", message: "body", contact: "contact", version: "version"};

// Relay mode: POST the report to the Worker. Never throws; every failure carries the GitHub link to fall back on.
async function sendReport(fields, opts) {
  const fallback = buildIssue(fields, opts.repoUrl, opts.lang).url;
  const fail = (reason) => ({ok: false, reason: reason, fallback: fallback});
  let res, text;
  try {
    res = await fetch(opts.relayUrl, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({category: fields.title, message: fields.body, contact: fields.contact,
                            version: fields.version, lang: opts.lang, turnstile: opts.token}),
    });
    text = await res.text();
  } catch (e) {
    return fail("network");
  }
  if (res.status === 429) return fail("rate");
  let data = null;
  try { data = JSON.parse(text); } catch (e) { data = null; }      // a Cloudflare HTML error page is not JSON
  if (res.status === 403 && data && data.error === "turnstile") return fail("spam");
  if (res.status === 201 && data && typeof data.number === "number") {
    const url = typeof data.url === "string" && data.url.indexOf("https://") === 0
      ? data.url : String(opts.repoUrl).replace(/\/+$/, "") + "/issues/" + data.number;
    return {ok: true, number: data.number, url: url};
  }
  return fail("other");
}

function link(href, text) {
  const a = document.createElement("a");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = text;
  return a;
}

function resetTurnstile(form) {
  if (window.turnstile) window.turnstile.reset(form.querySelector(".cf-turnstile"));   // a token works once
}

async function relaySubmit(form, fields, repoUrl, button, status) {
  const d = form.dataset;
  const token = form.elements["cf-turnstile-response"] ? form.elements["cf-turnstile-response"].value : "";
  button.disabled = true;
  status.textContent = d.sending;
  try {
    const out = await sendReport(fields, {relayUrl: d.relay, token: token, lang: d.lang, repoUrl: repoUrl});
    status.textContent = "";
    if (out.ok) {
      status.append(d.sent + " ", link(out.url, "#" + out.number));
      if (fields.title === "[Bug] ") status.append(" " + d.sentBug);
      form.elements.body.value = "";
    } else {
      const words = {network: d.failNetwork, rate: d.failRate, spam: d.failSpam, other: d.failOther};
      const a = link(out.fallback, d.fallbackLink);
      status.classList.add("warn");
      status.append(words[out.reason] + " ", a);
      a.focus();                                          // keyboard and screen-reader users land on it
    }
    resetTurnstile(form);
  } finally {
    button.disabled = false;
  }
}

function attach(form) {
  form.noValidate = true;                                 // our own messages, in the panel's language
  form.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    const button = form.querySelector(".fb-send");
    if (button.disabled) return;                          // a send is in flight: one click, one issue
    const d = form.dataset;
    const fields = {title: form.elements.title.value, body: form.elements.body.value,
                    contact: form.elements.contact.value,
                    version: form.elements.version ? form.elements.version.value : ""};
    const errors = validate(fields);
    for (const key of Object.keys(FIELD_OF)) {
      const input = form.elements[FIELD_OF[key]];
      if (!input) continue;                               // GitHub-mode forms have no version field
      const bad = errors.indexOf(key) >= 0;
      input.setAttribute("aria-invalid", bad ? "true" : "false");
      const holder = document.getElementById("fb-err-" + key + "-" + d.lang);
      if (holder) holder.textContent = bad ? d["err" + key[0].toUpperCase() + key.slice(1)] : "";
    }
    const status = form.querySelector(".fb-status");
    status.textContent = "";
    status.classList.remove("warn");
    if (errors.length) {
      form.elements[FIELD_OF[errors[0]]].focus();
      return;
    }
    const repoUrl = form.action.replace(/\/issues\/new\/?$/, "");
    if (d.relay) {
      await relaySubmit(form, fields, repoUrl, button, status);
      return;
    }
    const issue = buildIssue(fields, repoUrl, d.lang);
    const tab = window.open(issue.url, "_blank");       // no "noopener" here: it makes open() return null
    if (tab) {
      try { tab.opener = null; } catch (e) { /* already cross-origin */ }
      status.append(d.ok);
    } else {
      status.classList.add("warn");
      status.append(d.blocked + " ");
      const a = link(issue.url, d.openLink);
      status.append(a);
      a.focus();                                          // keyboard and screen-reader users land on it
    }
    if (issue.trimmed) status.append(" " + d.trimmed);
  });
}

if (typeof document !== "undefined") {
  document.querySelectorAll("form.fb-form").forEach(attach);
}
if (typeof module !== "undefined") {
  module.exports = {PREFIXES, MAX_URL, TITLE_MAX, MESSAGE_MAX, VERSION_MAX, validate, issueTitle, issueBody, buildIssue, sendReport};
}
