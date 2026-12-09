export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

export const isValidPhone = (phone) =>
  /^[+]?[\d\s\-()]{7,20}$/.test(String(phone || '').trim());

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!email || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
};

export const validateRegisterForm = ({
  fullName,
  email,
  phone,
  password,
  confirmPassword,
  acceptTerms,
}) => {
  const errors = {};
  if (!fullName || fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!email || !email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!phone || !phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!acceptTerms) {
    errors.acceptTerms = 'You must agree to the Terms & Conditions.';
  }
  return errors;
};

export const validateRequired = (fields) => {
  const errors = {};
  Object.entries(fields).forEach(([key, { value, label, min, isEmail, isNumber }]) => {
    if (value === undefined || value === null || String(value).trim() === '') {
      errors[key] = `${label} is required.`;
      return;
    }
    if (isEmail && !isValidEmail(value)) {
      errors[key] = `Enter a valid ${label.toLowerCase()}.`;
      return;
    }
    if (isNumber && (Number.isNaN(Number(value)) || Number(value) < (min ?? 0))) {
      errors[key] = `${label} must be ${min !== undefined ? `at least ${min}` : 'a valid number'}.`;
    }
  });
  return errors;
};

