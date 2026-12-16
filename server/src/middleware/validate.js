const PK_PHONE_REGEX = /^03\d{9}$/;
const CNIC_REGEX = /^\d{5}-\d{7}-\d{1}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_COMPLEXITY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/;

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < 8 || password.length > 64) {
    return 'Password must be between 8 and 64 characters.';
  }
  if (!PASSWORD_COMPLEXITY_REGEX.test(password)) {
    return 'Password must include uppercase, lowercase, number, and special character.';
  }
  return null;
};

const validateRegistrationOrder = (req, res, next) => {
  const { eventId, tickets, disclaimerAccepted } = req.body;
  const errors = [];

  if (!eventId) errors.push('eventId is required.');
  if (!disclaimerAccepted) errors.push('You must scroll and accept the race disclaimer.');
  if (!Array.isArray(tickets) || tickets.length === 0) {
    errors.push('At least one race ticket is required.');
  } else {
    tickets.forEach((t, idx) => {
      const label = `Ticket #${idx + 1}`;
      if (!t.runnerName || t.runnerName.trim().length < 2) {
        errors.push(`${label}: Runner full name is required.`);
      }
      if (!t.fatherName || t.fatherName.trim().length < 2) {
        errors.push(`${label}: Father name is required.`);
      }
      if (!t.email || !EMAIL_REGEX.test(t.email)) {
        errors.push(`${label}: Valid email is required.`);
      }
      const cleanPhone = String(t.phonePK || '').replace(/[\s-]/g, '');
      if (!PK_PHONE_REGEX.test(cleanPhone)) {
        errors.push(`${label}: Pakistani mobile number must match 03YYXXXXXXX (11 digits).`);
      }
      if (!t.cnic || !CNIC_REGEX.test(String(t.cnic).trim())) {
        errors.push(`${label}: CNIC must match XXXXX-XXXXXXX-X.`);
      }
      const ageNum = Number(t.age);
      if (Number.isNaN(ageNum) || ageNum < 10 || ageNum > 95) {
        errors.push(`${label}: Age must be between 10 and 95.`);
      }
      if (!['Male', 'Female', 'Other'].includes(t.gender)) {
        errors.push(`${label}: Gender must be Male, Female, or Other.`);
      }
      if (!t.emergencyContact || t.emergencyContact.trim().length < 5) {
        errors.push(`${label}: Emergency contact is required.`);
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], errors });
  }
  next();
};

const validateProductPayload = (req, res, next) => {
  const { name, pricePKR, description } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Product name is required.' });
  }
  if (pricePKR === undefined || Number(pricePKR) < 0 || Number.isNaN(Number(pricePKR))) {
    return res.status(400).json({ error: 'Valid pricePKR >= 0 is required.' });
  }
  if (!description || !String(description).trim()) {
    return res.status(400).json({ error: 'Product description is required.' });
  }
  next();
};

module.exports = {
  PK_PHONE_REGEX,
  CNIC_REGEX,
  EMAIL_REGEX,
  validatePassword,
  validateRegistrationOrder,
  validateProductPayload,
};
