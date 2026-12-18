const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

function validateSignup({ username, password, age, email }) {
  if (typeof username !== 'string' || username.trim().length < 3) {
    return 'Username must be at least 3 characters';
  }
  if (!Number.isFinite(Number(age)) || Number(age) < 16) {
    return 'You must be at least 16 years old';
  }
  if (typeof password !== 'string' || !PASSWORD_PATTERN.test(password)) {
    return 'Password must include uppercase, lowercase, number, symbol and be at least 8 characters';
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return 'Enter a valid email address';
  }
  return null;
}

function safeReturnPath(value, fallback = '/homepage.html') {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : fallback;
}

module.exports = { validateSignup, safeReturnPath };
