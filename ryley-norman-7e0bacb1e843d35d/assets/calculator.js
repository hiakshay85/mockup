/* The mortgage calculator page. Math lives in mortgage.js. Nothing typed here leaves the visitor's browser. */
{
const $ = i => document.getElementById(i), num = e => +String(e.value).replace(/[^\d.]/g, '') || 0;
const group = v => Math.round(v).toLocaleString('en-CA'), pick = n => document.querySelector(`input[name=${n}]:checked`).value;
const S = {price: 550000, pct: 10, taxTouched: false};
const start = +(location.hash.match(/price=(\d+)/) || [])[1];
if (start >= 50000 && start <= 5000000) S.price = start;
S.pct = Math.max(S.pct, minDown(S.price) / S.price * 100);

const COLORS = ['#007D6C', '#C08A2A', '#3E7CB1', '#B0563B'];
const fill = (e, lo, hi) => e.style.setProperty('--p', Math.min(100, Math.max(0, (e.value - lo) / (hi - lo) * 100)) + '%');
let last;

function draw(from) {
  const price = S.price, down = Math.round(price * S.pct / 100), need = minDown(price), short = down < need - 1;
  if (from !== $('price')) $('price').value = group(price);
  if (from !== $('priceR')) $('priceR').value = price;
  if (from !== $('down')) $('down').value = group(down);
  if (from !== $('pct')) $('pct').value = +S.pct.toFixed(2);
  if (from !== $('pctR')) $('pctR').value = S.pct;
  fill($('priceR'), 150000, 1500000); fill($('pctR'), 5, 50);
  $('priceR').setAttribute('aria-valuetext', cad(price)); $('pctR').setAttribute('aria-valuetext', S.pct.toFixed(1) + '%');
  if (!S.taxTouched) $('tax').value = group(price * RULES.propertyTax);

  let years = +pick('years'), note = '';
  const insured = S.pct < 19.9999, can30 = $('first').checked;
  $('firstBox').hidden = !(insured && years === 30);
  if (insured && years === 30 && !can30) { years = 25; note = 'With less than 20% down, 30 years is for first-time buyers and newly built homes. These numbers use 25 years.' }
  $('note30').hidden = !note; $('note30').textContent = note;

  $('short').hidden = !short;
  if (short) $('shortText').textContent = price >= RULES.insuredLimit
    ? `Homes at $1,500,000 or more need at least 20% down, which is ${cad(need)}.`
    : `The minimum down payment on ${cad(price)} is ${cad(need)}.`;

  const often = pick('often'), perYear = often === 'month' ? 12 : 26;
  const rate = $('rate').value.trim() === '' ? RULES.rate : num($('rate')); // an empty box uses the example rate
  const m = mortgage({price, down: short ? need : down, years, rate, variable: pick('kind') === 'variable', perYear, faster: often === 'fast'});
  const tax = num($('tax')) / 12, heat = num($('heat')), condo = num($('condo')), shownDown = short ? need : down;
  const word = {month: 'a month', two: 'every two weeks', fast: 'every two weeks, accelerated'}[often];
  $('pay').textContent = $('payMini').textContent = cad(m.payment); $('per').textContent = $('perMini').textContent = word;
  $('basis').textContent = `${cad(m.loan)} mortgage over ${years} years at ${rate}%` + (short ? ', using the minimum down payment' : '');
  $('oAll').textContent = cad(m.monthly + tax + heat + condo);
  $('oIns').textContent = m.premium ? cad(m.premium) : 'None';
  $('oInsNote').textContent = m.premium ? `${m.pct}% added to the mortgage` : 'Not required at 20% down or more';
  $('oStress').textContent = cad(m.stressMonthly); $('oStressNote').textContent = `Monthly payment at ${+m.stressRate.toFixed(2)}%`;
  $('oCash').textContent = cad(shownDown + price * RULES.deedTransfer); $('oCashNote').textContent = `Down payment plus ${cad(price * RULES.deedTransfer)} Halifax deed transfer tax`;
  $('oInc').textContent = cad((m.stressMonthly + tax + heat + condo / 2) * 12 / .39);

  const parts = [['Mortgage principal', m.monthly - m.firstInterest], ['Mortgage interest', m.firstInterest], ['Property tax', tax], ['Heat and condo fees', heat + condo]], all = parts.reduce((a, p) => a + p[1], 0);
  $('bar').innerHTML = parts.map((p, i) => p[1] > .5 ? `<i style="flex:${p[1]} 0 0;background:${COLORS[i]}" title="${p[0]}: ${cad(p[1])}"></i>` : '').join('');
  $('key').innerHTML = parts.map((p, i) => `<li><i style="background:${COLORS[i]}"></i>${p[0]}<b>${cad(p[1])}</b></li>`).join('') + `<li class="t">Total in the first month<b>${cad(all)}</b></li>`;
  const five = m.yearly[Math.min(5, m.yearly.length - 1)];
  $('sub5').textContent = `After five years you would owe ${cad(five.balance)}. Paid off in ${m.length % 1 ? m.length.toFixed(1) : m.length} years, with ${cad(m.interest)} in interest if the rate never changed.`;
  $('rows').innerHTML = m.yearly.slice(1).map(y => `<tr><td>${Math.ceil(y.year)}</td><td>${cad(y.principal)}</td><td>${cad(y.interest)}</td><td>${cad(y.balance)}</td></tr>`).join('');
  last = m; plot(m);
}

/* Balance chart */
let W = 560;
const H = 250, L = 52, R = 8, T = 12, B = 30;
let X, Y;
function plot(m) {
  W = $('plot').clientWidth || 560;
  const end = Math.ceil(m.length), top = m.loan, unit = [50000, 100000, 200000, 250000, 500000, 1000000].find(u => top / u <= 5) || 2000000, max = Math.ceil(top / unit) * unit;
  X = y => L + y / end * (W - L - R); Y = v => T + (1 - v / max) * (H - T - B);
  const pts = m.yearly.map(y => `${X(y.year).toFixed(1)},${Y(y.balance).toFixed(1)}`).join(' L');
  let g = '';
  for (let v = 0; v <= max; v += unit) g += `<path d="M${L} ${Y(v)}H${W - R}" stroke="#DCE6E3"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? '$' + v / 1000 + 'K' : '$0'}</text>`;
  const gap = W < 420 && end > 15 ? 10 : 5;
  for (let y = 0; y <= end; y += gap) g += `<text x="${X(y)}" y="${H - 8}" text-anchor="${y ? y === end ? 'end' : 'middle' : 'start'}">${y ? 'Year ' + y : 'Today'}</text>`;
  $('plot').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mortgage balance falling from ${cad(m.loan)} to zero over ${end} years. The table below has every year.">${g}<path d="M${X(0)},${Y(0)} L${pts} L${X(m.length)},${Y(0)}Z" fill="#007D6C" opacity=".12"/><path d="M${pts}" fill="none" stroke="#007D6C" stroke-width="2"/><g id="dot" visibility="hidden"><path id="dl" stroke="#C6973A" stroke-width="1.5"/><circle id="dc" r="5" fill="#007D6C" stroke="#fff" stroke-width="2"/></g></svg><div class="tip" id="tip" hidden></div>`;
}
const read = e => {
  const b = $('plot').getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = last.yearly.reduce((a, c) => Math.abs(X(c.year) - x) < Math.abs(X(a.year) - x) ? c : a);
  $('dot').setAttribute('visibility', 'visible'); $('dl').setAttribute('d', `M${X(y.year)} ${T}V${H - B}`);
  $('dc').setAttribute('cx', X(y.year)); $('dc').setAttribute('cy', Y(y.balance));
  const t = $('tip'); t.hidden = false; t.innerHTML = `${y.year ? 'Year ' + Math.ceil(y.year) : 'Today'}<br><b>${cad(y.balance)}</b> left`;
  const half = t.offsetWidth / 2; t.style.left = Math.min(b.width - half, Math.max(half, X(y.year) / W * b.width)) + 'px';
};
$('plot').addEventListener('pointermove', read); $('plot').addEventListener('pointerdown', read);
$('plot').addEventListener('pointerleave', () => { $('tip').hidden = true; $('dot').setAttribute('visibility', 'hidden') });

/* Inputs */
const setPrice = (v, from) => { S.price = Math.min(10000000, Math.max(0, v)); draw(from) };
$('price').oninput = e => setPrice(num(e.target), e.target); $('priceR').oninput = e => setPrice(+e.target.value, e.target);
$('down').oninput = e => { S.pct = S.price ? Math.min(100, num(e.target) / S.price * 100) : 0; draw(e.target) };
$('pct').oninput = e => { S.pct = Math.min(100, num(e.target)); draw(e.target) };
$('pctR').oninput = e => { S.pct = +e.target.value; draw(e.target) };
$('useMin').onclick = () => { S.pct = minDown(S.price) / S.price * 100; draw(); $('down').focus() };
$('tax').oninput = e => { S.taxTouched = true; draw(e.target) };
for (const i of ['rate', 'heat', 'condo', 'first']) $(i).oninput = e => draw(e.target);
document.querySelectorAll('.seg input').forEach(e => e.onchange = () => draw(e));
for (const i of ['price', 'down', 'tax']) $(i).onblur = () => draw();
$('calc').onsubmit = e => e.preventDefault();
$('rate').value = RULES.rate; draw();
addEventListener('resize', () => last && plot(last));

/* Phone: keep the payment in view while the big result is off screen */
new IntersectionObserver(es => es.forEach(e => $('mini').toggleAttribute('data-off', e.isIntersecting || e.boundingClientRect.top < 0))).observe($('pay'));
}
