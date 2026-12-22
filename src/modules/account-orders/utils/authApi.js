async function postJson(url, payload) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      'Unable to reach the authentication server. Please verify the backend API is running.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json().catch(() => ({})) : null;

  if (!isJson) {
    throw new Error(
      `Password recovery backend endpoint (${url}) is not configured yet. Connect the Express + MongoDB + Nodemailer API to enable live OTP delivery.`
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data?.error || `Request failed (${response.status}).`
    );
  }

  return data;
}

export function requestPasswordReset(email) {
  return postJson('/api/auth/forgot-password', { email: email.trim().toLowerCase() });
}

export function verifyResetOtp({ email, otp }) {
  return postJson('/api/auth/verify-reset-otp', {
    email: email.trim().toLowerCase(),
    otp: otp.trim(),
  });
}

export function resendResetOtp(email) {
  return postJson('/api/auth/resend-otp', { email: email.trim().toLowerCase() });
}

export function confirmPasswordReset({ resetToken, newPassword, confirmPassword }) {
  return postJson('/api/auth/reset-password', {
    resetToken,
    newPassword,
    confirmPassword,
  });
}


export function authenticateWithGoogle({ credential, mode = 'signin' }) {
  return postJson('/api/auth/google', { credential, mode });
}
