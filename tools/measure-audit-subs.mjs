// Measure the eight audit subs at 44px Inter, wrapped at the framing widths.
import { createCanvas, registerFont } from 'canvas';
registerFont('/home/z/my-project/repo/public/fonts/Inter-400.ttf', { family: 'Inter', weight: '400' });
const ctx = createCanvas(1920, 1080).getContext('2d');
const SUBS = [
  'Interval fund, tender-offer, BDC or ELTIF? Ask for the exact repurchase language.',
  'Five percent of shares or of NAV? Measured on which date? Can the board upsize?',
  'Cash and securities are not the same as undrawn credit lines or new subscriptions.',
  'Model high requests, zero subscriptions and slow repayments — at the same time.',
  'How much of the book relies on unobservable inputs? An audit is not a live price.',
  'Management, incentive, share class, financing and underlying funds — net, not gross.',
  'Several quarters of requests, approvals and fulfilment rates — including outflow quarters.',
  'If a near-term liability depends on it, the liquidity mismatch is the first question.',
];
const QS = [
  'What is the legal obligation?', 'What is the denominator?', 'Where does the cash come from?',
  'What happens under a combined stress?', 'Who checks the marks?', 'What is the all-in cost?',
  'What does the history show?', 'What is this money for?',
];
const wrap = (text, maxW, size) => {
  ctx.font = `${size}px Inter`;
  const words = text.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
};
// framing A: qw = 1920-580-340 = 1000 -> wrap 904, question 62px
// framing C: qw = 1400 -> wrap 1304, question 72px
for (const [label, subW, qW, qSize] of [['A', 904, 904, 62], ['C', 1304, 1304, 72]]) {
  console.log(`── framing ${label}`);
  SUBS.forEach((s, i) => {
    const rows = wrap(s, subW, 44);
    const qRows = wrap(QS[i], qW, qSize);
    console.log(`  q${i + 1}: sub ${rows.length} rows | question ${qRows.length} rows`);
  });
}
