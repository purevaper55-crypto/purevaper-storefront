// The live dispatch clock in the top bar, and the working-day sums the product page shares.
// Everything runs on UK time, wherever the shopper is.
let uk;
export function UK() {
  if (uk) return uk;
  // 5pm for the whole site (the client, 2026-12-23; the live top bar still says 2PM). "Orders are processed Monday to Friday
  // (excluding UK public holidays)" (Delivery Information). To change the time, change it here and the words in nav.mjs.
  const CUTOFF = 17;
  const HOL = ['2026-12-25', '2026-12-28', '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-31', '2027-08-30', '2027-12-27', '2027-12-28'];
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const wall = () => { const p = Object.fromEntries(parts.formatToParts(new Date()).map(x => [x.type, x.value])); return { day: new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`), secs: p.hour * 3600 + p.minute * 60 + +p.second }; };
  const work = d => ![0, 6].includes(d.getUTCDay()) && !HOL.includes(d.toISOString().slice(0, 10));
  const next = d => { d = new Date(d); do d.setUTCDate(d.getUTCDate() + 1); while (!work(d)); return d; };
  const box = document.querySelector('.disp-t'), two = n => String(n).padStart(2, '0');
  let was = '';
  function tick() {
    const { day, secs } = wall(), left = CUTOFF * 3600 - secs, on = work(day) && left > 0;
    let html;
    if (on) html = `<span class="w">Order within</span> <b>${left >= 3600 ? Math.floor(left / 3600) + 'h ' : ''}${two(Math.floor(left / 60) % 60)}m ${two(left % 60)}s</b> <span class="w">for Same Day Dispatch</span><span class="n">Same Day Dispatch</span>`;
    else {
      const d = next(day), soon = d - day === 864e5, f = o => d.toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
      html = `<span class="w">Order now for dispatch</span><span class="n">Dispatch</span> <b>${soon ? 'tomorrow' : `<span class="w">${f({ weekday: 'long', day: 'numeric', month: 'long' })}</span><span class="n">${f({ weekday: 'short', day: 'numeric', month: 'short' })}</span>`}</b>`;
    }
    box.classList.toggle('soon', on && left <= 3600);
    if (html !== was) box.innerHTML = was = html;
  }
  if (box) { tick(); setInterval(tick, 1000); document.addEventListener('visibilitychange', () => document.hidden || tick()); }
  return uk = { wall, work, next, CUTOFF };
}
