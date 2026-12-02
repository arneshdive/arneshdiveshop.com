// One-off data migration: rewrite stored phone numbers to E.164
// ("+6281234567890"), the single format the app now writes (see lib/phone).
//
// Dry-run by default - prints what would change and touches nothing:
//   pnpm tsx lib/scripts/backfill-phone-e164.ts
// Apply (writes a JSON snapshot of the old values first, for rollback):
//   pnpm tsx lib/scripts/backfill-phone-e164.ts --apply
//
// Safe to skip or re-run: the app reads every legacy format correctly, and
// rows already in E.164 are left alone. Values that can't be parsed are
// reported and never modified. checkout_sessions is intentionally skipped
// (short-lived rows; old international ones lack a country code).
import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';
import { writeFile } from 'node:fs/promises';
import { toE164 } from '../phone';

config({ path: '.env.local' });
config({ path: '.env' });

// `country` = SQL for the country a number WITHOUT a calling code belongs to.
// Old international checkouts stored numbers as typed (e.g. "4155552671"),
// so reading those as Indonesian would rewrite them into wrong +62 numbers.
const TARGETS = [
  // address book is Indonesia-only
  { table: 'addresses', column: 'phone', country: `'ID'` },
  { table: 'orders', column: 'shipping_phone', country: `coalesce(shipping_country_code, 'ID')` },
  // a customer may have ordered from abroad: use their latest order's country
  {
    table: 'customers',
    column: 'phone',
    country: `coalesce((select o.shipping_country_code from orders o where o.customer_id = customers.id order by o.created_at desc limit 1), 'ID')`,
  },
  { table: 'shop_settings', column: 'phone', country: `'ID'` },
] as const;

// A number with no "+" is only rewritten if it clearly is Indonesian
// ("0…" trunk prefix or "62…"), or it belongs to a known non-ID country.
function safeToE164(raw: string, country: string): string | null {
  const compact = raw.trim();
  if (compact.startsWith('+')) return toE164(compact);
  if (country !== 'ID') return toE164(compact, country);
  const digits = compact.replace(/\D/g, '');
  if (digits.startsWith('0') || digits.startsWith('62')) return toE164(compact, 'ID');
  return null; // ambiguous - leave as is, report it
}

const mask = (v: string) => v.replace(/\d(?=\d{4})/g, '•');

async function main() {
  const apply = process.argv.includes('--apply');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const sql = neon(process.env.DATABASE_URL);

  const changes: { table: string; column: string; id: string; from: string; to: string }[] = [];
  const unparseable: { table: string; id: string; value: string }[] = [];

  for (const { table, column, country } of TARGETS) {
    const rows = (await sql.query(
      `select id, ${column} as phone, ${country} as country from ${table} where ${column} is not null and ${column} <> ''`
    )) as { id: string; phone: string; country: string }[];
    for (const row of rows) {
      const next = safeToE164(row.phone, row.country);
      if (!next) unparseable.push({ table, id: row.id, value: row.phone });
      else if (next !== row.phone) changes.push({ table, column, id: row.id, from: row.phone, to: next });
    }
  }

  console.log(`${changes.length} value(s) to rewrite:`);
  for (const c of changes) console.log(`  ${c.table}.${c.column} ${c.id}: ${mask(c.from)} -> ${mask(c.to)}`);
  if (unparseable.length) {
    console.log(`\n${unparseable.length} value(s) ambiguous/unparseable (left unchanged):`);
    for (const u of unparseable) console.log(`  ${u.table} ${u.id}: ${mask(u.value)}`);
  }

  if (!apply) {
    console.log('\nDry run - nothing written. Re-run with --apply to write.');
    return;
  }
  if (changes.length === 0) return;

  const snapshot = `phone-backfill-snapshot-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  await writeFile(snapshot, JSON.stringify(changes, null, 2), { flag: 'wx' });
  console.log(`\nSnapshot of old values written to ${snapshot} (contains personal data - keep it private, delete once verified).`);

  let updated = 0;
  for (const c of changes) {
    // Guard on the old value so a row edited meanwhile isn't overwritten.
    const result = (await sql.query(
      `update ${c.table} set ${c.column} = $1 where id = $2 and ${c.column} = $3 returning id`,
      [c.to, c.id, c.from]
    )) as unknown[];
    updated += result.length;
  }
  console.log(`Updated ${updated}/${changes.length} value(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
