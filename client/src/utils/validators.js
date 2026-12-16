export const validatePKPhone = (phone) => /^03\d{9}$/.test(String(phone || '').replace(/[\s-]/g, ''));

export const validateCNIC = (cnic) => /^\d{5}-\d{7}-\d{1}$/.test(String(cnic || '').trim());

export const formatCNICInput = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 13);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
};

export const formatPKPhoneInput = (raw) =>
  String(raw || '').replace(/\D/g, '').slice(0, 11);

export const validatePasswordStrength = (password) => {
  if (typeof password !== 'string' || password.length < 8 || password.length > 64) {
    return 'Password must be between 8 and 64 characters.';
  }
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/.test(password)) {
    return 'Password must include uppercase, lowercase, number, and special character.';
  }
  return null;
};
