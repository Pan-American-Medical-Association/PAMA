/**
 * PAMA Website Forms + Membership automation
 * ------------------------------------------
 * Bound to the "PAMA Website Submissions" spreadsheet.
 *
 * What it does
 *  1. Receives every form on pan-american.org (Contact Us, Volunteer, Work Application,
 *     Membership Application, Newsletter) and adds a row to the matching tab.
 *  2. Emails admin@ and info@ about each submission and sends the person a confirmation.
 *  3. Adds people who opted in to donors@pan-american.org, but only after they confirm by
 *     clicking the button in their confirmation email (double opt-in, see "Donors list" below).
 *  4. Receives PayPal Instant Payment Notifications (IPN) for memberships, records them on the
 *     Members tab, and adds/removes people from members@pan-american.org.
 *
 * Setup (one time) — see "SETUP" at the bottom of this file.
 */

const CONFIG = {
  NOTIFY: ['admin@pan-american.org', 'info@pan-american.org'],
  DONORS_GROUP: 'donors@pan-american.org',
  MEMBERS_GROUP: 'members@pan-american.org',
  RESUME_FOLDER_ID: '1Ltwb4qMNxR6VdAtgK-P_ucjRTqJ-tiIX',   // "Résumés (website applications)"
  MAX_RESUME_BYTES: 5 * 1024 * 1024,
  SEND_CONFIRMATION: true,
  ORG_NAME: 'The Pan-American Medical Association',
  REPLY_TO: 'info@pan-american.org',
  // PayPal
  PAYPAL_SANDBOX: false,                                  // true only while testing with PayPal sandbox
  MEMBERSHIP_KEYWORDS: ['member'],                        // item names containing these count as memberships
  ANNUAL_DAYS: 366,                                       // access length for one-time annual payments
  GRACE_DAYS: 7,                                          // extra days before removing a lapsed monthly member
  // Security (see SECURITY.md). The PayPal account that must receive membership payments is read from
  // Script Properties: PAYPAL_RECEIVER_EMAIL and/or PAYPAL_MERCHANT_ID. Payments to any other account are held.
  MIN_MEMBERSHIP_AMOUNT: 5,                               // lowest real dues ($5/month); anything less is held
  MEMBERSHIP_CURRENCY: 'USD',
  FORM_LIMIT_PER_EMAIL: 5,                                // submissions per email address per hour
  FORM_LIMIT_GLOBAL: 120                                  // submissions across the whole site per hour
};

