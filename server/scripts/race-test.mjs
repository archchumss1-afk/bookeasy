// Fires several booking requests for the SAME slot at the SAME moment.
// If the double-booking guard works, exactly ONE succeeds and the rest get 409.
//
// Usage (the server must be running):
//   node scripts/race-test.mjs <apiUrl> <customerToken> <businessId> <serviceId> <date> <startTime> [count]
// Example:
//   node scripts/race-test.mjs http://localhost:5000/api eyJhbGci... 66a1... 66b2... 2026-12-22 10:00 8
// Pick a slot that is still free, and cancel the winning booking afterwards to reuse it.

const [, , api, token, businessId, serviceId, date, startTime, count = '5'] = process.argv;

if (!startTime) {
  console.log('Usage: node scripts/race-test.mjs <apiUrl> <customerToken> <businessId> <serviceId> <date> <startTime> [count]');
  process.exit(1);
}

const attempt = async () => {
  const res = await fetch(`${api}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ businessId, serviceId, date, startTime }),
  });
  const body = await res.json();
  return { status: res.status, message: body.message || 'booked' };
};

console.log(`Sending ${count} simultaneous requests for ${date} ${startTime} ...`);
const results = await Promise.all(Array.from({ length: Number(count) }, attempt));

const tally = {};
for (const r of results) tally[r.status] = (tally[r.status] || 0) + 1;
console.log('Status codes:', tally);
for (const [i, r] of results.entries()) console.log(`  request ${i + 1}: ${r.status} ${r.message}`);

const wins = results.filter((r) => r.status === 201).length;
const conflicts = results.filter((r) => r.status === 409).length;

const passed =
  results.length >= 2 &&
  wins === 1 &&
  conflicts === results.length - 1;

console.log(
  passed
    ? '\nPASS: Exactly one booking succeeded and all others returned 409.'
    : `\nFAIL: ${wins} successful bookings and ${conflicts} conflicts.`
);

process.exit(passed ? 0 : 1);