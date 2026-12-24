// Where the flowers grow, and how long each part takes.
(() => {
  const Card = (globalThis.Card = globalThis.Card || {});
  const HEIGHT = 800; // scenes are designed 800 units tall
  const MODULE = 394; // one phone-wide group of flowers
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (t) => Math.min(1, Math.max(0, t));
  const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
  const easeInOut = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

  const row = ([type, x, y, scale, rot, rootX, rootY, curve]) => ({ type: { t: 'tulip', l: 'lily', b: 'bud' }[type], x, y, scale, rot, rootX, rootY, curve });

  const BLOOM = [
    ['t', 62, 330, 0.95, 0, 120, 840, -40], ['t', 318, 300, 1, 0, 290, 840, 50],
    ['b', 150, 170, 0.9, -0.2, 190, 840, -30], ['l', 255, 190, 0.95, 0.3, 215, 840, 40],
    ['t', 196, 400, 1.15, 0, 196, 840, 10], ['l', 92, 470, 1.05, -0.4, 150, 850, -30],
    ['l', 312, 480, 1.15, 0.5, 260, 850, 30], ['t', 40, 640, 1, -0.1, 70, 860, -10],
    ['t', 352, 660, 1, 0.1, 330, 860, 10], ['l', 196, 625, 1.2, 0.1, 196, 860, 0],
  ].map(row);
  const GREETING = [
    ['t', 60, 640, 0.95, 0, 60, 860, -10], ['t', 336, 628, 1, 0, 330, 860, 10],
    ['b', 28, 560, 0.8, -0.1, 20, 860, 0], ['l', 130, 690, 0.95, -0.4, 120, 870, 0],
    ['t', 205, 660, 0.85, 0, 200, 860, 0], ['l', 275, 715, 1, 0.4, 270, 870, 0],
    ['l', 330, 95, 0.9, 0.6, 420, -60, 0], ['l', 60, 80, 0.95, -0.5, -40, -60, 0],
  ].map(row);
  const COVER = [
    ['t', 95, 330, 0.95, 0, 140, 840, -20], ['t', 305, 330, 0.95, 0, 260, 840, 20],
    ['l', 200, 235, 1.15, 0.15, 200, 840, 0], ['b', 300, 190, 0.8, 0.2, 230, 840, 40],
    ['b', 98, 190, 0.8, -0.2, 180, 840, -40], ['l', 110, 470, 1.05, -0.5, 170, 840, -10],
    ['l', 290, 480, 1.1, 0.5, 240, 840, 10], ['t', 200, 520, 1.15, 0, 200, 840, 0],
  ].map(row);
  const POSY = [
    ['t', 55, 95, 0.62, 0, 60, 260, 0], ['l', 112, 120, 0.6, 0.3, 105, 260, 0],
    ['t', 160, 85, 0.6, 0, 152, 260, 0],
  ].map(row);

  // Repeat the phone-wide group across wide screens, mirroring every other one.
  function spread(plants, width) {
    const left = width / 2 - MODULE / 2;
    const extra = Math.ceil(Math.max(0, left) / MODULE);
    const out = [];
    for (let k = -extra; k <= extra; k++)
      plants.forEach((p, i) => {
        const flip = k % 2 !== 0;
        const x = (v) => left + k * MODULE + (flip ? MODULE - v : v);
        out.push({
          ...p, x: x(p.x), rootX: x(p.rootX),
          rot: flip ? -p.rot : p.rot, curve: flip ? -p.curve : p.curve,
          delay: (i / plants.length) * 1.7 + (Math.abs(k) % 3) * 0.05,
        });
      });
    return out;
  }

  const grown = (plants) => plants.flatMap((p) => Card.plant(p, 1, 1));

  Card.BLOOM_SECONDS = 6;
  Card.GREETING_SECONDS = 4.8;

  // cols and rows describe the stitch grid covering the screen.
  Card.layout = (cols, rows) => {
    const scale = (rows * Card.CELL) / HEIGHT;
    const width = (cols * Card.CELL) / scale;
    const bloom = spread(BLOOM, width), greeting = spread(GREETING, width);
    const sample = (draw) => Card.sample((ctx) => { ctx.scale(scale, scale); draw(ctx); }, cols, rows);

    const words = (ctx) => {
      const fit = Math.min(1, width / 356);
      ctx.fillStyle = '#f2bf45';
      ctx.textAlign = 'center';
      ctx.font = `${118 * fit}px "Jersey 10"`;
      ctx.fillText('Merry', width / 2, 335);
      ctx.font = `${94 * fit}px "Jersey 10"`;
      ctx.fillText('Christmas', width / 2, 415);
    };

    return {
      cols, rows,
      bloomAt: (seconds) => sample((ctx) => Card.drawShapes(ctx, bloom.flatMap((p) => {
        const t = seconds - p.delay;
        return Card.plant(p, easeOut(t / 2.4), easeInOut((t - 1.7) / 2.2));
      }))),
      greeting: () => sample((ctx) => { Card.drawShapes(ctx, grown(greeting)); words(ctx); }),
      words: () => sample(words),
    };
  };

  Card.coverGrid = (cols, rows) => Card.sample((ctx) => {
    const scale = (cols * Card.CELL) / MODULE;
    ctx.scale(scale, scale);
    ctx.translate(0, -118);
    Card.drawShapes(ctx, grown(COVER));
  }, cols, rows);

  Card.posyGrid = (cols, rows) => Card.sample((ctx) => Card.drawShapes(ctx, grown(POSY)), cols, rows);

  // When each old stitch leaves and each new one arrives, in seconds.
  // Flowers unpick and regrow at random; the words are sewn from left to right.
  Card.greetingDelays = (words, cols) => {
    let first = cols, last = 0;
    words.forEach((v, i) => { if (v >= 0) { first = Math.min(first, i % cols); last = Math.max(last, i % cols); } });
    const leave = Float32Array.from(words, (v) => Math.random() * (v >= 0 ? 0.6 : 0.9));
    const arrive = leave.map((t, i) =>
      words[i] >= 0 ? mix(0.7, 2.2, ((i % cols) - first) / Math.max(1, last - first)) + Math.random() * 0.12 : t);
    return { leave, arrive };
  };

  // Stitched snow. It only ever covers bare cloth and stays off `keepClear`.
  Card.Snow = class {
    constructor(cols, rows) {
      this.cols = cols;
      this.rows = rows;
      this.flakes = Array.from({ length: Math.round(cols * rows * 0.006) }, () => ({
        c: Math.floor(Math.random() * cols), r: Math.random() * rows, speed: mix(3, 8, Math.random()),
      }));
    }
    fall(seconds) {
      for (const f of this.flakes) {
        f.r += f.speed * seconds;
        if (Math.random() < 0.25 * seconds) f.c += Math.random() < 0.5 ? -1 : 1;
        if (f.r >= this.rows) { f.r = 0; f.c = Math.floor(Math.random() * this.cols); }
        f.c = (f.c + this.cols) % this.cols;
      }
    }
    settle(grid, keepClear) {
      for (const f of this.flakes) {
        const i = Math.floor(f.r) * this.cols + f.c;
        if (grid[i] < 0 && !(keepClear && keepClear[i])) grid[i] = Card.SNOW;
      }
      return grid;
    }
  };

  // The words plus one stitch of space all round.
  Card.clearing = (words, cols) => {
    const out = new Uint8Array(words.length);
    words.forEach((v, i) => {
      if (v >= 0) for (const dy of [-cols, 0, cols]) for (const dx of [-1, 0, 1]) out[i + dy + dx] = 1;
    });
    return out;
  };
})();
