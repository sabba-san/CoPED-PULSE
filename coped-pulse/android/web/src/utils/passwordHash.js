// Local accounts keep only a SHA-256 hash salted with the email, never the plain password.
// shortcut: one fast hash with an email salt (no PBKDF2), fine for an offline device-only store; move to server auth once the API sync lands.
export async function hashPassword(email, password) {
  const data = new TextEncoder().encode(`${String(email).trim().toLowerCase()}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** True when the password matches the stored hash or a legacy plain entry. Passwordless (Google) accounts never match. */
export async function verifyAccountPassword(account, password) {
  if (account.passwordHash) {
    return account.passwordHash === (await hashPassword(account.passwordSalt || account.email, password));
  }
  return Boolean(account.password) && account.password === password;
}
