// Ideas to try: a small floating card that asks one question at a time, each leading to
// something to hear. The first asks for a place and a year and finds a river that was being
// measured there back then.
const SEEN_KEY = 'synthwork.ideas-seen';

const IDEAS = [
  {
    id: 'birth-year',
    q: 'What did your river sound like the year you were born?',
    text: 'Enter a place you love and a year. We\'ll find a nearby river that was already being measured.',
  },
  {
    q: 'Can you hear the year the dam closed?',
    text: 'A century of the Colorado River at Lees Ferry, one short phrase per year. Listen for the moment it changes.',
    play: [['Hear the century', 'A Century of Floods · 1922–2025']],
  },
  {
    q: 'Which one sounds like a river making its own decisions?',
    text: 'The same place on the Colorado River, 67 years apart.',
    play: [['1957', 'Wild Colorado · 1957'], ['2024', 'Engineered Colorado · 2024']],
  },
  {
    q: 'If a river went silent, who would notice first?',
    text: 'The Arkansas River at Dodge City, Kansas. Play 1950, then 2006. Nothing is broken: pumping and diversions left it dry all year.',
    play: [['1950', 'Arkansas River · 1950'], ['2006', 'Arkansas River · 2006']],
  },
  {
    q: 'What does a drought sound like?',
    text: 'The Cache la Poudre in Fort Collins, Colorado, in a drought summer and a big snow year.',
    play: [['Dry: 2002', 'Poudre Drought · 2002'], ['Wet: 2023', 'Poudre Wet Year · 2023']],
  },
];

const button = (text, onClick, className = '') => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, className });
  b.addEventListener('click', onClick);
  return b;
};

export class IdeasCard {
  // host: { findPlace, nearestGauges, fetchDaily, unlock, playPreset, playYear }
  constructor(root, host) {
    this.root = root;
    this.host = host;
    this.i = 0;
    this.token = 0; // a newer search or idea replaces an older one
    this.opener = document.querySelector(`[aria-controls="${root.id}"]`);
    root.innerHTML = `
      <button type="button" class="ideas-close" aria-label="Close">✕</button>
      <h3 class="ideas-q"></h3>
      <p class="ideas-text"></p>
      <div class="ideas-body"></div>
      <div class="ideas-foot"><span class="ideas-count"></span></div>`;
    root.querySelector('.ideas-close').addEventListener('click', () => this.close());
    root.querySelector('.ideas-foot').append(button('Another idea →', () => this.show((this.i + 1) % IDEAS.length), 'ideas-next'));
    // Keep typing here from playing the computer-keyboard piano; Esc closes the card.
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
      if (e.target.matches('input')) e.stopPropagation();
    });
    this.show(0);
  }

  toggle() { if (this.root.hidden) this.open(); else this.close(); }
  open() { this.root.hidden = false; this.opener?.setAttribute('aria-expanded', 'true'); this.remember(); }
  close() {
    const inside = this.root.contains(document.activeElement);
    this.root.hidden = true;
    this.opener?.setAttribute('aria-expanded', 'false');
    if (inside) this.opener?.focus();
  }
  remember() { this.seen = true; try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* storage blocked */ } }

  // Open by itself once per browser, a moment after the first song stops.
  offerOnce(stillQuiet) {
    if (this.seen === undefined) {
      try { this.seen = !!localStorage.getItem(SEEN_KEY); } catch { this.seen = false; }
    }
    if (this.seen) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (!this.seen && stillQuiet()) this.open(); }, 900);
  }

  show(i) {
    this.i = i;
    this.token++;
    const idea = IDEAS[i];
    this.root.querySelector('.ideas-q').textContent = idea.q;
    this.root.querySelector('.ideas-text').textContent = idea.text;
    this.root.querySelector('.ideas-count').textContent = `${i + 1} of ${IDEAS.length}`;
    const body = this.root.querySelector('.ideas-body');
    body.replaceChildren();
    if (idea.id === 'birth-year') this.birthYearForm(body);
    else {
      const row = Object.assign(document.createElement('div'), { className: 'ideas-play' });
      row.append(...idea.play.map(([label, preset]) => button(`▶ ${label}`, () => { this.host.unlock(); this.host.playPreset(preset); })));
      body.append(row);
    }
  }

  birthYearForm(body) {
    const now = new Date().getFullYear();
    const form = document.createElement('form');
    form.className = 'ideas-form';
    form.innerHTML = `
      <label>Place<input name="place" type="text" maxlength="60" placeholder="ZIP or town, ST" autocomplete="off" required></label>
      <label>Year<input name="year" type="text" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="1985" autocomplete="off" required></label>
      <button type="submit">Find it</button>`;
    const result = Object.assign(document.createElement('div'), { className: 'ideas-result' });
    result.setAttribute('aria-live', 'polite');
    body.append(form, result);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const place = form.place.value.trim(), year = Number(form.year.value);
      const last = now - 1; // the latest complete year
      if (!(year >= 1890 && year < last)) { result.textContent = `Pick a year from 1890 to ${last - 1}.`; return; }
      const token = ++this.token;
      const current = () => token === this.token;
      result.textContent = 'Looking for a river…';
      try {
        const found = await this.findRiver(place, year, last, current);
        if (!current()) return;
        if (!found) { result.textContent = `No river gauge within 150 miles has a full record for both ${year} and ${last}. Try a later year or another place.`; return; }
        const { gauge, low, high } = found;
        const name = document.createElement('p');
        name.innerHTML = '<strong></strong> <span></span>';
        name.querySelector('strong').textContent = gauge.name;
        name.querySelector('span').textContent = `· ${gauge.miles < 10 ? gauge.miles.toFixed(1) : Math.round(gauge.miles)} miles away`;
        const row = Object.assign(document.createElement('div'), { className: 'ideas-play' });
        row.append(...[year, last].map((y) => button(`▶ ${y}`, () => { this.host.unlock(); this.host.playYear(gauge.site, y, low, high); })));
        const note = Object.assign(document.createElement('p'), {
          className: 'ideas-note',
          textContent: 'What do you notice? Two years can differ just because of the weather. It takes decades to hear a trend.',
        });
        result.replaceChildren(name, row, note);
      } catch (err) {
        if (current()) result.textContent = `${err.message}.`;
      }
    });
  }

  // The nearest gauge with nearly complete records for both years, and one flow range that
  // covers the two, so the same pitch means the same flow in each.
  async findRiver(place, year, last, current) {
    const { host } = this;
    const point = await host.findPlace(place);
    if (!current()) return null;
    for (const gauge of await host.nearestGauges(point.lat, point.lon, 5, `${year}-01-01`)) {
      const years = await Promise.all([year, last].map((y) => host.fetchDaily(gauge.site, `${y}-01-01`, `${y}-12-31`)));
      if (!current()) return null;
      const [a, b] = years.map((rows) => rows.map((r) => r.value).filter((v) => v != null));
      if (a.length < 330 || b.length < 330) continue;
      const high = Math.max(...a, ...b);
      if (!(high > 0)) continue; // dry in both years
      const low = Math.min(high / 2, Math.max(high / 10000, Math.min(...a, ...b)));
      return { gauge, low, high };
    }
    return null;
  }
}
