const dns = require('dns');

const EMAIL_SYNTAX_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
  'fakeinbox.com',
  'getnada.com',
  'temp-mail.org',
  'dispostable.com',
]);

const validateRealEmail = async (email) => {
  const normalized = String(email || '').trim().toLowerCase();
  if (!EMAIL_SYNTAX_REGEX.test(normalized)) {
    return { valid: false, error: 'Invalid email address format.' };
  }

  const domain = normalized.split('@')[1];
  if (!domain || DISPOSABLE_DOMAINS.has(domain)) {
    return { valid: false, error: 'Disposable or temporary email addresses are not allowed.' };
  }

  try {
    const mxRecords = await dns.promises.resolveMx(domain);
    if (!mxRecords || mxRecords.length === 0) {
      return { valid: false, error: 'Email domain cannot receive mail (no MX records found).' };
    }
  } catch (err) {
    if (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'SERVFAIL') {
      return { valid: false, error: 'Email domain does not exist or has no valid MX records.' };
    }
  }

  return { valid: true, email: normalized };
};

module.exports = { validateRealEmail, DISPOSABLE_DOMAINS };