const FORMS = {
  "contact": {
    "sheet": "Contact Us",
    "title": "Contact Us",
    "subject": "New contact message",
    "columns": [
      {
        "key": "submitted_at",
        "label": "Submitted at"
      },
      {
        "key": "first_name",
        "label": "First name",
        "type": "text"
      },
      {
        "key": "last_name",
        "label": "Last name",
        "type": "text"
      },
      {
        "key": "email",
        "label": "Email address",
        "type": "email"
      },
      {
        "key": "phone",
        "label": "Phone number",
        "type": "tel"
      },
      {
        "key": "reason",
        "label": "Reason for contact",
        "type": "select"
      },
      {
        "key": "organization",
        "label": "Organization",
        "type": "text"
      },
      {
        "key": "message",
        "label": "Message",
        "type": "textarea"
      },
      {
        "key": "updates_opt_in",
        "label": "Email updates opt-in",
        "type": "consent"
      },
      {
        "key": "donors_group",
        "label": "Added to Donors group"
      },
      {
        "key": "page",
        "label": "Page"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "notes",
        "label": "Notes"
      }
    ]
  },
  "volunteer": {
    "sheet": "Volunteer Applications",
    "title": "Volunteer Application",
    "subject": "New volunteer application",
    "columns": [
      {
        "key": "submitted_at",
        "label": "Submitted at"
      },
      {
        "key": "first_name",
        "label": "First name",
        "type": "text"
      },
      {
        "key": "last_name",
        "label": "Last name",
        "type": "text"
      },
      {
        "key": "email",
        "label": "Email address",
        "type": "email"
      },
      {
        "key": "phone",
        "label": "Phone number",
        "type": "tel"
      },
      {
        "key": "city",
        "label": "City",
        "type": "text"
      },
      {
        "key": "state",
        "label": "State / province",
        "type": "text"
      },
      {
        "key": "country",
        "label": "Country",
        "type": "text"
      },
      {
        "key": "languages",
        "label": "Languages you speak",
        "type": "checks"
      },
      {
        "key": "role",
        "label": "Which best describes you?",
        "type": "select"
      },
      {
        "key": "license",
        "label": "Active clinical license or certification",
        "type": "text"
      },
      {
        "key": "organization",
        "label": "Current employer, school or organization",
        "type": "text"
      },
      {
        "key": "interests",
        "label": "Areas of interest",
        "type": "checks"
      },
      {
        "key": "format",
        "label": "Preferred format",
        "type": "radios"
      },
      {
        "key": "availability",
        "label": "When are you usually available?",
        "type": "checks"
      },
      {
        "key": "hours",
        "label": "Hours per month",
        "type": "select"
      },
      {
        "key": "travel",
        "label": "Would you consider international travel with a medical team?",
        "type": "radios"
      },
      {
        "key": "passport",
        "label": "Do you have a valid passport?",
        "type": "radios"
      },
      {
        "key": "experience",
        "label": "Relevant experience and skills",
        "type": "textarea"
      },
      {
        "key": "motivation",
        "label": "Why do you want to volunteer with PAMA?",
        "type": "textarea"
      },
      {
        "key": "emergency_name",
        "label": "Emergency contact name",
        "type": "text"
      },
      {
        "key": "emergency_phone",
        "label": "Emergency contact phone",
        "type": "tel"
      },
      {
        "key": "heard_from",
        "label": "How did you hear about PAMA?",
        "type": "select"
      },
      {
        "key": "background_check",
        "label": "Background check acknowledgment",
        "type": "consent"
      },
      {
        "key": "attestation",
        "label": "Attestation",
        "type": "consent"
      },
      {
        "key": "updates_opt_in",
        "label": "Email updates opt-in",
        "type": "consent"
      },
      {
        "key": "donors_group",
        "label": "Added to Donors group"
      },
      {
        "key": "page",
        "label": "Page"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "notes",
        "label": "Notes"
      }
    ]
  },
  "work_application": {
    "sheet": "Work Applications",
    "title": "Work Application",
    "subject": "New work application",
    "columns": [
      {
        "key": "submitted_at",
        "label": "Submitted at"
      },
      {
        "key": "position",
        "label": "Position of interest",
        "type": "select"
      },
      {
        "key": "employment_type",
        "label": "Type of role",
        "type": "select"
      },
      {
        "key": "start_date",
        "label": "Earliest start date",
        "type": "date"
      },
      {
        "key": "first_name",
        "label": "First name",
        "type": "text"
      },
      {
        "key": "last_name",
        "label": "Last name",
        "type": "text"
      },
      {
        "key": "email",
        "label": "Email address",
        "type": "email"
      },
      {
        "key": "phone",
        "label": "Phone number",
        "type": "tel"
      },
      {
        "key": "city",
        "label": "City",
        "type": "text"
      },
      {
        "key": "state",
        "label": "State / province",
        "type": "text"
      },
      {
        "key": "country",
        "label": "Country",
        "type": "text"
      },
      {
        "key": "linkedin",
        "label": "LinkedIn or portfolio link",
        "type": "url"
      },
      {
        "key": "resume",
        "label": "Résumé or CV",
        "type": "file"
      },
      {
        "key": "education",
        "label": "Highest level of education",
        "type": "select"
      },
      {
        "key": "experience_years",
        "label": "Years of relevant experience",
        "type": "select"
      },
      {
        "key": "certifications",
        "label": "Professional licenses or certifications",
        "type": "text"
      },
      {
        "key": "languages",
        "label": "Languages and proficiency",
        "type": "text"
      },
      {
        "key": "cover_letter",
        "label": "Cover letter",
        "type": "textarea"
      },
      {
        "key": "work_authorized",
        "label": "Are you legally authorized to work in the United States?",
        "type": "radios"
      },
      {
        "key": "sponsorship",
        "label": "Will you now or in the future require visa sponsorship?",
        "type": "radios"
      },
      {
        "key": "ref1_name",
        "label": "Reference 1 name and relationship",
        "type": "text"
      },
      {
        "key": "ref1_contact",
        "label": "Reference 1 email or phone",
        "type": "text"
      },
      {
        "key": "ref2_name",
        "label": "Reference 2 name and relationship",
        "type": "text"
      },
      {
        "key": "ref2_contact",
        "label": "Reference 2 email or phone",
        "type": "text"
      },
      {
        "key": "heard_from",
        "label": "How did you hear about this opportunity?",
        "type": "select"
      },
      {
        "key": "attestation",
        "label": "Attestation",
        "type": "consent"
      },
      {
        "key": "privacy_consent",
        "label": "Privacy consent",
        "type": "consent"
      },
      {
        "key": "updates_opt_in",
        "label": "Email updates opt-in",
        "type": "consent"
      },
      {
        "key": "resume_link",
        "label": "Résumé link"
      },
      {
        "key": "donors_group",
        "label": "Added to Donors group"
      },
      {
        "key": "page",
        "label": "Page"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "notes",
        "label": "Notes"
      }
    ]
  },
  "membership": {
    "sheet": "Membership Applications",
    "title": "Membership Application",
    "subject": "New membership application",
    "columns": [
      {
        "key": "submitted_at",
        "label": "Submitted at"
      },
      {
        "key": "category",
        "label": "Membership category",
        "type": "radios"
      },
      {
        "key": "billing",
        "label": "Preferred billing",
        "type": "radios"
      },
      {
        "key": "first_name",
        "label": "First name",
        "type": "text"
      },
      {
        "key": "last_name",
        "label": "Last name",
        "type": "text"
      },
      {
        "key": "email",
        "label": "Email address",
        "type": "email"
      },
      {
        "key": "phone",
        "label": "Phone number",
        "type": "tel"
      },
      {
        "key": "city",
        "label": "City",
        "type": "text"
      },
      {
        "key": "state",
        "label": "State / province",
        "type": "text"
      },
      {
        "key": "country",
        "label": "Country",
        "type": "text"
      },
      {
        "key": "credentials",
        "label": "Profession or credentials",
        "type": "text"
      },
      {
        "key": "specialty",
        "label": "Specialty or field",
        "type": "text"
      },
      {
        "key": "institution",
        "label": "Institution, practice or school",
        "type": "text"
      },
      {
        "key": "languages",
        "label": "Languages you speak",
        "type": "checks"
      },
      {
        "key": "interests",
        "label": "What would you like to be part of?",
        "type": "checks"
      },
      {
        "key": "reason",
        "label": "Why are you joining PAMA?",
        "type": "textarea"
      },
      {
        "key": "heard_from",
        "label": "How did you hear about PAMA?",
        "type": "select"
      },
      {
        "key": "attestation",
        "label": "Attestation",
        "type": "consent"
      },
      {
        "key": "updates_opt_in",
        "label": "Email updates opt-in",
        "type": "consent"
      },
      {
        "key": "donors_group",
        "label": "Added to Donors group"
      },
      {
        "key": "page",
        "label": "Page"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "notes",
        "label": "Notes"
      }
    ]
  },
  "newsletter": {
    "sheet": "Newsletter Signups",
    "title": "Newsletter",
    "subject": "New newsletter signup",
    "columns": [
      {
        "key": "submitted_at",
        "label": "Submitted at"
      },
      {
        "key": "first_name",
        "label": "First name",
        "type": "text"
      },
      {
        "key": "last_name",
        "label": "Last name",
        "type": "text"
      },
      {
        "key": "email",
        "label": "Email address",
        "type": "email"
      },
      {
        "key": "phone",
        "label": "Phone number",
        "type": "tel"
      },
      {
        "key": "interests",
        "label": "What would you like to hear about?",
        "type": "checks"
      },
      {
        "key": "updates_opt_in",
        "label": "Email updates opt-in",
        "type": "consent"
      },
      {
        "key": "donors_group",
        "label": "Added to Donors group"
      },
      {
        "key": "page",
        "label": "Page"
      },
      {
        "key": "status",
        "label": "Status"
      },
      {
        "key": "notes",
        "label": "Notes"
      }
    ]
  }
};

/* ------------------------------------------------------------------ */
/*  Web entry points                                                  */
/* ------------------------------------------------------------------ */

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.optin) return optinPage_(String(p.optin));
  return json_({ ok: true, service: 'PAMA website forms', time: new Date().toISOString() });
}

