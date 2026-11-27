export const PASSWORD_RULES_MESSAGE =
  'A senha deve ter pelo menos 8 caracteres, incluindo pelo menos 1 letra maiúscula e 1 número.';

export const normalizeEmail = (email) => (email ? email.trim().toLowerCase() : '');

export const isValidEmail = (email) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(normalizeEmail(email));
};

export const isValidPassword = (password) => {
  const passwordPattern = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordPattern.test(password);
};
