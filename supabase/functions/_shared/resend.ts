export function resendFromAddress(): string {
  const configured = Deno.env.get('RESEND_FROM_EMAIL')?.trim();
  const address = configured || 'noreply@standupindoserang.com';

  if (!/^[^<>@\s]+@standupindoserang\.com$/i.test(address)) {
    throw new Error('RESEND_FROM_EMAIL harus memakai alamat di domain standupindoserang.com.');
  }

  return `Standupindo Serang <${address}>`;
}