function doPost(e) {
  try {
    if (isPayPal_(e)) return handlePayPal_(e);
    const data = parseBody_(e);
    if (/^portal_/.test(String(data.action || ''))) return handlePortal_(data);   // Portal.gs
    if (/^chat_/.test(String(data.action || ''))) return handleChat_(data);       // Chat.gs
    if (data._gotcha) return json_({ ok: true });            // spam trap
    const form = FORMS[data.form_type];
    if (!form) throw new Error('Unknown form_type: ' + data.form_type);
    validate_(form, data);
    if (!formRateOk_(data.email)) return json_({ ok: false, error: 'Too many submissions. Please try again later.' });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      if (data.form_type === 'work_application' && data.resume_file) {
        data.resume = data.resume_file.name;
        data.resume_link = saveResume_(data);
      }
      data.submitted_at = new Date();
      data.donors_group = '';
      data.status = 'New';
      // Spam check runs before any opt-in link is made. Flagged submissions are still saved,
      // but are never offered the donors@ opt-in until a team member approves the row.
      const spam = spamCheck_(data);
      if (spam.level !== 'ok') {
        data.status = spam.level === 'spam' ? SPAM_STATUS : CHECK_STATUS;
        data.notes = 'Spam check score ' + spam.score + ': ' + spam.reasons.join('; ');
      }
      if (String(data.updates_opt_in || '').toLowerCase() === 'yes') {
        if (spam.level === 'ok') {
          // Not added yet: the person must confirm from their own inbox first (double opt-in).
          data.donors_group = OPTIN_PENDING;
          data.optin_link = optinLink_(data.email, data.form_type);
        } else {
          data.donors_group = OPTIN_HELD;
        }
      }
      appendRow_(form, data);
    } finally {
      lock.releaseLock();
    }

    notifyTeam_(form, data);
    // No confirmation email to likely spam: it would confirm the address works to the sender.
    if (data.status !== SPAM_STATUS && (CONFIG.SEND_CONFIRMATION || data.optin_link)) confirmToSender_(form, data);
    return json_({ ok: true });
  } catch (err) {
    logError_('doPost', err, e && e.postData ? e.postData.contents : '');
    // Never send internal error details to the browser; the full error is in the log.
    return json_({ ok: false, error: 'Submission could not be processed.' });
  }
}

/* ------------------------------------------------------------------ */
/*  Website forms                                                     */
/* ------------------------------------------------------------------ */

function parseBody_(e) {
  if (e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (x) { /* fall through to form fields */ }
  }
  return e.parameter || {};
}

/** Per-email and site-wide hourly limits so the forms can't be used to spam inboxes or the donors list. */
function formRateOk_(email) {
  const cache = CacheService.getScriptCache();
  const hour = Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH');
  const kE = 'form_e_' + hour + '_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, String(email))).slice(0, 24);
  const kG = 'form_g_' + hour;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const e = Number(cache.get(kE) || 0), g = Number(cache.get(kG) || 0);
    if (e >= CONFIG.FORM_LIMIT_PER_EMAIL || g >= CONFIG.FORM_LIMIT_GLOBAL) {
      logError_('rate limit', new Error('Form rate limit hit'), (e >= CONFIG.FORM_LIMIT_PER_EMAIL ? 'per-email' : 'global'));
      return false;
    }
    cache.put(kE, String(e + 1), 3600);
    cache.put(kG, String(g + 1), 3600);
    return true;
  } finally { lock.releaseLock(); }
}

function validate_(form, data) {
  const email = String(data.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('A valid email address is required.');
  ['first_name', 'last_name'].forEach(function (k) {
    if (!String(data[k] || '').trim()) throw new Error('Missing ' + k);
  });
  data.email = email.toLowerCase();
}

function appendRow_(form, data) {
  const sh = SpreadsheetApp.getActive().getSheetByName(form.sheet) || setupSheet_(form);
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const byLabel = {};
  form.columns.forEach(function (c) { byLabel[c.label] = c.key; });
  const row = headers.map(function (h) {
    const key = byLabel[h];
    if (!key) return '';
    let v = data[key];
    if (Array.isArray(v)) v = v.join(', ');
    if (v === undefined || v === null) return '';
    if (typeof v === 'string' && /^[=+\-@]/.test(v)) v = "'" + v;  // block formula injection
    return v;
  });
  sh.appendRow(row);
}

function saveResume_(data) {
  const f = data.resume_file;
  const bytes = Utilities.base64Decode(f.data);
  if (bytes.length > CONFIG.MAX_RESUME_BYTES) throw new Error('Résumé is larger than 5 MB.');
  const okTypes = ['application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (okTypes.indexOf(f.type) === -1) throw new Error('Résumé must be a PDF or Word document.');
  const safe = (data.last_name + '_' + data.first_name + '_' +
    Utilities.formatDate(new Date(), 'America/Denver', 'yyyy-MM-dd') + '_' + f.name)
    .replace(/[^\w.\- ]+/g, '_');
  const file = DriveApp.getFolderById(CONFIG.RESUME_FOLDER_ID)
    .createFile(Utilities.newBlob(bytes, f.type, safe));
  delete data.resume_file;
  return file.getUrl();
}

function notifyTeam_(form, data) {
  const name = (data.first_name + ' ' + data.last_name).trim();
  const flag = data.status === SPAM_STATUS ? '[Likely spam] ' : data.status === CHECK_STATUS ? '[Check: possible spam] ' : '';
  const subject = flag + form.subject + ': ' + name +
    (data.reason ? ' (' + data.reason + ')' : data.position ? ' (' + data.position + ')' : '');
  const rows = form.columns
    .filter(function (c) {
      return ['submitted_at', 'status'].indexOf(c.key) === -1 && (c.key !== 'notes' || /^Spam check/.test(String(data.notes || '')));
    })
    .map(function (c) {
      let v = data[c.key];
      if (Array.isArray(v)) v = v.join(', ');
      if (v === undefined || v === '') return '';
      return '<tr><th align="left" valign="top" style="padding:4px 12px 4px 0;color:#4a5a58">' +
        esc_(c.label) + '</th><td style="padding:4px 0">' +
        (c.key === 'resume_link' ? '<a href="' + esc_(v) + '">Open résumé</a>' : esc_(String(v)).replace(/\n/g, '<br>')) +
        '</td></tr>';
    }).join('');
  const sheetUrl = SpreadsheetApp.getActive().getUrl();
  MailApp.sendEmail({
    to: CONFIG.NOTIFY.join(','),
    replyTo: data.email,
    subject: subject,
    htmlBody: '<h2 style="font-family:Georgia,serif;color:#0d3b3e">' + esc_(form.title) + '</h2>' +
      '<table style="font-family:Arial,sans-serif;font-size:14px">' + rows + '</table>' +
      '<p style="font-family:Arial,sans-serif;font-size:13px"><a href="' + sheetUrl + '">Open the submissions sheet</a></p>'
  });
}

function confirmToSender_(form, data) {
  const lines = {
    contact: 'Thank you for contacting us. Our coordination team will reply within 3–5 business days.',
    volunteer: 'Thank you for applying to volunteer with PAMA. Our volunteer coordinator will review your application and contact you about next steps.',
    work_application: 'Thank you for applying to join PAMA’s team. We review applications on a rolling basis and will contact you if you are selected for an interview.',
    membership: 'Thank you for completing your PAMA member profile. If you haven’t paid your dues yet, you can join anytime at https://www.pan-american.org/member/ — please use this same email address in PayPal.',
    newsletter: 'Thank you for signing up for PAMA’s field reports, shipment updates and ways to get involved.'
  };
  const optin = data.optin_link
    ? '<p><strong>One more step:</strong> please confirm that you want PAMA news and updates by email.</p>' +
      '<p><a href="' + esc_(data.optin_link) + '" style="display:inline-block;background:#0d3b3e;color:#ffffff;' +
      'padding:10px 18px;border-radius:6px;text-decoration:none;font-family:Arial,sans-serif">Confirm my subscription</a></p>' +
      '<p style="font-size:13px;color:#4a5a58">If you didn’t ask for this, ignore this email and you won’t be added. ' +
      'The link works for ' + OPTIN_DAYS + ' days.</p>'
    : '';
  MailApp.sendEmail({
    to: data.email,
    replyTo: CONFIG.REPLY_TO,
    name: CONFIG.ORG_NAME,
    subject: 'We received your ' + form.title.toLowerCase() + ' — ' + CONFIG.ORG_NAME,
    htmlBody: '<p>Hello ' + esc_(data.first_name) + ',</p><p>' + lines[data.form_type] + '</p>' + optin +
      '<p>Together with our partners, we strengthen health systems across the Americas.</p>' +
      '<p>— ' + CONFIG.ORG_NAME + '<br><a href="https://www.pan-american.org">pan-american.org</a></p>'
  });
}

/* ------------------------------------------------------------------ */
/*  Google Groups (Admin SDK)                                         */
/* ------------------------------------------------------------------ */

function addToGroup_(group, email) {
  try {
    AdminDirectory.Members.insert({ email: email, role: 'MEMBER' }, group);
    return 'Added';
  } catch (err) {
    const m = String(err.message || err);
    if (/Member already exists|duplicate/i.test(m)) return 'Already a member';
    logError_('addToGroup_ ' + group, err, email);
    return 'Error: ' + m.slice(0, 120);
  }
}

function removeFromGroup_(group, email) {
  try {
    AdminDirectory.Members.remove(group, email);
    return 'Removed';
  } catch (err) {
    const m = String(err.message || err);
    if (/Resource Not Found|not found/i.test(m)) return 'Not a member';
    logError_('removeFromGroup_ ' + group, err, email);
    return 'Error: ' + m.slice(0, 120);
  }
}

/* ------------------------------------------------------------------ */
/*  Donors list: double opt-in                                        */
/* ------------------------------------------------------------------ */
// Form sign-ups are only added to donors@ after the person clicks "Confirm" on a page reached from
// the link in their own inbox. The link carries an HMAC-signed token (secret in Script Properties,
// OPTIN_SECRET, created automatically on first use) that expires after OPTIN_DAYS. The page needs
// a button click, so email link scanners that open the link do not confirm anyone.

const OPTIN_DAYS = 14;
const OPTIN_PENDING = 'Pending email confirmation';

function optinSecret_() {
  const props = PropertiesService.getScriptProperties();
  let s = props.getProperty('OPTIN_SECRET');
  if (!s) {
    s = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty('OPTIN_SECRET', s);
  }
  return s;
}

function optinSign_(payload) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(payload, optinSecret_())).replace(/=+$/, '');
}

