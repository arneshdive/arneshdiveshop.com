import { describe, expect, it } from 'vitest';
import { formatPhone, isSamePhone, isValidPhone, toE164, toWhatsAppDigits } from './index';

describe('toE164', () => {
  it.each([
    ['081234567890', '+6281234567890'],
    ['0812-3456-7890', '+6281234567890'],
    ['6281234567890', '+6281234567890'],
    ['+6281234567890', '+6281234567890'],
    ['+62 812-3456-7890', '+6281234567890'],
    ['812 3456 7890', '+6281234567890'],
    // legacy short form stored in the DB - must NOT become +62628...
    ['62812345678', '+62812345678'],
    ['0215551234', '+62215551234'],
    ['+65 9123 4567', '+6591234567'],
    ['0065 9123 4567', '+6591234567'],
  ])('%s -> %s', (input, expected) => {
    expect(toE164(input)).toBe(expected);
  });

  it('uses the default country for numbers without a code', () => {
    expect(toE164('91234567', 'SG')).toBe('+6591234567');
    expect(toE164('6591234567', 'SG')).toBe('+6591234567');
  });

  it('returns null for invalid input', () => {
    expect(toE164('')).toBeNull();
    expect(toE164(null)).toBeNull();
    expect(toE164('123')).toBeNull();
    expect(toE164('abc')).toBeNull();
  });
});

describe('isValidPhone', () => {
  it('accepts Indonesian mobiles in any legacy format', () => {
    for (const p of ['081234567890', '6281234567890', '+6281234567890', '62812345678']) {
      expect(isValidPhone(p)).toBe(true);
    }
  });
  it('rejects junk', () => {
    expect(isValidPhone('0812')).toBe(false);
    expect(isValidPhone('')).toBe(false);
  });
});

describe('formatPhone', () => {
  it('shows Indonesian numbers as +62 812-3456-7890 whatever the stored format', () => {
    expect(formatPhone('081234567890')).toBe('+62 812-3456-7890');
    expect(formatPhone('6281234567890')).toBe('+62 812-3456-7890');
    expect(formatPhone('+6281234567890')).toBe('+62 812-3456-7890');
  });
  it('formats landlines without the trunk prefix', () => {
    expect(formatPhone('0215551234')).toBe('+62 21 5551234');
  });
  it('formats international numbers', () => {
    expect(formatPhone('+6591234567')).toBe('+65 9123 4567');
  });
  it('does not turn a legacy international number without + into a +62 number', () => {
    expect(formatPhone('4155552671')).toBe('4155552671');
    expect(formatPhone('4155552671', 'US')).toBe('+1 415 555 2671');
  });
  it('returns unparseable values unchanged', () => {
    expect(formatPhone('12')).toBe('12');
    expect(formatPhone(null)).toBe('');
  });
});

describe('helpers', () => {
  it('toWhatsAppDigits', () => {
    expect(toWhatsAppDigits('0812-3456-7890')).toBe('6281234567890');
  });
  it('isSamePhone treats legacy formats as equal', () => {
    expect(isSamePhone('081234567890', '+6281234567890')).toBe(true);
    expect(isSamePhone('6281234567890', '081234567890')).toBe(true);
    expect(isSamePhone('081234567890', '081234567891')).toBe(false);
  });
});
