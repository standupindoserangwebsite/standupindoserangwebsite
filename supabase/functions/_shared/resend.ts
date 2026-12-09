export function resendFromAddress(): string {
  const configured = Deno.env.get('RESEND_FROM_EMAIL')?.trim();
  const address = configured || 'noreply@standupindoserang.com';

  if (!/^[^<>@\s]+@standupindoserang\.com$/i.test(address)) {
    throw new Error('RESEND_FROM_EMAIL harus memakai alamat di domain standupindoserang.com.');
  }

  return `Standupindo Serang <${address}>`;
}

export async function resendErrorMessage(response: Response, secrets: string[] = []): Promise<string> {
  const payload = await response.clone().json().catch(() => null) as { message?: unknown; error?: unknown } | null;
  let message = typeof payload?.message === 'string'
    ? payload.message
    : typeof payload?.error === 'string' ? payload.error : '';

  for (const secret of secrets) {
    if (secret) message = message.split(secret).join('[redacted]');
  }
  message = message
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[alamat email]')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, 240);

  return `Resend HTTP ${response.status}${message ? `: ${message}` : ''}`;
}