function optinLink_(email, formType) {
  const exp = Date.now() + OPTIN_DAYS * 24 * 3600 * 1000;
  const payload = Utilities.base64EncodeWebSafe(String(email).toLowerCase()).replace(/=+$/, '') +
    '.' + String(formType).replace(/[^a-z_]/g, '') + '.' + exp;
  return webAppUrl_() + '?optin=' + encodeURIComponent(payload + '.' + optinSign_(payload));
}

/**
 * The live /exec URL. Saved whenever a web request runs, so that links made from a sheet trigger
 * (approved rows) also point to the live web app rather than a /dev test URL.
 */
function webAppUrl_() {
  const props = PropertiesService.getScriptProperties();
  const url = ScriptApp.getService().getUrl() || '';
  if (/\/exec$/.test(url)) {
    if (props.getProperty('WEBAPP_URL') !== url) props.setProperty('WEBAPP_URL', url);
    return url;
  }
  return props.getProperty('WEBAPP_URL') || url;
}

/** Returns {email, formType} for a valid, unexpired token, otherwise null. */
function optinVerify_(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 4 || token.length > 600) return null;
  const payload = parts.slice(0, 3).join('.');
  const want = optinSign_(payload), got = parts[3];
  if (want.length !== got.length) return null;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ got.charCodeAt(i);
  if (diff !== 0) return null;
  if (!(Number(parts[2]) > Date.now())) return null;
  let email;
  try {
    email = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0] + '==='.slice((parts[0].length + 3) % 4))).getDataAsString();
  } catch (x) { return null; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !FORMS[parts[1]]) return null;
  return { email: email.toLowerCase(), formType: parts[1] };
}

function optinPage_(token) {
  const ok = !!optinVerify_(token);
  const html =
    '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>body{font-family:Arial,sans-serif;background:#f6f1e4;color:#1c2b2a;margin:0;padding:40px 16px}' +
    '.card{max-width:460px;margin:auto;background:#fff;border-radius:10px;padding:28px}' +
    'h1{font-family:Georgia,serif;color:#0d3b3e;font-size:24px}' +
    'button{background:#0d3b3e;color:#fff;border:0;border-radius:6px;padding:12px 20px;font-size:16px;cursor:pointer}' +
    'a{color:#0d3b3e}</style></head><body><div class="card">' +
    (ok
      ? '<h1>Confirm your subscription</h1><p>Click the button to receive PAMA news and updates by email. ' +
        'You can unsubscribe at any time.</p><p><button id="b" type="button">Confirm my subscription</button></p>' +
        '<p id="m" role="status"></p>'
      : '<h1>This link has expired</h1><p>Confirmation links work for ' + OPTIN_DAYS + ' days. You can sign up again at ' +
        '<a href="https://www.pan-american.org/newsletter/" target="_top">pan-american.org/newsletter</a>.</p>') +
    '<p><a href="https://www.pan-american.org" target="_top">Back to pan-american.org</a></p></div>' +
    (ok
      ? '<script>var t=' + JSON.stringify(String(token)).replace(/</g, '\\u003c') + ';' +
        'document.getElementById("b").onclick=function(){var b=this;b.disabled=true;b.textContent="Confirming…";' +
        'google.script.run.withSuccessHandler(function(r){document.getElementById("m").textContent=r.message;' +
        'b.style.display=r.ok?"none":"";b.disabled=false;b.textContent="Confirm my subscription";})' +
        '.withFailureHandler(function(){document.getElementById("m").textContent="Something went wrong. Please try again.";' +
        'b.disabled=false;b.textContent="Confirm my subscription";}).confirmDonorsOptIn(t);};</script>'
      : '') +
    '</body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('PAMA email updates');
}

/** Called from the confirmation page. Public by design; the signed token is the only key. */
function confirmDonorsOptIn(token) {
  const t = optinVerify_(token);
  if (!t) return { ok: false, message: 'This link is not valid or has expired.' };
  if (!formRateOk_('optin:' + t.email)) return { ok: false, message: 'Please try again in an hour.' };
  const result = addToGroup_(CONFIG.DONORS_GROUP, t.email);
  if (/^Error/.test(result)) return { ok: false, message: 'We could not confirm right now. Please try again later.' };
  markOptinConfirmed_(t, result);
  return { ok: true, message: 'Thank you, you’re subscribed. You can unsubscribe at any time.' };
}

