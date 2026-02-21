/**
 * AssessmentID generation
 * Format: RS-{E|W|F}-{YYYYMMDD}-{4CHAR}
 * Alphabet excludes ambiguous chars: 0/O, 1/I/L
 */

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 30 chars

type AssessmentTypePrefix = 'executive' | 'workshop_60' | 'full_115' | 'deep';

const PREFIX_MAP: Record<AssessmentTypePrefix, string> = {
  executive: 'E',
  workshop_60: 'W',
  full_115: 'F',
  deep: 'F', // Legacy deep maps to full
};

function randomChars(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return result;
}

export function generateAssessmentId(type: AssessmentTypePrefix): string {
  const prefix = PREFIX_MAP[type] || 'X';
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = randomChars(4);
  return `RS-${prefix}-${date}-${random}`;
}

export function generateAccessCode(): string {
  return randomChars(6);
}

/**
 * Parse an assessment display ID
 * Returns null if format is invalid
 */
export function parseAssessmentId(displayId: string): {
  type: string;
  date: string;
  code: string;
} | null {
  const match = displayId.match(/^RS-([EWF])-(\d{8})-([A-Z0-9]{4})$/);
  if (!match) return null;
  const typeMap: Record<string, string> = { E: 'executive', W: 'workshop_60', F: 'full_115' };
  return {
    type: typeMap[match[1]] || 'unknown',
    date: `${match[2].slice(0, 4)}-${match[2].slice(4, 6)}-${match[2].slice(6, 8)}`,
    code: match[3],
  };
}
