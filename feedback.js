/* RO:NW Bot update site: the Feedback form.
   Without this script the form is a plain GET to <repo>/issues/new (title = category prefix, body = message).
   With it: checks the fields, writes a full title and body, opens GitHub in a new tab and says what to do next.
   Every word people read comes from the form's data-* attributes (English or Thai panel); none is in here. */
"use strict";

const PREFIXES = {"[Bug] ": "Bug report", "[Feature] ": "Feature request", "[Feedback] ": "General feedback"};
const MAX_URL = 4000;           // logged-out GitHub answers 500 near 7000 chars; signed-in cookies need room too
const TITLE_MAX = 80;
const MESSAGE_MIN = 10;
const CONTACT_MAX = 100;
const SHORTENED = "[Message shortened to fit: paste the rest here.]";

function validate(fields) {
  const errors = [];
  if (!Object.prototype.hasOwnProperty.call(PREFIXES, fields.title || "")) errors.push("category");
  if (Array.from((fields.body || "").trim()).length < MESSAGE_MIN) errors.push("message");
  if (Array.from(fields.contact || "").length > CONTACT_MAX) errors.push("contact");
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
  return [
    "**Category:** " + PREFIXES[fields.title],
    "**Contact:** " + (contact || "not given"),
    "",
    "**Message:**",
    message,
    ...(shortened ? ["", SHORTENED] : []),
    "",
    "Version (the (i) button at the top right of the app):",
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

const FIELD_OF = {category: "title", message: "body", contact: "contact"};

function attach(form) {
  form.noValidate = true;                                 // our own messages, in the panel's language
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    const d = form.dataset;
    const fields = {title: form.elements.title.value, body: form.elements.body.value,
                    contact: form.elements.contact.value};
    const errors = validate(fields);
    for (const key of Object.keys(FIELD_OF)) {
      const bad = errors.indexOf(key) >= 0;
      form.elements[FIELD_OF[key]].setAttribute("aria-invalid", bad ? "true" : "false");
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
    const issue = buildIssue(fields, form.action.replace(/\/issues\/new\/?$/, ""), d.lang);
    const tab = window.open(issue.url, "_blank");       // no "noopener" here: it makes open() return null
    if (tab) {
      try { tab.opener = null; } catch (e) { /* already cross-origin */ }
      status.append(d.ok);
    } else {
      status.classList.add("warn");
      status.append(d.blocked + " ");
      const a = document.createElement("a");
      a.href = issue.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = d.openLink;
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
  module.exports = {PREFIXES, MAX_URL, TITLE_MAX, validate, buildIssue};
}