/** Updates the person's latest pending row so the sheet shows who confirmed. */
function markOptinConfirmed_(t, result) {
  try {
    const form = FORMS[t.formType];
    const sh = SpreadsheetApp.getActive().getSheetByName(form.sheet);
    if (!sh) return;
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    const label = function (key) { return (form.columns.filter(function (c) { return c.key === key; })[0] || {}).label; };
    const cE = headers.indexOf(label('email')), cG = headers.indexOf(label('donors_group'));
    if (cE < 0 || cG < 0 || sh.getLastRow() < 2) return;
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues();
    for (let i = vals.length - 1; i >= 0; i--) {
      if (String(vals[i][cE]).toLowerCase() === t.email && vals[i][cG] === OPTIN_PENDING) {
        sh.getRange(i + 2, cG + 1).setValue(result + ' (confirmed ' +
          Utilities.formatDate(new Date(), 'America/Denver', 'yyyy-MM-dd') + ')');
        return;
      }
    }
  } catch (err) { logError_('markOptinConfirmed_', err, t.email); }
}

/* ------------------------------------------------------------------ */
/*  Spam check for form submissions                                   */
/* ------------------------------------------------------------------ */
// Scores each submission before anything else happens. "spam" (score >= SPAM_SCORE) and
// "check" (score >= CHECK_SCORE) rows are saved with that Status and the reasons in Notes.
// Neither gets a donors@ opt-in link; "spam" rows also get no confirmation email.
// To let a held person join donors@: set the row's Status to "Approved". The onEdit trigger
// (installed by setup()) then emails them the normal opt-in link, and they still confirm themselves.

const SPAM_SCORE = 4;
const CHECK_SCORE = 2;
const SPAM_STATUS = 'Likely spam';
const CHECK_STATUS = 'Check: possible spam';
const APPROVED_STATUS = 'Approved';
const OPTIN_HELD = 'Held: spam check';

const SPAM_RULES = {
  OWN_DOMAINS: ['pan-american.org'],
  RISKY_LINK_DOMAINS: ['dropshare', 'wetransfer', 'we.tl', 'sendspace', 'mediafire', 'mega.nz', 'dropbox',
    '1drv.ms', 'onedrive', 'sharepoint', 'sites.google', 'forms.gle', 'notion.site', 'canva.site', 'bit.ly',
    'tinyurl', 'cutt.ly', 'rebrand.ly', 'is.gd', 'ow.ly', 'linktr.ee', 'pages.dev', 'workers.dev', 'web.app',
    'firebaseapp', 'netlify.app', 'vercel.app', 'glitch.me', 'wixsite', 'webflow.io', 'weebly'],
  THROWAWAY_EMAIL: ['.my.id', '.biz.id', '.web.id', '.xyz', '.top', '.click', '.online', '.site', '.icu',
    '.buzz', '.monster', '.rest', '.cfd', '.sbs', 'mailinator.', 'guerrillamail', '10minutemail', 'tempmail',
    'temp-mail', 'yopmail.', 'sharklasers.', 'trashmail', 'getnada.', 'dispostable.'],
  // Brand names spammers impersonate in the name/organization fields.
  IMPERSONATION: ['squarespace', 'google', 'paypal', 'microsoft', 'meta', 'facebook', 'instagram', 'godaddy',
    'wix', 'apple', 'amazon', 'docusign'],
  RISKY_PHRASES: ['delivery schedule', 'shipment schedule', 'shipping schedule', 'tracking number',
    'shipment details', 'delivery address', 'clinic address', 'container number', 'bill of lading',
    'verify your', 'your password', 'invoice attached', 'view document', 'shared a file', 'shared a document',
    'wire transfer', 'bank details', 'gift card', 'bitcoin', 'crypto', 'usdt', 'seo', 'backlink', 'guest post',
    'rank your website', 'web design services', 'increase traffic', 'lead generation', 'website owner',
    'owner of this website', 'responsible for managing'],
  TEXT_FIELDS: ['message', 'organization', 'experience', 'motivation', 'cover_letter']
};

