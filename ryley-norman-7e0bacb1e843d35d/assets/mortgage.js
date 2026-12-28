/* Mortgage math for Canada. Used by the calculator page and the quick payment strips.
   Check the figures in RULES once a year, or when the federal rules, the insurance premiums
   or Halifax tax rates change. All were checked on December 28, 2026. */
const RULES = {
  rate: 4.39,                       // starting example rate, lowest 5-year fixed on ratehub.ca
  insuredLimit: 1500000,            // homes at or above this price need 20% down
  premium25: [[65,.6],[75,1.7],[80,2.4],[85,2.8],[90,3.1],[95,4]],   // CMHC, % of the mortgage
  premium30: [[85,3],[90,3.3],[95,4.2]],                             // CMHC, 30-year amortization
  deedTransfer: .015,               // Halifax Regional Municipality
  propertyTax: .01135,              // Halifax urban residential rate, 2026/27, all parts added up
  stress: r => Math.max(r + 2, 5.25)
};
const minDown = price => price >= RULES.insuredLimit ? price * .2
  : Math.min(price, 500000) * .05 + Math.max(0, price - 500000) * .1;

function mortgage({price, down, years, rate, variable, perYear = 12, faster}) {
  const base = Math.max(0, price - down), ltv = price ? base / price * 100 : 0;
  const table = years > 25 ? RULES.premium30 : RULES.premium25;
  const pct = ltv > 80.0001 ? table.find(t => ltv <= t[0] + .0001)?.[1] ?? 0 : 0;
  const premium = base * pct / 100, loan = base + premium;
  // Fixed-rate mortgages in Canada compound twice a year. Variable ones usually compound monthly.
  const step = (r, n) => variable ? (1 + r / 1200) ** (12 / n) - 1 : (1 + r / 200) ** (2 / n) - 1;
  const pay = (r, n) => { const i = step(r, n), k = years * n; return i ? loan * i / (1 - (1 + i) ** -k) : loan / k };
  const monthly = pay(rate, 12), payment = faster ? monthly / 2 : pay(rate, perYear);
  const yearly = [{year: 0, balance: loan, interest: 0, principal: 0}];
  let left = loan, i = step(rate, perYear), sumI = 0, n = 0;
  while (left > .5 && n < 61 * perYear) {
    const int = left * i, prin = Math.min(left, payment - int);
    if (prin <= 0) break;
    left -= prin; sumI += int; n++;
    if (n % perYear === 0 || left <= .5) yearly.push({year: n / perYear, balance: Math.max(0, left), interest: sumI, principal: loan - left});
  }
  return {base, ltv, pct, premium, loan, monthly, payment, yearly, interest: sumI, length: n / perYear,
    firstInterest: loan * step(rate, 12), stressRate: RULES.stress(rate), stressMonthly: pay(RULES.stress(rate), 12)};
}
const cad = (v, d = 0) => new Intl.NumberFormat('en-CA', {style: 'currency', currency: 'CAD', maximumFractionDigits: d, minimumFractionDigits: d, currencyDisplay: 'narrowSymbol'}).format(v);

/* Quick strip: one slider, 10% down, 25 years. */
document.querySelectorAll('.quick').forEach(q => {
  const s = q.querySelector('input'), show = () => {
    const price = +s.value, down = Math.max(price * .1, minDown(price)), m = mortgage({price, down, years: 25, rate: RULES.rate});
    s.style.setProperty('--p', (price - s.min) / (s.max - s.min) * 100 + '%');
    s.setAttribute('aria-valuetext', cad(price));
    q.querySelector('.v').textContent = cad(price);
    q.querySelector('output b').textContent = cad(m.monthly);
    q.querySelector('.btn').href = q.querySelector('.btn').href.split('#')[0] + '#price=' + price;
  };
  s.oninput = show; show();
});
