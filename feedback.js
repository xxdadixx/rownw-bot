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
    const out = {ok: true, number: data.number, url: url};
    if (typeof data.upload === "string" && data.upload) out.upload = data.upload;
    return out;
  }
  return fail("other");
}

// ---- Log upload: a zip, in pieces, through the relay (Worker) to the private store. No words here either. ----
const ZIP_MAX = 300 * 1024 * 1024;
const UPLOAD_RETRIES = 3;       // a piece, and the finish, is tried 1 + this many times

function pieces(size, partSize) {
  const out = [];
  for (let start = 0, part = 1; start < size; start += partSize, part++) {
    out.push({part: part, start: start, end: Math.min(start + partSize, size)});
  }
  return out;
}

function checkZip(file) {
  if (!/\.zip$/i.test(file.name || "")) return "not_zip";
  if (file.size <= 0) return "empty";
  if (file.size > ZIP_MAX) return "too_big";
  return null;
}

function uploadBase(relayUrl) {
  return String(relayUrl).replace(/\/report\/?$/, "/upload");
}

function uploadReason(status, data) {
  const error = data && data.error;
  if (status === 403) return "expired";
  if (status === 409 && error === "exists") return "exists";   // a zip is already stored for this issue: done
  if (status === 503 && error === "full") return "full";
  if (status === 413) return "too_big";
  if (status === 400 && error === "not_zip") return "not_zip";
  return "other";                                         // 503 unavailable, 502, an HTML error page, ...
}

// One request. Never throws: {status, data} (data null when the body is not JSON), or {status: 0, data: null} when fetch fails.
async function uploadCall(url, init) {
  try {
    const res = await fetch(url, init);
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    return {status: res.status, data: data};
  } catch (e) {
    return {status: 0, data: null};
  }
}

function uploadJson(url, body) {
  return uploadCall(url, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)});
}

