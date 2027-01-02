export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Move an account to a new email on this device. Progress, homework, posts and owned courses are all
 * stored under the email, so they move with it. Saves everything or nothing; returns whether it saved.
 * Reload the app afterwards: the stores read localStorage only when they load.
 */
export function moveAccountEmail({ accountsKey, profileKey, from, to, profile = {} }) {
  const fromKey = from.trim().toLowerCase();
  const isFrom = (email) => String(email || '').trim().toLowerCase() === fromKey;
  // Stored as "email", or as "user:email" (see ownerKey in journeyStore).
  const quotedFrom = new RegExp(`"(user:)?${from.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'gi');

  const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i));
  const before = keys.filter((key) => key.startsWith('coped_pulse_')).map((key) => [key, localStorage.getItem(key)]);

  const move = (key, text) => {
    if (key === accountsKey) {
      return JSON.stringify(
        JSON.parse(text).map((account) =>
          isFrom(account.email)
            ? {
                ...account,
                email: to,
                // The password hash was made with the old email, so keep that email as its salt.
                ...(account.passwordHash && { passwordSalt: account.passwordSalt || account.email }),
              }
            : account
        )
      );
    }
    if (!text.match(quotedFrom)) return text;
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return text; // plain text, such as lesson notes
    }
    // Leftovers of an account that no longer exists must not replace this account's own data.
    for (const prefix of ['', 'user:']) {
      if (data && Object.hasOwn(data, prefix + fromKey)) delete data[prefix + to];
    }
    const moved = JSON.parse(JSON.stringify(data).replace(quotedFrom, (_match, prefix = '') => JSON.stringify(prefix + to)));
    return JSON.stringify(key === profileKey ? { ...moved, ...profile, email: to } : moved);
  };

  try {
    const after = before.map(([key, text]) => [key, move(key, text)]);
    after.forEach(([key, text]) => localStorage.setItem(key, text));
    return true;
  } catch {
    before.forEach(([key, text]) => localStorage.setItem(key, text));
    return false;
  }
}
