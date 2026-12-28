/* Header, phone menu, forms. Shared by every page except the home page, which carries its own copy. */
{
const $ = i => document.getElementById(i), nav = $('nav'), menu = $('menu');
if (self !== top && innerWidth <= 420) document.documentElement.style.scrollbarWidth = 'none'; // phone preview only
addEventListener('scroll', () => $('top').classList.toggle('on', scrollY > innerHeight * .6), {passive: true});
const shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open menu') };
menu.onclick = () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Close menu' : 'Open menu') };
nav.onclick = e => { if (e.target.closest('a')) shut() };
addEventListener('keydown', e => { if (e.key === 'Escape') shut() });
document.querySelectorAll('form.msg').forEach(f => f.onsubmit = e => { e.preventDefault(); f.querySelector('.sent').hidden = false });
const find = $('find');
if (find) find.onsubmit = e => { e.preventDefault(); open('https://ryleynorman.idxbroker.com/' + $('type').value, '_blank', 'noopener') };
const g = $('gq');
if (g) g.oninput = () => { const q = g.value.trim().toLowerCase(); let n = 0; document.querySelectorAll('.gl div').forEach(d => { d.hidden = q && !d.textContent.toLowerCase().includes(q); n += !d.hidden }); $('gn').textContent = q ? (n ? n + (n === 1 ? ' term' : ' terms') + ' found' : 'No term matches. Ask Ryley instead.') : '' };
const ticks = document.querySelectorAll('.tick input');
ticks.forEach(t => t.onchange = () => { const n = [...ticks].filter(x => x.checked).length; $('tn').textContent = n === ticks.length ? 'All six covered. You are ready to book.' : n + ' of ' + ticks.length + ' covered' });
const chips = document.querySelectorAll('.chips button');
chips.forEach(c => c.onclick = () => { chips.forEach(x => x.setAttribute('aria-pressed', x === c)); document.querySelectorAll('.list a').forEach(a => a.hidden = c.dataset.t !== 'all' && a.dataset.t !== c.dataset.t) });
}
