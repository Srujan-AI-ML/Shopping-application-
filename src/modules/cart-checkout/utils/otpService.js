/**
 * Zero-dependency EmailJS OTP service with automatic Mock Demo Mode fallback.
 */

export function generateSixDigitOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function sendVerificationOtp({ toEmail, orderTotalFormatted }) {
  const otpCode = generateSixDigitOtp();

  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  const hasEmailJsConfig = Boolean(serviceId && templateId && publicKey);

  if (!hasEmailJsConfig) {
    return {
      otpCode,
      mode: 'demo',
      sentTo: toEmail,
      reason: 'EmailJS environment variables are not configured.',
    };
  }

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: {
          to_email: toEmail,
          otp_code: otpCode,
          order_total: orderTotalFormatted,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`EmailJS responded with status ${response.status}`);
    }

    return {
      otpCode,
      mode: 'emailjs',
      sentTo: toEmail,
    };
  } catch (err) {
    return {
      otpCode,
      mode: 'demo',
      sentTo: toEmail,
      reason: err?.message || 'Email delivery fallback activated.',
    };
  }
}