/** Returns {level: 'ok'|'check'|'spam', score, reasons[]}. Never throws. */
function spamCheck_(data) {
  let score = 0;
  const reasons = [];
  const add = function (pts, why) { score += pts; reasons.push(why); };
  try {
    const text = SPAM_RULES.TEXT_FIELDS.map(function (k) { return String(data[k] || ''); }).join('\n');
    const low = text.toLowerCase();
    const email = String(data.email || '').toLowerCase();
    const who = [data.first_name, data.last_name, data.organization].join(' ').toLowerCase();

    const links = (text.match(/https?:\/\/[^\s<>"']+|www\.[^\s<>"']+/gi) || []).filter(function (u) {
      const l = u.toLowerCase();
      return !SPAM_RULES.OWN_DOMAINS.some(function (d) { return l.indexOf(d) !== -1; });
    });
    if (links.length) add(2, links.length + ' outside link(s)');
    links.forEach(function (u) {
      const l = u.toLowerCase();
      const r = SPAM_RULES.RISKY_LINK_DOMAINS.filter(function (d) { return l.indexOf(d) !== -1; })[0];
      if (r) add(3, 'file-sharing or short link (' + r + ')');
      if (/pan-?american|\bpama\b/.test(l)) add(3, 'outside link uses PAMA\'s name');
    });

    const t = SPAM_RULES.THROWAWAY_EMAIL.filter(function (x) { return email.indexOf(x) !== -1; })[0];
    if (t) add(2, 'throwaway email domain (' + t + ')');
    if (/\d{4,}@/.test(email)) add(1, 'long number before the @');

    const brand = SPAM_RULES.IMPERSONATION.filter(function (b) { return new RegExp('\\b' + b + '\\b').test(who); })[0];
    if (brand && !new RegExp('@([a-z0-9-]+\\.)*' + brand + '\\.').test(email)) add(3, 'claims to be ' + brand + ' from an outside email');

    const hits = SPAM_RULES.RISKY_PHRASES.filter(function (p) {
      return new RegExp('\\b' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(low);
    });
    if (hits.length) add(Math.min(2 * hits.length, 4), 'risky phrase(s): ' + hits.join(', '));

    if (/[Ѐ-ӿ]/.test(who) && /[a-z]/.test(low)) add(1, 'mixed scripts in name');
  } catch (err) {
    logError_('spamCheck_', err, data && data.email);
  }
  const level = score >= SPAM_SCORE ? 'spam' : score >= CHECK_SCORE ? 'check' : 'ok';
  return { level: level, score: score, reasons: reasons };
}

/**
 * Releases held opt-ins. A row is released when its Status is "Approved" and its donors
 * column says "Held: spam check": the person is emailed the normal opt-in link and the
 * column changes to "Pending email confirmation". Runs two ways:
 *  - onSubmissionsEdit: right away, when someone types "Approved" in the sheet.
 *  - releaseApprovedOptins: every 15 minutes, which also catches rows set to "Approved"
 *    by Claude or another tool (edits made through the Sheets API don't fire onEdit).
 * Both are trigger handlers. Calls from the web (google.script.run) pass plain data, never a
 * Range or a trigger event, so they are ignored.
 */
function onSubmissionsEdit(e) {
  if (!e || !e.range || typeof e.range.getSheet !== 'function') return;
  if (e.range.getRow() < 2 || e.range.getNumRows() !== 1) return;
  try { releaseHeldOptins_(e.range.getSheet(), e.range.getRow()); }
  catch (err) { logError_('onSubmissionsEdit', err, ''); }
}

function releaseApprovedOptins(e) {
  if (!e || !e.triggerUid) return;
  Object.keys(FORMS).forEach(function (k) {
    const sh = SpreadsheetApp.getActive().getSheetByName(FORMS[k].sheet);
    if (!sh) return;
    try { releaseHeldOptins_(sh, null); }
    catch (err) { logError_('releaseApprovedOptins ' + k, err, ''); }
  });
}

/** Releases approved held rows on one tab: one row (onlyRow) or all rows (null). */
function releaseHeldOptins_(sh, onlyRow) {
  const formKey = Object.keys(FORMS).filter(function (k) { return FORMS[k].sheet === sh.getName(); })[0];
  if (!formKey || sh.getLastRow() < 2) return;
  const form = FORMS[formKey];
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  const col = function (key) {
    const c = form.columns.filter(function (x) { return x.key === key; })[0];
    return c ? headers.indexOf(c.label) : -1;
  };
  const cS = col('status'), cG = col('donors_group'), cE = col('email'), cF = col('first_name');
  if (cS < 0 || cG < 0 || cE < 0) return;
  const first = onlyRow || 2;
  const rows = sh.getRange(first, 1, onlyRow ? 1 : sh.getLastRow() - 1, headers.length).getValues();
  rows.forEach(function (row, i) {
    if (String(row[cS]).trim() !== APPROVED_STATUS || row[cG] !== OPTIN_HELD) return;
    const data = { form_type: formKey, email: String(row[cE]).toLowerCase(), first_name: cF >= 0 ? String(row[cF]) : '' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return;
    data.optin_link = optinLink_(data.email, formKey);
    confirmToSender_(form, data);
    sh.getRange(first + i, cG + 1).setValue(OPTIN_PENDING);
  });
}

/* ------------------------------------------------------------------ */
/*  PayPal memberships (IPN)                                          */
/* ------------------------------------------------------------------ */

function isPayPal_(e) {
  const p = (e && e.parameter) || {};
  return !!(p.txn_type || p.ipn_track_id || p.payment_status || p.source === 'paypal');
}

function handlePayPal_(e) {
  const raw = e.postData ? e.postData.contents : '';
  const p = e.parameter || {};
  const url = CONFIG.PAYPAL_SANDBOX
    ? 'https://ipnpb.sandbox.paypal.com/cgi-bin/webscr'
    : 'https://ipnpb.paypal.com/cgi-bin/webscr';
  let verified = false;
  try {
    const res = UrlFetchApp.fetch(url, {
      method: 'post', payload: 'cmd=_notify-validate&' + raw,
      contentType: 'application/x-www-form-urlencoded', muteHttpExceptions: true
    });
    verified = res.getContentText().trim() === 'VERIFIED';
  } catch (err) { logError_('PayPal verify', err, raw); }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let action = '';
  try {
    if (!verified) action = 'Ignored: not verified by PayPal';
    else if (p.txn_id && alreadyLogged_(p.txn_id, p.txn_type, p.payment_status)) action = 'Duplicate notification';
    else action = applyMembership_(p);
    logPayPal_(p, verified, action, raw);
  } finally { lock.releaseLock(); }
  return json_({ ok: true });
}

/**
 * Only payments whose item name says "Membership" grant access. Monthly donations
 * (e.g. "General Donations", "Infant / Maternal Health") are PayPal subscriptions too,
 * so being a subscription is not enough. A notice with no item name still counts when it
 * only ENDS access (cancel, expiry, refund) for a subscription already on the Members tab.
 */
function isMembershipPayment_(p) {
  const name = String(p.item_name || p.product_name || p.transaction_subject || p.item_name1 || '').toLowerCase();
  if (CONFIG.MEMBERSHIP_KEYWORDS.some(function (k) { return name.indexOf(k) !== -1; })) return true;
  if (name) return false;
  const t = String(p.txn_type || ''), status = String(p.payment_status || '');
  const endsAccess = /cancel|eot|expired|suspended/.test(t) || status === 'Refunded' || status === 'Reversed';
  const subscr = String(p.subscr_id || p.recurring_payment_id || '');
  return endsAccess && !!subscr && knownSubscription_(subscr);
}

function knownSubscription_(subscr) {
  const sh = membersSheet_();
  if (!sh || sh.getLastRow() < 2) return false;
  return sh.getRange(2, 11, sh.getLastRow() - 1, 1).getValues()
    .some(function (r) { return String(r[0]) === subscr; });
}

/**
 * A PayPal-verified notification only proves PayPal sent it, not that the money came to PAMA.
 * Check the receiving account, the currency and the amount before granting membership.
 * Returns a reason string when the notification must be held, or '' when it is fine.
 */
function paymentProblem_(p) {
  const props = PropertiesService.getScriptProperties();
  const wantEmail = String(props.getProperty('PAYPAL_RECEIVER_EMAIL') || '').toLowerCase().trim();
  const wantId = String(props.getProperty('PAYPAL_MERCHANT_ID') || '').trim();
  if (!wantEmail && !wantId) return 'Receiver not configured (set PAYPAL_RECEIVER_EMAIL or PAYPAL_MERCHANT_ID in Script Properties)';
  const gotEmail = String(p.receiver_email || p.business || '').toLowerCase().trim();
  const gotId = String(p.receiver_id || '').trim();
  const okReceiver = (wantEmail && gotEmail === wantEmail) || (wantId && gotId === wantId);
  if (!okReceiver) return 'Payment went to a different PayPal account (' + (gotEmail || gotId || 'unknown') + ')';
  const t = String(p.txn_type || '');
  const status = String(p.payment_status || '');
  if (status === 'Refunded' || status === 'Reversed') return '';   // refunds only remove access
  if (/cancel|eot|expired|suspended|failed/.test(t)) return '';    // endings only remove access
  const cur = String(p.mc_currency || p.currency_code || CONFIG.MEMBERSHIP_CURRENCY);
  if (cur !== CONFIG.MEMBERSHIP_CURRENCY) return 'Unexpected currency ' + cur;
  const amt = Number(p.mc_gross || p.amount || p.mc_amount3 || p.amount3 || p.amount_per_cycle || 0);
  if (!(amt >= CONFIG.MIN_MEMBERSHIP_AMOUNT)) return 'Amount ' + amt + ' is below the lowest membership dues';
  return '';
}

function alertTeam_(subject, body) {
  try { MailApp.sendEmail({ to: CONFIG.NOTIFY.join(','), subject: '[PAMA security] ' + subject, body: body }); }
  catch (err) { logError_('alertTeam_', err, subject); }
}

function applyMembership_(p) {
  const t = String(p.txn_type || '');
  const status = String(p.payment_status || '');
  const email = String(p.payer_email || '').toLowerCase().trim();
  if (!email) return 'No payer email';
  if (!isMembershipPayment_(p)) return 'Not a membership payment';
  const held = paymentProblem_(p);
  if (held) { alertTeam_('PayPal notification held for review', held + '\n\nPayer: ' + email + '\nType: ' + t + '\nTxn: ' + (p.txn_id || p.subscr_id || '')); return 'HELD: ' + held; }

  const now = new Date();
  const start = ['subscr_signup', 'recurring_payment_profile_created'];
  const paid = ['subscr_payment', 'recurring_payment', 'web_accept', 'express_checkout', 'cart'];
  const ended = ['subscr_eot', 'recurring_payment_expired', 'recurring_payment_suspended',
    'recurring_payment_suspended_due_to_max_failed_payment', 'recurring_payment_profile_cancel'];
  const cancelled = ['subscr_cancel'];
  const failed = ['subscr_failed', 'recurring_payment_failed'];
  const refunded = status === 'Refunded' || status === 'Reversed';
  const recurring = /^subscr_|^recurring_payment/.test(t);

  let m = {
    email: email, first: p.first_name || '', last: p.last_name || '',
    plan: p.item_name || p.product_name || p.transaction_subject || '',
    billing: recurring ? 'Monthly (PayPal subscription)' : 'Annual (one-time payment)',
    amount: p.mc_gross || p.amount || p.mc_amount3 || '',
    subscr: p.subscr_id || p.recurring_payment_id || '', txn: p.txn_id || ''
  };

  if (refunded) {
    upsertMember_(m, { status: 'Refunded', expires: now });
    return 'Refund: ' + removeFromGroup_(CONFIG.MEMBERS_GROUP, email);
  }
  if (start.indexOf(t) !== -1 || (paid.indexOf(t) !== -1 && status === 'Completed')) {
    const expires = new Date(now.getTime() + (recurring ? 31 + CONFIG.GRACE_DAYS : CONFIG.ANNUAL_DAYS) * 864e5);
    const isNew = upsertMember_(m, { status: 'Active', paidAt: paid.indexOf(t) !== -1 ? now : null, expires: expires });
    const g = addToGroup_(CONFIG.MEMBERS_GROUP, email);
    if (isNew) welcomeMember_(m);
    return 'Active member: ' + g;
  }
  if (cancelled.indexOf(t) !== -1) {
    upsertMember_(m, { status: 'Cancelled (access until expiry)' });
    return 'Cancelled; keeps access until expiry';
  }
  if (ended.indexOf(t) !== -1) {
    upsertMember_(m, { status: 'Ended', expires: now });
    return 'Ended: ' + removeFromGroup_(CONFIG.MEMBERS_GROUP, email);
  }
  if (failed.indexOf(t) !== -1) {
    upsertMember_(m, { status: 'Payment failed' });
    return 'Payment failed (no change to access)';
  }
  return 'No action for ' + t + ' / ' + status;
}

function membersSheet_() { return SpreadsheetApp.getActive().getSheetByName('Members'); }

function upsertMember_(m, u) {
  const sh = membersSheet_();
  const vals = sh.getDataRange().getValues();
  let r = -1;
  for (let i = 1; i < vals.length; i++) {
    if (String(vals[i][0]).toLowerCase() === m.email ||
        (m.subscr && String(vals[i][10]) === m.subscr)) { r = i + 1; break; }
  }
  const isNew = r === -1;
  if (isNew) {
    sh.appendRow([m.email, m.first, m.last, m.plan, m.billing, m.amount, u.status || 'Active',
      new Date(), u.paidAt || '', u.expires || '', m.subscr, m.txn, '', '']);
    r = sh.getLastRow();
  } else {
    if (m.first) sh.getRange(r, 2).setValue(m.first);
    if (m.last) sh.getRange(r, 3).setValue(m.last);
    if (m.plan) sh.getRange(r, 4).setValue(m.plan);
    if (m.amount) sh.getRange(r, 6).setValue(m.amount);
    if (u.status) sh.getRange(r, 7).setValue(u.status);
    if (u.paidAt) sh.getRange(r, 9).setValue(u.paidAt);
    if (u.expires) sh.getRange(r, 10).setValue(u.expires);
    if (m.subscr) sh.getRange(r, 11).setValue(m.subscr);
    if (m.txn) sh.getRange(r, 12).setValue(m.txn);
  }
  const st = String(u.status || sh.getRange(r, 7).getValue());
  sh.getRange(r, 13).setValue(/^Active|^Cancelled/.test(st) ? 'Yes' : 'No');
  return isNew;
}

function welcomeMember_(m) {
  MailApp.sendEmail({
    to: CONFIG.NOTIFY.join(','),
    subject: 'New PAMA member: ' + (m.first + ' ' + m.last).trim() + ' (' + m.email + ')',
    htmlBody: '<p>A new membership payment was received and the member was added to ' +
      CONFIG.MEMBERS_GROUP + '.</p><p>Plan: ' + esc_(m.plan) + '<br>Amount: ' + esc_(String(m.amount)) +
      '<br>Billing: ' + esc_(m.billing) + '</p>'
  });
  MailApp.sendEmail({
    to: m.email, replyTo: CONFIG.REPLY_TO, name: CONFIG.ORG_NAME,
    subject: 'Welcome to the Pan-American Medical Association',
    htmlBody: '<p>Hello ' + esc_(m.first || 'and welcome') + ',</p>' +
      '<p>Thank you for becoming a PAMA member. Your membership is active, and you’ll now receive member updates at this address.</p>' +
      '<p><strong>Your member portal is ready.</strong> Sign in at <a href="https://www.pan-american.org/members/">pan-american.org/members</a> ' +
      'with this email address — we’ll send you a one-time code, so there’s no password to remember. ' +
      'Inside you’ll find events, resources, opportunities and the member directory.</p>' +
      '<p>Together with our members and partners, we strengthen health systems across the Americas.</p>' +
      '<p>— ' + CONFIG.ORG_NAME + '</p>'
  });
}

/**
 * True when this exact notice was already handled. The payment status is part of the match,
 * so a payment that arrives as "Pending" and later as "Completed" is processed both times
 * (the Completed notice is the one that records the payment and extends access).
 */
function alreadyLogged_(txnId, txnType, status) {
  const sh = SpreadsheetApp.getActive().getSheetByName('PayPal Log');
  if (sh.getLastRow() < 2) return false;
  const vals = sh.getRange(2, 3, sh.getLastRow() - 1, 9).getValues(); // C..K
  return vals.some(function (r) {
    return String(r[8]) === String(txnId) && String(r[0]) === String(txnType) &&
      String(r[1]) === String(status || '');
  });
}

function logPayPal_(p, verified, action, raw) {
  SpreadsheetApp.getActive().getSheetByName('PayPal Log').appendRow([
    new Date(), verified ? 'Yes' : 'No', p.txn_type || '', p.payment_status || '', p.payer_email || '',
    p.first_name || '', p.last_name || '', p.item_name || p.product_name || p.transaction_subject || '',
    p.mc_gross || p.amount || '', p.mc_currency || p.currency_code || '', p.txn_id || '',
    p.subscr_id || p.recurring_payment_id || '', action, String(raw).slice(0, 45000)
  ]);
}

/**
 * Daily: removes members whose access has expired, and makes sure every Active
 * (or Cancelled-but-not-expired) member is in members@. Safe to run by hand.
 */
function syncMembersGroup() {
  const sh = membersSheet_();
  const vals = sh.getDataRange().getValues();
  const today = new Date();
  for (let i = 1; i < vals.length; i++) {
    const email = String(vals[i][0]).trim().toLowerCase();
    if (!email) continue;
    const status = String(vals[i][6]);
    const exp = vals[i][9] instanceof Date ? vals[i][9] : null;
    const r = i + 1;
    if (/^Active|^Cancelled/.test(status) && exp && exp < today) {
      sh.getRange(r, 7).setValue('Expired');
      sh.getRange(r, 13).setValue('No');
      sh.getRange(r, 14).setValue('Removed ' + today.toDateString() + ': ' + removeFromGroup_(CONFIG.MEMBERS_GROUP, email));
    } else if (/^Active|^Cancelled/.test(status)) {
      addToGroup_(CONFIG.MEMBERS_GROUP, email);
      sh.getRange(r, 13).setValue('Yes');
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function logError_(where, err, details) {
  try {
    SpreadsheetApp.getActive().getSheetByName('Errors')
      .appendRow([new Date(), where, String(err && err.message || err), String(details || '').slice(0, 5000)]);
  } catch (x) { console.error(x); }
}
function setupSheet_(form) {
  const sh = SpreadsheetApp.getActive().insertSheet(form.sheet);
  sh.getRange(1, 1, 1, form.columns.length).setValues([form.columns.map(function (c) { return c.label; })])
    .setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

/* ------------------------------------------------------------------ */
/*  SETUP — run once from the Apps Script editor                      */
/* ------------------------------------------------------------------ */

/**
 * 1. Run setup() once and approve the permissions prompt.
 *    It checks every tab, confirms the Admin SDK works, and creates the daily members sync.
 */
function setup() {
  Object.keys(FORMS).forEach(function (k) {
    if (!SpreadsheetApp.getActive().getSheetByName(FORMS[k].sheet)) setupSheet_(FORMS[k]);
  });
  // Confirms Admin SDK access to both groups (throws if the service isn't enabled).
  [CONFIG.DONORS_GROUP, CONFIG.MEMBERS_GROUP].forEach(function (g) {
    const info = AdminDirectory.Groups.get(g);
    console.log('Group OK: ' + info.email + ' (' + info.directMembersCount + ' members)');
  });
  DriveApp.getFolderById(CONFIG.RESUME_FOLDER_ID);
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'syncMembersGroup') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('syncMembersGroup').timeBased().everyDays(1).atHour(6).create();
  // Spam hold: lets the team release a held opt-in by setting Status to "Approved".
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['onSubmissionsEdit', 'releaseApprovedOptins'].indexOf(t.getHandlerFunction()) !== -1) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('onSubmissionsEdit').forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  ScriptApp.newTrigger('releaseApprovedOptins').timeBased().everyMinutes(15).create();
  webAppUrl_();
  console.log('Setup complete. To publish code changes: Deploy → Manage deployments → Edit → New version (never New deployment).');
}

/** Optional: sends one test row through the Contact form path. */
function testContact() {
  const e = { postData: { contents: JSON.stringify({
    form_type: 'contact', first_name: 'Test', last_name: 'Submission', email: 'admin@pan-american.org',
    phone: '000-000-0000', reason: 'Other', message: 'Test from Apps Script', updates_opt_in: '', page: 'apps-script test'
  }) } };
  console.log(doPost(e).getContent());
}

/**
 * Run this after setting PAYPAL_RECEIVER_EMAIL (or PAYPAL_MERCHANT_ID) in
 * Project Settings → Script properties. It checks the membership payment rules
 * with three made-up notifications. Nothing is written, emailed or granted.
 */
function testPayPalSetup() {
  const props = PropertiesService.getScriptProperties();
  const email = String(props.getProperty('PAYPAL_RECEIVER_EMAIL') || '').trim();
  const id = String(props.getProperty('PAYPAL_MERCHANT_ID') || '').trim();
  if (!email && !id) {
    console.log('NOT SET UP: add PAYPAL_RECEIVER_EMAIL (the email you sign in to PayPal with) in Project Settings → Script properties, then run this again.');
    return;
  }
  console.log('Receiver on file: ' + (email ? email.replace(/^(.).*(@.*)$/, '$1***$2') : 'merchant ID ' + id.slice(0, 4) + '…'));
  const base = { txn_type: 'subscr_payment', payment_status: 'Completed', mc_currency: 'USD', item_name: 'PAMA Membership' };
  const own = email ? { receiver_email: email } : { receiver_id: id };
  const cases = [
    ['Real dues paid to PAMA ($5)', Object.assign({}, base, own, { mc_gross: '5.00' }), true],
    ['Payment to someone else\'s PayPal', Object.assign({}, base, { receiver_email: 'attacker@example.com', receiver_id: 'XXXX' }, { mc_gross: '5.00' }), false],
    ['$1 payment to PAMA (below dues)', Object.assign({}, base, own, { mc_gross: '1.00' }), false]
  ];
  let allOk = true;
  cases.forEach(function (c) {
    const problem = paymentProblem_(c[1]);
    const accepted = !problem;
    const ok = accepted === c[2];
    if (!ok) allOk = false;
    console.log((ok ? 'PASS  ' : 'FAIL  ') + c[0] + ' → ' + (accepted ? 'membership granted' : 'held: ' + problem));
  });
  console.log(allOk ? 'All checks passed. Fake or underpaid membership payments will be held.' : 'A check failed. Send this log to your web admin before redeploying.');
}
