/** Hash a PIN so it is never stored as plain digits. */
export async function hashPin(pin: string): Promise<string> {
  const bytes = new TextEncoder().encode(`vidya-pin:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** A multiplication an adult can do quickly but a young child can't: for "Forgot PIN". */
export function makeGrownUpQuestion(): { text: string; answer: string } {
  const a = 6 + Math.floor(Math.random() * 7); // 6..12
  const b = 13 + Math.floor(Math.random() * 7); // 13..19
  return { text: `${a} × ${b}`, answer: String(a * b) };
}
