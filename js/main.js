// Runs the card: bloom, greeting, card, letter.
(() => {
  const { Card } = globalThis;
  const $ = (id) => document.getElementById(id);
  const cover = $('cover'), letter = $('letter');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cloth = new Card.Cloth($('cloth'));
  const coverCloth = new Card.Cloth($('cover-cloth'));
  const posyCloth = new Card.Cloth($('posy'), { cloth: false });
  const FRAME = 1 / 12; // flowers are redrawn 12 times a second

  let scene, layout, snow, early;
  let time = 0; // seconds in this scene
  let clock = 0; // milliseconds since the page began playing
  let lastTick = null, lastDraw = -1;
  let from, to, delays, clear; // the change being stitched right now
  let settled = false; // paint the next picture without the pattern step

  const sharpness = () => Math.min(2, window.devicePixelRatio || 1);
  const blank = () => new Int8Array(layout.cols * layout.rows).fill(-1);

  function fillLetter() {
    const l = Card.letter;
    const text = (v) => (v === undefined || v === null ? '' : String(v)).trim();
    const put = (id, value) => { $(id).textContent = value; $(id).hidden = !value; };
    const message = l ? text(l.message)
      : 'The letter could not be read. Open letter.js and look for a missing quote, comma or backtick.';
    put('letter-to', `Dear ${text(l && l.to) || 'you'},`);
    put('letter-closing', text(l && l.closing));
    put('letter-from', text(l && l.from));
    $('letter-body').replaceChildren(...message.split(/\n\s*\n/).filter((p) => p.trim()).map((p) => {
      const el = document.createElement('p');
      el.textContent = p.trim();
      return el;
    }));
  }

  // Shrinks the text until the whole letter fits; past the smallest size it scrolls.
  function sizeLetter() {
    const page = $('letter-page'), card = $('card');
    card.classList.add('measuring');
    for (let size = 18; size >= 15; size -= 0.5) {
      page.style.fontSize = `${size}px`;
      if (letter.scrollHeight <= letter.clientHeight) break;
    }
    card.classList.remove('measuring');
  }

  // Stitches are always a whole number of screen pixels, so they stay crisp.
  function fit() {
    const dpr = sharpness();
    const w = innerWidth * dpr, h = innerHeight * dpr;
    const cell = Math.max(2, Math.round(h / 170));
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    cloth.resize(cols, rows, cell);
    cloth.canvas.style.width = `${(cols * cell) / dpr}px`;
    cloth.canvas.style.height = `${(rows * cell) / dpr}px`;
    layout = Card.layout(cols, rows);
    snow = new Card.Snow(cols, rows);

    const small = (target, across, down, width, grid) => {
      target.resize(across, down, Math.max(2, Math.ceil((width * dpr) / across)));
      target.finish(grid(across, down));
    };
    small(coverCloth, 84, 120, scene === 'letter' ? 300 : cover.clientWidth, Card.coverGrid);
    small(posyCloth, 42, 42, 150, Card.posyGrid);
  }

  // Sets up what the big cloth should show for the current scene.
  function prepare(previous) {
    from = previous || blank();
    clear = null;
    delays = null;
    if (scene === 'greeting') {
      const words = layout.words();
      to = layout.greeting();
      clear = Card.clearing(words, layout.cols);
      delays = Card.greetingDelays(words, layout.cols);
    } else if (scene === 'bloom') {
      to = layout.bloomAt(calm.matches ? Card.BLOOM_SECONDS : time);
    } else {
      to = blank();
      const leave = Float32Array.from(to, () => Math.random() * 0.7);
      delays = { leave, arrive: leave };
    }
    lastDraw = -1;
  }

  function picture() {
    if (scene === 'bloom') return to;
    const still = calm.matches;
    const grid = to.map((v, i) => (still || time >= delays.arrive[i] ? v : time >= delays.leave[i] ? -1 : from[i]));
    return snow.settle(grid, clear);
  }

  function go(next) {
    if (!layout) { early = next; return; } // still loading: do it once ready
    // Keep what is on the cloth now, minus the snow, so it can be unpicked.
    const previous = cloth.now && cloth.now.map((v) => (v === Card.SNOW ? -1 : v));
    const resetting = next === 'bloom';
    scene = next;
    time = 0;
    document.body.dataset.scene = next;
    cover.disabled = next !== 'card';
    letter.inert = next !== 'letter';
    if (resetting) { letter.scrollTop = 0; settled = true; }
    prepare(resetting ? null : previous);
    if (next === 'letter') setTimeout(() => scene === 'letter' && $('letter-to').focus({ preventScroll: true }), calm.matches ? 0 : 1500);
  }
  Card.go = go;

  function tick(now) {
    // Pauses with a hidden tab instead of jumping ahead.
    const step = lastTick === null ? 0 : Math.min(0.25, (now - lastTick) / 1000);
    lastTick = now;
    time += step;
    clock += step * 1000;

    if (scene === 'bloom' && time > (calm.matches ? 2 : Card.BLOOM_SECONDS + 0.5)) go('greeting');
    if (scene === 'greeting' && time > (calm.matches ? 2 : Card.GREETING_SECONDS)) go('card');

    if (time - lastDraw >= FRAME || lastDraw < 0) {
      if (scene === 'bloom' && !calm.matches) to = layout.bloomAt(time);
      if (!calm.matches && lastDraw >= 0) snow.fall(time - lastDraw);
      lastDraw = time;
      const grid = picture();
      if (settled || calm.matches) cloth.finish(grid);
      else cloth.show(grid, clock);
      settled = false;
    }
    requestAnimationFrame(tick);
  }

  document.addEventListener('click', () => { if (scene === 'bloom' || scene === 'greeting') go('card'); });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && (scene === 'bloom' || scene === 'greeting')) { e.preventDefault(); go('card'); }
  });
  cover.addEventListener('click', (e) => {
    e.stopPropagation();
    // The second half of a double tap on the intro should not open the card.
    if (scene === 'card' && time > 0.45) go('letter');
  });
  $('again').addEventListener('click', (e) => { e.stopPropagation(); go('bloom'); });

  let resizing;
  addEventListener('resize', () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => { sizeLetter(); fit(); prepare(null); settled = true; }, 120);
  });

  fillLetter();
  const ready = document.fonts.load('94px "Jersey 10"', 'Merry Christmas').catch(() => {});
  document.body.dataset.scene = scene = 'bloom';
  const body = Promise.all([400, 700].map((w) => document.fonts.load(`${w} 18px Bitter`))).catch(() => {});
  Promise.race([Promise.all([ready, body]), new Promise((r) => setTimeout(r, 2500))]).then(() => {
    sizeLetter();
    fit();
    prepare(null);
    if (early) go(early);
    requestAnimationFrame(tick);
  });
})();
