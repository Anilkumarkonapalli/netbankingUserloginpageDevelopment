// ── Utilities ────────────────────────────────────────────────────────────────
function showAlert(message, type) {
  const alert = document.getElementById('alert');
  if (!alert) return;
  alert.textContent = message;
  alert.className = `alert ${type} show`;
  setTimeout(() => alert.classList.remove('show'), 5000);
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.classList.toggle('loading', loading);
}

function showFieldError(fieldId, message) {
  const el = document.getElementById(`${fieldId}-error`);
  const input = document.getElementById(fieldId);
  if (el) { el.textContent = message; el.classList.add('show'); }
  if (input) input.classList.add('error');
}

function clearFieldError(fieldId) {
  const el = document.getElementById(`${fieldId}-error`);
  const input = document.getElementById(fieldId);
  if (el) el.classList.remove('show');
  if (input) { input.classList.remove('error'); }
}

function togglePassword(fieldId, btn) {
  const input = document.getElementById(fieldId);
  if (!input) return;
  const isText = input.type === 'text';
  input.type = isText ? 'password' : 'text';
  btn.querySelector('svg').innerHTML = isText
    ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
    : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
}

// ── Password strength ────────────────────────────────────────────────────────
function checkPasswordStrength(password) {
  const meter = document.getElementById('strength-meter');
  const fill  = document.getElementById('strength-fill');
  const text  = document.getElementById('strength-text');
  if (!meter) return;

  if (password.length === 0) { meter.style.display = 'none'; return; }
  meter.style.display = 'block';

  const checks = {
    length:  password.length >= 10,
    upper:   /[A-Z]/.test(password),
    lower:   /[a-z]/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    number:  /[0-9]/.test(password),
  };

  // Checklist items
  toggleCheck('check-length',  checks.length);
  toggleCheck('check-upper',   checks.upper);
  toggleCheck('check-special', checks.special);
  toggleCheck('check-number',  checks.number);

  const score = Object.values(checks).filter(Boolean).length;
  const levels = [
    { label: 'Very Weak', color: '#ef4444', width: '15%' },
    { label: 'Weak',      color: '#f97316', width: '30%' },
    { label: 'Fair',      color: '#eab308', width: '55%' },
    { label: 'Good',      color: '#22c55e', width: '75%' },
    { label: 'Strong',    color: '#16a34a', width: '100%' },
  ];
  const level = levels[Math.min(score - 1, 4)] || levels[0];
  fill.style.width    = level.width;
  fill.style.background = level.color;
  text.textContent    = level.label;
  text.style.color    = level.color;
}

function toggleCheck(id, valid) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('valid', valid);
}

// ── Login ────────────────────────────────────────────────────────────────────
async function handleLogin() {
  const email    = document.getElementById('email')?.value.trim() || '';
  const password = document.getElementById('password')?.value || '';
  let valid = true;

  clearFieldError('email');
  clearFieldError('password');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showFieldError('email', 'Please enter a valid email address.');
    valid = false;
  }
  if (!password) {
    showFieldError('password', 'Password is required.');
    valid = false;
  }
  if (!valid) return;

  setLoading('login-btn', true);

  try {
    const res  = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (data.success) {
      localStorage.setItem('skybank_token', data.token);
      showAlert(`Welcome back, ${data.user.fullName}! Redirecting…`, 'success');
      setTimeout(() => {
        // Redirect to dashboard (create dashboard.html as next step)
        alert(`Login Successful!\n\nAccount: ${data.user.accountNumber}\nName: ${data.user.fullName}`);
      }, 1500);
    } else {
      showAlert(data.message || 'Login failed. Please try again.', 'error');
    }
  } catch {
    showAlert('Network error. Please check your connection.', 'error');
  } finally {
    setLoading('login-btn', false);
  }
}

// ── Register ─────────────────────────────────────────────────────────────────
async function handleRegister() {
  const fullName       = document.getElementById('fullName')?.value.trim() || '';
  const email          = document.getElementById('email')?.value.trim() || '';
  const password       = document.getElementById('password')?.value || '';
  const confirmPassword = document.getElementById('confirmPassword')?.value || '';
  let valid = true;

  ['fullName', 'email', 'password', 'confirmPassword'].forEach(clearFieldError);

  if (!fullName) {
    showFieldError('fullName', 'Full name is required.');
    valid = false;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showFieldError('email', 'Please enter a valid email address.');
    valid = false;
  }

  // Client-side password rules
  const pwErrors = [];
  if (password.length < 10)                          pwErrors.push('at least 10 characters');
  if (!/[A-Z]/.test(password))                       pwErrors.push('one uppercase letter');
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) pwErrors.push('one special character');

  if (pwErrors.length) {
    showFieldError('password', `Password needs: ${pwErrors.join(', ')}.`);
    valid = false;
  }
  if (password !== confirmPassword) {
    showFieldError('confirmPassword', 'Passwords do not match.');
    valid = false;
  }
  if (!valid) return;

  setLoading('register-btn', true);

  try {
    const res  = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password }),
    });
    const data = await res.json();

    if (data.success) {
      // Show account number
      const display = document.getElementById('account-display');
      const numText = document.getElementById('account-number-text');
      if (display && numText) {
        numText.textContent = data.accountNumber;
        display.classList.add('show');
      }
      showAlert('Account created successfully! Please note your account number.', 'success');
      setTimeout(() => window.location.href = '/', 4000);
    } else {
      showAlert(data.message || 'Registration failed.', 'error');
    }
  } catch {
    showAlert('Network error. Please check your connection.', 'error');
  } finally {
    setLoading('register-btn', false);
  }
}