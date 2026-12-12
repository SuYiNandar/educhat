/** Public messages deliberately omit provider diagnostics. */
export function mapSupabaseAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('rate limit') || m.includes('too many requests')) return 'Too many attempts. Please wait and try again.'
  if (m.includes('not confirmed')) return 'Please confirm your email before signing in.'
  if (m.includes('invalid login credentials')) return 'Email or password is incorrect.'
  return 'Unable to complete authentication. Please try again.'
}
