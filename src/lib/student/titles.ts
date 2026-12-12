/** Display-only title rules. Never write or replace the stored title. */
const greetings = new Set([
  'hi', 'hello', 'hey', 'goodmorning', 'goodafternoon', 'goodevening',
  'สวัสดี', 'สวัสดีครับ', 'สวัสดีค่ะ', 'สวัสดีคะ', 'หวัดดี',
  'မင်္ဂလာပါ', 'မင်္ဂလာပါခင်ဗျာ', 'မင်္ဂလာပါရှင်', 'ဟယ်လို',
]);
export function isGreeting(text: string) {
  return greetings.has(text.normalize('NFC').toLocaleLowerCase().replace(/[\p{P}\p{S}\s]+/gu, ''));
}
export function needsDerivedTitle(title: string | null | undefined) {
  return !title?.trim() || title === 'New Chat' || isGreeting(title);
}
export function conversationTitle(
  storedTitle: string | null | undefined,
  subject: string | null | undefined,
  messages: Array<{ role: string; content: string }>,
) {
  if (!needsDerivedTitle(storedTitle)) return storedTitle!;
  // Match the bounded title query used by history and sidebar, including the long-greeting edge case.
  const question = messages.filter(m => m.role === 'user').slice(0, 12).find(m => m.content.trim() && !isGreeting(m.content));
  if (question) return Array.from(question.content.trim().replace(/\s+/g, ' ')).slice(0, 50).join('');
  return `${subject?.trim() || 'Subject'} · New conversation`;
}
