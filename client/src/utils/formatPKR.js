export const formatPKR = (amount) => {
  const num = Number(amount || 0);
  return `PKR ${num.toLocaleString('en-PK')}`;
};