async function uploadLogs(file, opts) {
  const bad = checkZip(file);
  if (bad) return {ok: false, reason: bad};
  if (opts.signal && opts.signal.aborted) return {ok: false, reason: "cancelled"};   // nothing started yet
  const base = uploadBase(opts.relayUrl);
  const ident = {issue: opts.issue, pass: opts.pass};
  const failure = (r) => ({ok: false, reason: r.status === 0 ? "network" : uploadReason(r.status, r.data)});
  const started = await uploadJson(base + "/start", {...ident, size: file.size});
  if (started.status !== 200 || !started.data || !(started.data.partSize > 0)) return failure(started);
  const giveUp = async (r) => {
    await uploadJson(base + "/abort", ident);             // best effort: the result does not matter
    return failure(r);
  };
  const aborted = () => !!(opts.signal && opts.signal.aborted);
  const cancelled = async () => {
    await uploadJson(base + "/abort", ident);             // once; nothing is left half-stored
    return {ok: false, reason: "cancelled"};
  };
  const done = [];
  let sent = 0;
  for (const p of pieces(file.size, started.data.partSize)) {
    if (aborted()) return cancelled();
    const url = base + "/part?issue=" + encodeURIComponent(opts.issue) + "&part=" + p.part;
    let r = {status: 0, data: null};
    for (let attempt = 0; attempt <= UPLOAD_RETRIES; attempt++) {
      if (aborted()) break;
      const init = {method: "PUT", headers: {"X-Upload-Pass": opts.pass}, body: file.slice(p.start, p.end)};
      if (opts.signal) init.signal = opts.signal;         // Cancel also stops the piece in flight
      r = await uploadCall(url, init);
      if (r.status === 200 && r.data) break;
      if (r.status !== 0 && r.status < 500) break;        // a 4xx is final; only network errors and 5xx are retried
    }
    if (!(r.status === 200 && r.data)) return aborted() ? cancelled() : giveUp(r);
    done.push({part: p.part, etag: r.data.etag});
    sent += p.end - p.start;
    if (typeof opts.onProgress === "function") {
      try { opts.onProgress(sent, file.size); } catch (e) { /* a broken progress callback must not stop the upload */ }
    }
  }
  if (aborted()) return cancelled();
  let fin = {status: 0, data: null};
  for (let attempt = 0; attempt <= UPLOAD_RETRIES; attempt++) {   // a lost reply is safe: the relay re-checks
    fin = await uploadJson(base + "/finish", {...ident, parts: done});
    if (fin.status !== 0 && fin.status < 500) break;    // only network errors and 5xx are retried
  }
  if (fin.status === 200) return {ok: true, size: fin.data && typeof fin.data.size === "number" ? fin.data.size : file.size};
  if (fin.status === 409) return {ok: true, size: file.size};   // already stored: our earlier finish got through
  return giveUp(fin);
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

const uploaders = new WeakMap();                          // report form -> its upload box
const sending = new WeakSet();                            // report forms with a report in flight

function megabytes(bytes) {
  const mb = bytes / (1024 * 1024);
  return String(mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10);
}

// The upload box under a report form. Words come from the box's own data-up-* attributes.
function attachUpload(form, box) {
  const u = box.dataset;
  const input = box.querySelector("input[type=file]");
  const label = box.querySelector("label");
  const send = box.querySelector(".fb-up-send");
  const cancel = box.querySelector(".fb-up-cancel");
  const bar = box.querySelector(".fb-up-bar");
  const status = box.querySelector(".fb-up-status");
  const report = form.querySelector(".fb-send");
  const failures = {too_big: u.upTooBig, not_zip: u.upNotZip, empty: u.upEmpty, expired: u.upExpired,
                    full: u.upFull, network: u.upFailed, other: u.upFailed, cancelled: u.upCancelled};
  let target = null;                                      // {issue, pass} of the newest report
  let running = null;                                     // AbortController while an upload is in flight

  function say(text, warn) {
    status.textContent = text;
    status.classList.toggle("warn", !!warn);
  }
  function fresh() {
    for (const el of [label, input, send]) el.hidden = false;
    input.value = "";
    bar.hidden = true;
    bar.removeAttribute("value");
    say("", false);
  }

  send.addEventListener("click", async function () {
    if (!target || send.disabled || report.disabled) return;   // never while a report is sending
    const file = input.files && input.files[0];
    if (!file) {
      say(u.upNotZip, true);
      input.focus();
      return;
    }
    const bad = checkZip(file);
    if (bad) {
      say(failures[bad], true);
      return;
    }
    const controller = new AbortController();
    running = controller;
    report.disabled = true;
    send.disabled = true;
    input.disabled = true;
    cancel.hidden = false;
    bar.hidden = false;
    bar.removeAttribute("value");                       // indeterminate until the first piece lands
    say(u.upUploading, false);
    let res = null;
    try {
      res = await uploadLogs(file, {
        relayUrl: form.dataset.relay, issue: target.issue, pass: target.pass, signal: controller.signal,
        onProgress: function (sent, total) {
          const pct = Math.floor(sent * 100 / total);
          bar.value = pct;
          say(u.upUploading + " " + pct + "% (" + megabytes(sent) + " " + u.upOf + " " + megabytes(total) + " MB)", false);
        },
      });
    } finally {
      running = null;
      if (!sending.has(form)) report.disabled = false;
      send.disabled = false;
      input.disabled = false;
      cancel.hidden = true;
      bar.hidden = true;
    }
    if (res.ok || res.reason === "exists") {
      for (const el of [label, input, send]) el.hidden = true;
      say(u.upDone, false);
    } else {
      say(failures[res.reason] || u.upFailed, res.reason !== "cancelled");
    }
    status.focus();                                       // keyboard and screen-reader users land on the result
  });
  cancel.addEventListener("click", function () {
    if (running) running.abort();
  });

  uploaders.set(form, {
    show: function (ident) {
      if (running) return;                                // cannot happen (Send is locked), but never swap mid-upload
      target = ident;
      fresh();
      box.hidden = false;
    },
    hide: function () {                                   // a newer bug report came back without an upload pass
      if (running) return;
      target = null;
      box.hidden = true;
    },
    busy: function () { return !!running; },
  });
}

async function relaySubmit(form, fields, repoUrl, button, status) {
  const d = form.dataset;
  const token = form.elements["cf-turnstile-response"] ? form.elements["cf-turnstile-response"].value : "";
  const uploader = uploaders.get(form);
  sending.add(form);
  button.disabled = true;
  status.textContent = d.sending;
  try {
    const out = await sendReport(fields, {relayUrl: d.relay, token: token, lang: d.lang, repoUrl: repoUrl});
    status.textContent = "";
    if (out.ok) {
      status.append(d.sent + " ", link(out.url, "#" + out.number));
      if (out.upload && uploader) uploader.show({issue: out.number, pass: out.upload});   // the upload box says what to do next
      else if (fields.title === "[Bug] ") {
        if (uploader) uploader.hide();                    // never leave the box bound to an older issue
        status.append(" " + d.sentBug);
      }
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
    sending.delete(form);
    if (!(uploader && uploader.busy())) button.disabled = false;   // an upload keeps it locked until it ends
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
  document.querySelectorAll("form.fb-form[data-relay]").forEach(function (form) {
    const box = form.closest(".fb-panel").querySelector(".fb-upload");
    if (box) attachUpload(form, box);
  });
}
if (typeof module !== "undefined") {
  module.exports = {PREFIXES, MAX_URL, TITLE_MAX, MESSAGE_MAX, VERSION_MAX, validate, issueTitle, issueBody, buildIssue, sendReport,
                    ZIP_MAX, UPLOAD_RETRIES, pieces, checkZip, uploadBase, uploadLogs};
}
