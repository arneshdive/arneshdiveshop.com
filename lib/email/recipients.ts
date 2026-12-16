const EMAIL_PATTERN = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

/**
 * Parses a list of emails typed into one field (comma, semicolon or newline
 * separated). Lowercases, drops duplicates, and reports anything malformed.
 */
export function parseEmailList(input: string | null | undefined): { emails: string[]; invalid: string[] } {
  const emails: string[] = [];
  const invalid: string[] = [];
  for (const part of (input ?? '').split(/[,;\n]/)) {
    const email = part.trim().toLowerCase();
    if (!email) continue;
    if (!EMAIL_PATTERN.test(email)) invalid.push(part.trim());
    else if (!emails.includes(email)) emails.push(email);
  }
  return { emails, invalid };
}
