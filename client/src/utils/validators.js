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
