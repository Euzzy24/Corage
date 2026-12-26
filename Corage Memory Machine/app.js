/* Corage Memory Machine
   One long scroll through a family computer. Words live in content.js, looks in style.css.
   Parts: 1 words and saved edits  2 page building  3 worlds  4 scrolling  5 music  6 background  7 controls */
(() => {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x) => x * x * (3 - 2 * x);
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const btn = (cls, text, fn) => {
    const b = el('button', cls, text);
    b.type = 'button';
    b.onclick = (ev) => (ev.stopPropagation(), fn(ev));
    return b;
  };

  /* ---------- 1. words and saved edits ---------- */
  const C = window.CONTENT;
  const PH = Object.fromEntries(window.PHOTOS.map((p) => [p.id, p]));
  const SLIDES = window.SLIDES;
  const DEF = Object.fromEntries(SLIDES.map((s) => [s.id, s]));
  const COLOR = { bebie: '#ff4057', boy: '#3dff9a', dodong: '#ffb52e', fe: '#ff5fc4', inday: '#4db8ff', jojo: '#b28bff', lelit: '#2ff3e0' };
  const WORLD = { bebie: 'stack', boy: 'tunnel', dodong: 'drum', fe: 'ring', inday: 'flip', jojo: 'finder', lelit: 'drift' };
  const KEY = 'corage-memory-machine';
  const readStore = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || null;
    } catch (e) {
      return null;
    }
  };
  // Edits made in the first slideshow are only read here, never changed.
  const first = window.SAVED || readStore('corage-2026-main') || {};
  const own = Object.assign({ text: {}, speed: 1, vol: 0.6, mute: false, mine: false }, readStore(KEY));
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(own));
    } catch (e) {
      toast('This browser is not keeping your changes');
    }
  };
  const elder = (k) => own[k] ?? (first[k] || C[k] || '');
  // An order saved before the birth order was known is ignored; the names in it are kept.
  const inOrder = (s) => s.branches && (s.birthOrder ? s.branches : C.siblings.map((c) => s.branches.find((b) => b.id === c.id) || c));
  const branches = () => inOrder(own) || inOrder(first) || C.siblings;
  const nameOf = (id) => branches().find((b) => b.id === id)?.name || '____';
  const quiz = () => (first.quiz || C.quiz).map((q) => (q.a < 0 && C.quiz.find((c) => c.q === q.q && (c.o.join() === q.o.join() || q.o.every((o) => o === '____')))) || q).filter((q) => q.a >= 0 && q.q.trim() && (q.o[q.a] || '').trim());
  const dares = () => (first.dares || C.dares).filter(Boolean);
  function made(k) {
    const [id, f] = k.split('.');
    if (f === 'cap') return C.captions[id] || '';
    if (k === 'lolo0.h') return elder('lolo') || elder('lola') ? `${('Lolo ' + elder('lolo')).trim()} & ${('Lola ' + elder('lola')).trim()}` : 'Lolo & Lola';
    if (k === 'g1.ans') return C.text[k] || `A birthday star from the ${nameOf('jojo')} branch!`;
    if (f === 'h' && COLOR[id.slice(0, -1)]) return nameOf(id.slice(0, -1)) + '’s Family';
    return C.text[k] || '';
  }
  const text = (k) => own.text[k] ?? first.text?.[k] ?? made(k);
  const FACT = /^(title\.h|lolo0\.h|sib0\.h|mix0\.h|play0\.h|g\d\.h|quiz\.h|t\d\.h|t1\.[ab]|t2\.b|(bebie|boy|dodong|fe|inday|jojo|lelit)0\.(h|par))$/;
  const isDraft = (k) => !FACT.test(k) && own.text[k] == null && first.text?.[k] == null && !first.ok?.[k] && made(k) !== '';
  let editing = false;
  function T(tag, cls, k) {
    const e = el(tag, cls, text(k));
    e.dataset.k = k;
    e.oninput = () => {
      own.text[k] = e.innerText.replace(/\s*\n\s*/g, ' ').trim();
      e.classList.remove('draft');
      if (!own.text[k]) e.textContent = '';
      save();
    };
    e.onkeydown = (v) => {
      if (v.key === 'Enter') v.preventDefault(), e.blur();
    };
    e.onpaste = (v) => (v.preventDefault(), document.execCommand('insertText', false, v.clipboardData.getData('text/plain').replace(/\s+/g, ' ')));
    return e;
  }
  function refreshText() {
    $$('[data-k]').forEach((e) => {
      if (e !== document.activeElement) e.textContent = text(e.dataset.k);
      if (editing) e.contentEditable = 'true';
      else e.removeAttribute('contenteditable');
      e.classList.toggle('draft', editing && isDraft(e.dataset.k));
    });
    $$('[data-n]').forEach((e) => (e.textContent = nameOf(e.dataset.n)));
    fitText();
  }
  // Photo groups per chapter, in the order used by the first slideshow.
  function chapters() {
    const order = (first.order || SLIDES.map((s) => s.id)).filter((i) => DEF[i]);
    SLIDES.forEach((s, n) => {
      if (!order.includes(s.id)) order.splice(order.indexOf(SLIDES[n - 1]?.id) + 1, 0, s.id);
    });
    const hidden = own.hidden || first.hidden || { mix2: 1 };
    const out = {};
    let head = null;
    order.forEach((i) => {
      const s = DEF[i];
      if (s.type === 'section' || s.type === 'chapter') out[(head = i)] = [];
      else if (s.type === 'photos' && head && !hidden[i]) out[head].push(s);
    });
    // Photos named "first" in their branch folder open that branch; the rest keep their order.
    const lead = (s) => s.ph.some((p) => ['boy-11', 'lelit-09', 'fe-04'].includes(p));
    Object.values(out).forEach((l) => l.sort((a, b) => lead(b) - lead(a)));
    return out;
  }

  /* ---------- 2. page building ---------- */
  const urls = {};
  const blobUrl = (id, type) => {
    if (!urls[id]) {
      const s = atob($('#' + id).textContent), u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      urls[id] = URL.createObjectURL(new Blob([u], { type }));
    }
    return urls[id];
  };
  const photoUrl = (id) => (window.SINGLE ? blobUrl('p-' + id, 'image/webp') : `photos/${id}.webp`);
  const leafUrl = (id) => (window.SINGLE ? blobUrl('l-' + id, 'image/webp') : `photos/small/${id}.webp`);
  const videoUrl = () => (window.SINGLE ? blobUrl('v-open', 'video/mp4') : 'data/opening.mp4');
  const ratio = (id) => PH[id].w / PH[id].h;
  function photo(id, caption) {
    const b = btn('ph', null, () => !editing && openView(id, caption()));
    b.setAttribute('aria-label', 'Enlarge photo');
    b.style.backgroundImage = `url(data:image/jpeg;base64,${PH[id].t})`;
    const i = new Image();
    i.alt = 'Family photo';
    i.draggable = false;
    i.onload = () => b.classList.add('in');
    b.append(i);
    b._load = () => {
      if (!i.src) i.src = photoUrl(id);
    };
    return b;
  }
  // Rows or columns, always whole photos, as large as the space allows.
  function solve(ids, W, H, g) {
    const A = ids.map(ratio), n = A.length;
    let best = null;
    for (let m = 0; m < 1 << (n - 1); m++) {
      const rows = [[0]];
      for (let i = 1; i < n; i++) (m >> (i - 1)) & 1 ? rows.push([i]) : rows.at(-1).push(i);
      for (const col of [0, 1]) {
        const w0 = col ? H : W, h0 = col ? W : H, a = (i) => (col ? 1 / A[i] : A[i]);
        let hs = rows.map((r) => (w0 - g * (r.length - 1)) / r.reduce((s, i) => s + a(i), 0));
        const k = Math.min(1, (h0 - g * (rows.length - 1)) / hs.reduce((s, x) => s + x, 0));
        hs = hs.map((h) => h * k);
        const wid = rows.map((r, q) => r.reduce((s, i) => s + a(i) * hs[q], 0) + g * (r.length - 1)), wm = Math.max(...wid);
        const out = [];
        let y = 0;
        rows.forEach((r, q) => {
          let x = (wm - wid[q]) / 2;
          r.forEach((i) => {
            const w = a(i) * hs[q];
            out[i] = col ? { x: y, y: x, w: hs[q], h: w } : { x, y, w, h: hs[q] };
            x += w + g;
          });
          y += hs[q] + g;
        });
        const area = out.map((o) => o.w * o.h), score = area.reduce((s, x) => s + x, 0) + Math.min(...area) * n * 1.2;
        if (!best || score > best.score) best = { score, out, w: col ? y - g : wm, h: col ? wm : y - g };
      }
    }
    return best;
  }
  function group(s, bar) {
    const c = el('div', 'card'), win = el('div', 'win'), g = el('div', 'grp');
    if (bar) {
      const b = el('div', 'bar');
      b.append(el('span', '', bar), el('i'));
      b.lastChild.append(el('u'), el('u'));
      win.append(b);
      drag(b, c);
    }
    c.photos = s.ph.map((p) => photo(p, () => text(s.id + '.cap')));
    g.append(...c.photos);
    win.append(g);
    c.cap = T('div', 'cap', s.id + '.cap');
    c.append(win, c.cap);
    c.fit = (W, H) => {
      const r = solve(s.ph, W, H, Math.min(W, H) * 0.022);
      g.style.width = r.w + 'px';
      g.style.height = r.h + 'px';
      win.style.width = 'fit-content';
      win.style.margin = '0 auto';
      c.photos.forEach((p, i) => Object.assign(p.style, { left: r.out[i].x + 'px', top: r.out[i].y + 'px', width: r.out[i].w + 'px', height: r.out[i].h + 'px' }));
      return r;
    };
    return c;
  }
  function drag(handle, card) {
    card.dx = card.dy = 0;
    handle.onpointerdown = (e) => {
      const x = e.clientX - card.dx, y = e.clientY - card.dy;
      handle.setPointerCapture(e.pointerId);
      rest(4000);
      handle.onpointermove = (m) => ((card.dx = m.clientX - x), (card.dy = m.clientY - y), rest(4000));
      handle.onpointerup = handle.onpointercancel = () => (handle.onpointermove = null);
    };
  }

  let secs = [], main, vw = 0, vh = 0, phone = false;
  function add(id, cls, o = {}) {
    const e = el('section', cls);
    e.style.setProperty('--c', o.color || '#57ffa8');
    const s = { id, el: e, color: '#57ffa8', ...o };
    main.append(e);
    secs.push(s);
    return s;
  }
  const label = (id) => () => text(id + '.h');

  function headSection(id, o) {
    const s = add(id, 'head' + (o.flip ? ' flip' : ''), { ...o, nav: label(id), parol: true });
    const t = el('div', 'txt'), h = T('h2', 'glow', id + '.h');
    if (o.kick) t.append(el('div', 'kick', o.kick));
    h.dataset.fit = 1;
    t.append(h);
    if (o.roster) {
      const r = el('div', 'roster');
      for (const [f, l] of [['par', 'Parents'], ['ch', 'Children'], ['gc', 'Grandchildren']]) {
        const d = el('div', text(`${id}.${f}`) ? '' : 'none');
        d.append(el('b', '', l + ': '), T('span', '', `${id}.${f}`));
        r.append(d);
      }
      t.append(r);
    } else t.append(T('p', 'sub', id + '.s'));
    s.slot = el('div', 'pslot');
    s.el.append(s.slot, t);
    return s;
  }
  function stepSection(id, slides, world, o) {
    if (!slides.length) return;
    const s = add(id + '-photos', 'steps w-' + world, { ...o, kind: 'steps', world, n: slides.length });
    const pin = el('div', 'pin'), cards = el('div', 'cards');
    s.cards = slides.map((x, i) => group(x, world === 'stack' && `Photo ${i + 1} of ${slides.length}`));
    if (world === 'reel') pin.append((s.band = el('div', 'band')));
    if (world === 'tunnel') cards.append(...(s.hoops = [...Array(7)].map(() => el('div', 'hoop'))));
    cards.append(...s.cards);
    pin.append(cards);
    if (world === 'finder') {
      const v = el('div', 'vf');
      v.innerHTML = '<i></i><i></i><i></i><i></i>';
      pin.append(v);
    }
    s.tag = el('div', 'tag');
    pin.append(s.tag);
    s.el.append(pin);
  }

  function build() {
    main = $('main');
    main.replaceChildren();
    secs = [];
    const ch = chapters();

    /* title */
    let s = add('hero', 'hero', { kind: 'hero', parol: true, nav: () => 'Start', color: '#57ffa8' });
    let pin = el('div', 'pin'), t = el('div', 'txt');
    s.slot = el('div', 'pslot');
    t.append(T('h1', 'glow', 'title.h'), T('p', 'sub', 'title.s'));
    pin.append(s.slot, t);
    s.el.append(pin);

    /* television */
    s = add('tv', 'full', { hold: true, kind: 'tv', nav: () => 'Opening video' });
    const box = el('div', 'tv'), v = (s.video = el('video')), osd = el('div', 'osd', 'PLAY');
    v.playsInline = true;
    v.preload = 'auto';
    v.src = videoUrl();
    v.ontimeupdate = () => (osd.textContent = `${v.paused ? 'PAUSE' : 'PLAY'}  00:${String(Math.floor(v.currentTime)).padStart(2, '0')}`);
    v.onended = () => {
      tvSec.done = true;
      if (cur === tvSec && started) go(dir), setRun(true);
    };
    v.onerror = () => started && cur?.id === 'tv' && (toast('The video could not play here'), v.onended());
    box.onclick = () => (v.paused ? v.play() : v.pause());
    box.append(v, osd);
    s.tv = box;
    tvSec = s;
    s.el.append(box);

    headSection('lolo0', { color: '#ffc04d' });
    stepSection('lolo0', ch.lolo0 || [], 'glow', { color: '#ffc04d', name: label('lolo0') });
    circuit();
    headSection('sib0', { color: '#ff3d52', flip: true });
    stepSection('sib0', ch.sib0 || [], 'reel', { color: '#ff3d52', name: label('sib0') });

    branches().forEach((b, i) => {
      const id = b.id + '0', list = ch[id] || [];
      headSection(id, { color: COLOR[b.id], kick: `Branch ${i + 1} of 7`, roster: true, flip: i % 2 === 1 });
      stepSection(id, list, WORLD[b.id], { color: COLOR[b.id], name: label(id) });
    });

    headSection('mix0', { color: '#57ffa8' });
    wall(ch.mix0 || []);

    growTree(ch);

    /* games, all together after the show; the page waits here until someone chooses */
    s = headSection('play0', { color: '#ff5fc4', hold: true });
    const pick = el('div', 'row');
    pick.style.justifyContent = 'flex-start';
    pick.append(
      btn('key', 'Play the games', () => goSection(secs.find((x) => x.id === 'g1'))),
      btn('key a', 'Skip to the ending', () => goSection(secs.find((x) => x.id === 'end')))
    );
    $('.txt', s.el).append(pick);
    decodeGame('g1');
    slotGame();
    quizGame();
    scanGame('t1');
    decodeGame('g2');
    scanGame('t2');

    s = add('end', 'full end', { kind: 'end', parol: true, nav: () => 'Closing', color: '#ff3d52' });
    s.slot = el('div', 'pslot');
    const r = el('div', 'row');
    r.append(btn('key', 'Rewind to the start', rewind));
    s.el.append(s.slot, T('h2', 'glow', 'end.h'), T('p', 'sub', 'end.s'), r);

    for (const q of C.songs || []) {
      const i = secs.findIndex((x) => x.id === q.from), j = secs.findIndex((x) => x.id === q.to);
      if (i >= 0 && window.SONGS?.[q.song]) secs.slice(i, j + 1).forEach((x) => (x.song = q.song));
    }

    drawNav();
    layout();
    refreshText();
  }

  function wall(list) {
    const s = add('wall', 'wall', { kind: 'wall', color: '#57ffa8', name: label('mix0') });
    const pin = el('div', 'pin');
    s.items = list.map((x) => {
      const c = group(x);
      c.className = 'item';
      return c;
    });
    s.cols = [el('div', 'col'), el('div', 'col')];
    pin.append(...s.cols, (s.tag = el('div', 'tag')));
    s.el.append(pin);
  }

  const star = () => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5, r = i % 2 ? 19 : 46;
      d += `${i ? 'L' : 'M'}${(50 + r * Math.sin(a)).toFixed(1)},${(50 - r * Math.cos(a)).toFixed(1)}`;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}Z"/><path d="M50 50L50 4M50 50L94 36M50 50L77 87M50 50L23 87M50 50L6 36"/></svg>`;
  };
  function circuit() {
    const s = add('tree', 'full circuit', { hold: true, nav: () => 'Family tree', color: '#57ffa8' });
    const board = el('div', 'board'), chip = el('div', 'chip'), lit = new Set();
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'wires');
    svg.setAttribute('aria-hidden', 'true');
    const pic = photo('lolo-01', () => text('lolo0.h')), nm = el('b');
    nm.dataset.k0 = 1;
    chip.append(pic, nm);
    const cheerLine = el('div', 'cheer', 'Tap a star to light your branch');
    const leds = branches().map((b, i) => {
      const n = btn('led', null, () => {
        lit.add(b.id);
        n.classList.remove('on');
        void n.offsetWidth;
        n.classList.add('on');
        s.on[i].classList.add('on');
        [0, 4, 7].forEach((k, j) => beep(262 * 2 ** (([0, 2, 4, 5, 7, 9, 11][i] + k) / 12), 0.3, 0.12, j * 0.07));
        cheerLine.textContent = lit.size < 7 ? `Go, ${nameOf(b.id)} branch! (${lit.size} of 7)` : text('tree.done');
        if (lit.size === 7 && !s.won) (s.won = true), burst(), cheer();
      });
      n.innerHTML = star();
      n.style.setProperty('--c', COLOR[b.id]);
      const l = el('b');
      l.dataset.n = b.id;
      n.append(l);
      return n;
    });
    board.append(svg, chip, ...leds, cheerLine);
    s.el.append(board);
    s.fit = () => {
      const w = Math.min(vw * (phone ? 0.52 : 0.3), vh * 0.42), h = w / ratio('lolo-01'), y0 = vh * 0.05;
      nm.textContent = text('lolo0.h');
      Object.assign(pic.style, { width: w + 'px', height: h + 'px' });
      chip.style.top = y0 + 'px';
      const from = y0 + h + vh * 0.05;
      let base = '', on = '';
      svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
      leds.forEach((n, i) => {
        const top = i < 4;
        const x = phone ? vw * (top ? 0.125 + i * 0.25 : 0.2 + (i - 4) * 0.3) : vw * 0.5 + (i - 3) * Math.min(vw * 0.125, vh * 0.26);
        const y = phone ? vh * (top ? 0.45 : 0.63) : vh * 0.53;
        n.style.left = x + 'px';
        n.style.top = y + 'px';
        const mid = from + vh * (phone ? 0.03 : 0.035) + Math.abs(i - 3) * (phone ? 0 : 5);
        const d = `M${vw / 2 + (i - 3) * 9},${from - vh * 0.03}V${mid}H${x}V${y + 8}`;
        base += `<path d="${d}"/>`;
        on += `<path data-on style="--c:${COLOR[branches()[i].id]}" pathLength="1" d="${d}"/>`;
      });
      const was = (s.on || []).map((p) => p.classList.contains('on'));
      svg.innerHTML = base + on;
      s.on = $$('[data-on]', svg);
      s.on.forEach((p, i) => {
        p.style.opacity = 0;
        if (was[i]) p.classList.add('on');
      });
    };
    s.fit0 = true;
  }

  /* closing tree: every leaf hangs on its own wire, and every wire starts at Lolo and Lola */
  function growTree(ch) {
    const s = add('grow', 'full grow', { hold: true, kind: 'grow', nav: label('grow0'), color: '#ffc04d' });
    const wires = el('canvas', 'gw'), crown = el('div', 'crown'), root = el('div', 'root'), nm = T('b', '', 'lolo0.h'), again = btn('key a', 'Grow again', () => restart());
    const pic = photo('lolo-01', () => text('lolo0.h')), line = T('p', 'sub', 'grow0.h'), x = wires.getContext('2d');
    const pool = Object.entries(ch).filter(([k]) => k !== 'lolo0').flatMap(([, l]) => l.flatMap((d) => d.ph.map((id) => ({ id, cap: d.id + '.cap' }))));
    const GROW = 3.6, STAY = 9;
    let leaves = [], strands = [], age = -1, last = 0, W = 0, H = 0, end = 0;
    root.append(pic, nm);
    s.el.append(wires, crown, root, line, again);
    s.leaves = () => leaves;
    s.age = () => age;

    // Spread the leaves over the crown: each new one takes the emptiest of a few random spots.
    function plan() {
      const n = phone ? 44 : vh < 480 ? 46 : 72, deck = $('#deck').offsetHeight;
      const rw = Math.min(vw * (phone ? 0.36 : 0.2), vh * 0.27), rh = rw / ratio('lolo-01');
      Object.assign(pic.style, { width: rw + 'px', height: rh + 'px' });
      const base = vh - deck - root.offsetHeight - (phone ? again.offsetHeight + 16 : 8);
      root.style.top = base + 'px';
      const cx = vw / 2, side = phone ? 0 : 60, area = Math.sqrt(((vw - 2 * side) * base) / n) * (phone ? 0.96 : 0.8);
      const rx = vw / 2 - side - area * 0.5, top = area * 0.5, ry = base * (phone ? 0.82 : 0.77) - top, cy = top + ry;
      const seen = new Set(), pick = [];
      while (pick.length < Math.min(n, pool.length)) {
        const p = pool[Math.floor(Math.random() * pool.length)];
        if (!seen.has(p.id)) seen.add(p.id), pick.push(p);
      }
      const at = [];
      pick.forEach(() => {
        let best, far = -1;
        for (let k = 0; k < 14; k++) {
          const a = Math.random() * Math.PI, r = Math.sqrt(0.05 + Math.random() * 0.95), q = [cx + Math.cos(a) * r * rx, cy - Math.sin(a) * r * ry];
          const d = Math.min(1e9, ...at.map((o) => Math.hypot(o[0] - q[0], o[1] - q[1])));
          if (d > far) (far = d), (best = q);
        }
        at.push(best);
      });
      // left to right in seven boughs, one colour for each branch of the family
      at.sort((a, b) => Math.atan2(cy + ry * 0.25 - a[1], a[0] - cx) - Math.atan2(cy + ry * 0.25 - b[1], b[0] - cx)).reverse();
      const B = branches();
      crown.replaceChildren();
      leaves = [];
      strands = at.map(([lx, ly], i) => {
        const g = Math.min(6, Math.floor((i / at.length) * 7)), ang = Math.PI * (0.93 - (g / 6) * 0.86), p = pick[i], a = ratio(p.id), w = area * Math.sqrt(a) * (0.86 + Math.random() * 0.28), h = w / a;
        const X = clamp(lx, side * 0.3 + w / 2 + 6, vw - side - w / 2 - 6), Y = clamp(ly, h / 2 + 10 + w * 0.08, base - h * 0.55 - 6);
        const fork = [cx + Math.cos(ang) * rx * 0.42, cy + ry * 0.12 - Math.sin(ang) * ry * 0.42], trunk = cy + (base - cy) * 0.1, tw = Math.random() * 6.28, fat = (phone ? 11 : 17) * (0.35 + Math.random() * 0.65);
        const pts = [], N = 34;
        for (let j = 0; j <= N; j++) {
          const u = j / N;
          if (u <= 0.3) {
            const v = u / 0.3;
            pts.push([cx + Math.sin(tw + v * 5) * fat * (1.25 - v * 0.45), base + 4 + (trunk - base - 4) * v]);
          } else {
            const v = (u - 0.3) / 0.7, m = 1 - v, sx = pts[Math.round(0.3 * N)] || [cx, trunk], c1 = [cx, trunk - ry * 0.22];
            pts.push([m ** 3 * sx[0] + 3 * m * m * v * c1[0] + 3 * m * v * v * fork[0] + v ** 3 * X, m ** 3 * sx[1] + 3 * m * m * v * c1[1] + 3 * m * v * v * fork[1] + v ** 3 * Y]);
          }
        }
        const e = btn('leaf', null, () => !editing && openView(p.id, text(p.cap)));
        e.setAttribute('aria-label', 'Enlarge photo');
        const im = new Image();
        im.alt = '';
        im.draggable = false;
        im.src = leafUrl(p.id);
        e.append(im);
        Object.assign(e.style, { width: w + 'px', height: h + 'px', left: X - w / 2 + 'px', top: Y - h / 2 + 'px' });
        e.style.setProperty('--c', COLOR[B[g].id]);
        crown.append(e);
        const f = { e, g, pts, ph: Math.random() * 6.28, tilt: (Math.random() - 0.5) * 16, t0: 0.7 + Math.abs(g - 3) * 0.35 + Math.random() * 3.6 };
        leaves.push(f);
        return f;
      });
      // roots
      s.roots = [...Array(phone ? 8 : 14)].map((_, i, l) => {
        const k = (i / (l.length - 1)) * 2 - 1, y0 = base + root.offsetHeight * 0.45, d = rw * (0.62 + Math.random() * 0.75) * (Math.abs(k) * 0.5 + 0.6);
        return [...Array(13)].map((_, j) => [cx + Math.sign(k || 1) * (rw * 0.35 + d * (j / 12)), Math.min(vh - deck - 3, y0 + (j / 12) ** 1.6 * rh * (0.2 + (1 - Math.abs(k)) * 0.75) + Math.sin(j * 0.9 + i) * 3)]);
      });
      end = Math.max(...strands.map((f) => f.t0)) + GROW + 0.6;
      W = wires.width = Math.round(vw * Math.min(1.5, devicePixelRatio || 1));
      H = wires.height = Math.round(vh * (W / vw));
      wires.style.width = vw + 'px';
      wires.style.height = vh + 'px';
    }
    function restart() {
      plan();
      age = calm() ? end : 0;
      s.done = false;
      root.classList.toggle('in', calm());
      line.classList.remove('in');
      again.classList.remove('in');
      draw(performance.now());
    }
    function draw(now) {
      const k = W / vw, still = calm(), t = now / 1000;
      x.setTransform(k, 0, 0, k, 0, 0);
      x.clearRect(0, 0, vw, vh);
      x.lineCap = x.lineJoin = 'round';
      const B = branches(), ends = [];
      const trace = (pts, u) => {
        const n = u * (pts.length - 1), f = Math.floor(n);
        x.moveTo(...pts[0]);
        for (let j = 1; j <= f; j++) x.lineTo(...pts[j]);
        if (f < pts.length - 1) {
          const a = pts[f], b = pts[f + 1], r = n - f, q = [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
          x.lineTo(...q);
          return q;
        }
      };
      const stroke = (c) => {
        x.strokeStyle = c;
        x.globalAlpha = 0.16 + (still ? 0 : beat * 0.1);
        x.lineWidth = 6;
        x.stroke();
        x.globalAlpha = 0.85;
        x.lineWidth = 1.3;
        x.stroke();
        x.globalAlpha = 1;
      };
      x.beginPath();
      const ru = smooth(clamp(age / 1.6, 0, 1));
      if (ru > 0) s.roots.forEach((r) => trace(r, ru)), stroke('#ffc04d');
      for (let g = 0; g < 7; g++) {
        x.beginPath();
        for (const f of strands) {
          if (f.g !== g) continue;
          const u = smooth(clamp((age - f.t0) / GROW, 0, 1));
          if (u <= 0) continue;
          f.dx = still ? 0 : Math.sin(t * 0.9 + f.ph) * 5 + Math.sin(t * 0.45) * 4;
          f.dy = still ? 0 : Math.cos(t * 0.7 + f.ph) * 3;
          const live = f.pts.map((p, j) => { const q = (j / 34) ** 2.5; return [p[0] + f.dx * q, p[1] + f.dy * q]; });
          const tip = trace(live, u);
          if (tip) ends.push(tip);
          else if (!still) {
            // light running up the wire
            const r = (t * 0.22 + f.ph) % 1, p = live[Math.floor(r * 34)];
            ends.push([p[0], p[1], 1.7]);
          }
        }
        stroke(COLOR[B[g].id]);
      }
      x.fillStyle = '#fff';
      for (const p of ends) x.beginPath(), x.arc(p[0], p[1], p[2] || 3, 0, 7), x.fill();
      for (const f of leaves) {
        const o = still ? 1 : clamp((age - f.t0 - GROW * 0.86) / 0.7, 0, 1), z = o >= 1 ? 1 : o <= 0 ? 0 : 1 + 2.7 * (o - 1) ** 3 + 1.7 * (o - 1) ** 2;
        f.e.style.visibility = o > 0 ? 'visible' : 'hidden';
        if (o > 0) f.e.style.transform = `translate(${(f.dx || 0).toFixed(1)}px,${(f.dy || 0).toFixed(1)}px) rotate(${(f.tilt + (still ? 0 : Math.sin(t * 0.8 + f.ph) * 2)).toFixed(2)}deg) scale(${z.toFixed(3)})`;
      }
    }
    s.fit = () => {
      if (age < 0) return;
      const a = age;
      restart();
      age = a >= end ? Math.max(a, end) : a;
    };
    s.tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000), away = Math.abs(pos - s.top);
      last = now;
      pic._load();
      if (age < 0) {
        if (cur === s && started && away < vh * 0.25 && !document.body.classList.contains('rew')) restart();
        return;
      }
      if (away >= vh * 0.98) return void ((age = -1), x.clearRect(0, 0, vw, vh), crown.replaceChildren(), (leaves = strands = []), [root, line, again].forEach((e) => e.classList.remove('in')));
      if (!popOpen()) age += dt;
      if (popOpen()) return;
      root.classList.add('in');
      const full = age >= end;
      if (full && !again.classList.contains('in')) line.classList.add('in'), again.classList.add('in');
      if (full && age > end + STAY && run) s.done = true;
      draw(now);
    };
  }

  /* games */
  function game(id, color) {
    const s = add(id, 'full game', { hold: true, nav: label(id), color });
    return s;
  }
  function decodeGame(id) {
    const s = game(id, '#ff5fc4'), ph = first.guess?.[id] || C.guess[id];
    const row = el('div', 'split'), scr = el('div', 'screen'), cv = el('canvas'), side = el('div', 'side'), small = el('canvas');
    const steps = [5, 8, 12, 18, 28, 46, 80];
    const ans = T('div', 'ans', id + '.ans'), img = new Image();
    let level = 0;
    const draw = () => {
      if (!img.complete || !img.naturalWidth || !scr.offsetWidth) return;
      cv.width = scr.offsetWidth;
      cv.height = scr.offsetHeight;
      const x = cv.getContext('2d');
      if (level >= steps.length) return x.drawImage(img, 0, 0, cv.width, cv.height);
      const n = steps[level], a = ratio(ph);
      small.width = a >= 1 ? n : Math.max(3, Math.round(n * a));
      small.height = a >= 1 ? Math.max(3, Math.round(n / a)) : n;
      const z = small.getContext('2d');
      z.imageSmoothingQuality = 'high';
      z.drawImage(img, 0, 0, small.width, small.height);
      x.imageSmoothingEnabled = false;
      x.drawImage(small, 0, 0, cv.width, cv.height);
    };
    const show = (on) => (ans.style.opacity = on || editing ? 1 : 0);
    img.onload = draw;
    s.load = () => {
      if (!img.src) img.src = photoUrl(ph);
      show(level > steps.length);
    };
    const r = el('div', 'row');
    r.append(
      btn('key', 'Sharpen', () => ((level = Math.min(level + 1, steps.length)), draw(), beep(300 + level * 90, 0.12, 0.12))),
      btn('key a', 'Show answer', () => {
        const run = () => {
          level = Math.min(level + 1, steps.length);
          draw();
          beep(300 + level * 90, 0.1, 0.1);
          if (level < steps.length) setTimeout(run, 170);
          else (level = steps.length + 1), show(true), cheer();
        };
        run();
      }),
      btn('key r', 'Scramble', () => ((level = 0), draw(), show(false)))
    );
    scr.append(cv);
    side.append(T('h2', 'glow', id + '.h'), ans, r);
    row.append(scr, side);
    s.el.append(row);
    s.level = () => level;
    s.fit = () => {
      const q = solve([ph], vw * (phone ? 0.86 : 0.42), vh * (phone ? 0.44 : 0.74), 0);
      scr.style.width = q.w + 'px';
      scr.style.height = q.h + 'px';
      draw();
    };
  }
  function slotGame() {
    const s = game('wheel', '#ffc04d'), box = el('div', 'slot'), strip = el('div'), out = el('div', 'ans', 'Which branch will it be?');
    const B = branches(), LOOPS = 6;
    let busy = false, last = -1, picked = false;
    for (let k = 0; k <= LOOPS; k++)
      B.forEach((b) => {
        const x = el('span', 'six');
        x.dataset.n = b.id;
        x.style.color = COLOR[b.id];
        strip.append(x);
      });
    const dare = () => {
      const d = dares();
      let i;
      do i = (Math.random() * d.length) | 0;
      while (d.length > 1 && i === last);
      last = i;
      return d[i] || '';
    };
    const spin = () => {
      if (busy) return;
      busy = true;
      out.textContent = 'Spinning…';
      const i = (Math.random() * 7) | 0, end = LOOPS * 7 + i, t0 = performance.now();
      let tick = -1;
      (function f(t) {
        const k = clamp((t - t0) / 3800, 0, 1), y = end * (1 - (1 - k) ** 3.4);
        strip.style.transform = `translateY(${(-y * 100) / (7 * (LOOPS + 1))}%)`;
        if (Math.round(y) !== tick) (tick = Math.round(y)), beep(660, 0.03, 0.05);
        if (k < 1) return requestAnimationFrame(f);
        busy = false;
        picked = true;
        s.pick = B[i].id;
        out.textContent = `${nameOf(B[i].id)} branch! ${dare()}`;
        cheer();
        burst(COLOR[B[i].id]);
      })(t0);
    };
    const r = el('div', 'row');
    r.append(btn('key a', 'Spin', spin), btn('key', 'New dare', () => !busy && picked && (out.textContent = `${nameOf(s.pick)} branch! ${dare()}`)));
    box.append(strip);
    s.el.append(T('h2', 'glow', 'wheel.h'), box, out, r);
  }
  function quizGame() {
    const s = game('quiz', '#57ffa8'), body = el('div'), Q = quiz();
    body.style.cssText = 'display:grid;gap:2.6vh;justify-items:center';
    let i = 0;
    const draw = () => {
      body.replaceChildren();
      if (i >= Q.length) return body.append(el('div', 'q', Q.length ? 'That’s the quiz! Palakpakan!' : 'Add quiz answers in content.js'), btn('key', 'Play again', () => ((i = 0), draw())));
      const q = Q[i], o = el('div', 'opts');
      let done = false;
      q.o.forEach((t, k) => {
        if (!t.trim()) return;
        const b = btn('opt', 'ABCD'[k] + '. ' + t, () => {
          if (done) return;
          if (k === q.a) (done = true), b.classList.add('yes'), cheer(), burst();
          else b.classList.add('no'), beep(150, 0.3, 0.12);
        });
        o.append(b);
      });
      const r = el('div', 'row');
      r.append(el('span', 'sub', `Question ${i + 1} of ${Q.length}`), btn('key a', i < Q.length - 1 ? 'Next question' : 'Finish', () => (i++, draw(), i >= Q.length && (cheer(), burst()))));
      body.append(el('div', 'q', q.q), o, r);
    };
    draw();
    s.el.append(T('h2', 'glow', 'quiz.h'), body);
  }
  function scanGame(id) {
    const s = game(id, '#4db8ff'), [a, b] = first.then?.[id] || C.then[id], box = el('div', 'screen scan'), lab = el('div', 'lab');
    const was = new Image(), now = new Image(), r = el('input');
    was.className = 'was';
    was.alt = now.alt = 'Family photo';
    r.type = 'range';
    r.max = 100;
    r.step = 0.5;
    r.value = 50;
    r.setAttribute('aria-label', 'Slide between then and now');
    const set = (v) => box.style.setProperty('--p', v + '%');
    r.oninput = () => ((s.touched = true), set(r.value));
    r.onpointerup = r.onchange = () => r.blur();
    s.load = () => {
      if (!was.src) (was.src = photoUrl(a)), (now.src = photoUrl(b));
    };
    s.tick = (t) => {
      if (!s.touched && !calm()) set((r.value = 50 + 46 * Math.sin(t / 1900)));
    };
    box.append(now, was, el('div', 'ln'), r);
    lab.append(T('span', '', id + '.a'), T('span', '', id + '.b'));
    s.el.append(T('h2', 'glow', id + '.h'), box, lab);
    s.fit = () => {
      const q = Math.max(ratio(a), ratio(b)), w = Math.min(vw * (phone ? 0.92 : 0.8), vh * 0.6 * q);
      box.style.width = lab.style.width = w + 'px';
      box.style.height = w / q + 'px';
    };
  }

  /* ---------- 3. worlds: where a photo group is, from t = -1 (coming) through 0 (here) to 1 (gone) ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => own.calm ?? reduce.matches;
  const out = (t, k) => clamp(1 - Math.abs(t) * k, 0, 1);
  const worlds = {
    calm: (t) => ({ tf: '', op: out(t, 2) }),
    glow: (t) => ({ tf: `scale(${(1 + 0.1 * t).toFixed(4)})`, op: out(t, 1.6) }),
    reel: (t, i, v) => ({ tf: `translateX(${-t * vw}px) skewX(${v}deg)`, op: 1 }),
    stack: (t, i, v, c) => {
      const side = i % 2 ? 1 : -1, drag = `translate(${c.dx}px,${c.dy}px)`;
      if (t <= 0) {
        const k = 1 + t, e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
        return { tf: `translateY(${(1 - e) * 60}vh) scale(${0.12 + 0.88 * e}) ${drag}`, op: clamp(k * 4, 0, 1), z: i, cap: clamp(k * 3 - 2, 0, 1) };
      }
      return { tf: `translate(${side * t * 7}vw,${-t * 2.5}vh) scale(${1 - 0.09 * t}) ${drag}`, op: t > 2.4 ? clamp(3.4 - t, 0, 1) : 1, z: i, cap: out(t, 4), dim: 1 - 0.28 * Math.min(t, 2), far: 3.4 };
    },
    tunnel: (t, i) => {
      const d = Math.max(0, -t);
      return { tf: `translate3d(${Math.sin(i * 2.4 + 1) * d * 30}vw,${Math.cos(i * 1.7) * d * 26}vh,${t < 0 ? t * 2100 : t * 1500}px) rotateZ(${Math.sin(i * 3) * d * 9}deg)`, op: t > 0 ? out(t, 2.1) : clamp(1.25 + t * 0.42, 0, 1), z: 60 - i, cap: out(t, 3), far: 2.9 };
    },
    drum: (t) => ({ tf: `translateZ(${-vh}px) rotateX(${t * 66}deg) translateZ(${vh}px)`, op: out(t, 1), far: 1.2 }),
    ring: (t) => ({ tf: `translateZ(${-vw * 0.8}px) rotateY(${-t * 64}deg) translateZ(${vw * 0.8}px)`, op: clamp(1.5 - Math.abs(t), 0, 1), z: 50 - Math.round(Math.abs(t) * 10), cap: out(t, 2.4), far: 1.5 }),
    flip: (t) => ({ tf: `rotateY(${t * 180}deg) scale(${1 - 0.3 * Math.sin(Math.PI * Math.min(1, Math.abs(t)))})`, op: Math.abs(t) < 0.5 ? 1 : 0, far: 0.5 }),
    finder: (t) => ({ tf: `scale(${t < 0 ? 1 - t * 0.3 : 1 - t * 0.08})`, op: t < 0 ? clamp(1.35 + t * 1.8, 0, 1) : out(t, 2.6), blur: t < 0 ? -t * 16 : 0 }),
    drift: (t, i) => ({ tf: `translate(${(i % 2 ? 1 : -1) * t * 9}vw,${-t * vh * 1.03}px) rotate(${(i % 2 ? 1 : -1) * t * 7}deg)`, op: 1, far: 1.15 }),
  };
  const HOLD = 0.27; // part of each step, on both sides, where the photo stands still
  const eased = (q) => {
    const f = Math.floor(q), r = q - f;
    return f + smooth(clamp((r - HOLD) / (1 - 2 * HOLD), 0, 1));
  };

  function drawSteps(s, y) {
    const q = clamp((y - s.top) / s.step, 0, s.n - 1), u = eased(q), f = worlds[calm() ? 'calm' : s.world], here = Math.round(u);
    s.cards.forEach((c, i) => {
      const t = u - i, a = Math.abs(t);
      if (i >= u - 1.5 && i <= u + 2.6) c.photos.forEach((p) => p._load());
      const w = f(t, i, calm() ? 0 : skew, c), far = w.far && (t < 0 || s.world !== 'tunnel') ? w.far : 1;
      const on = a < far && w.op > 0.004;
      if (on !== c.on) c.style.visibility = (c.on = on) ? 'visible' : 'hidden';
      if (!on) return;
      c.style.transform = `translateX(-50%) ${a < 0.0005 && !c.dx && !c.dy ? '' : w.tf}`;
      c.style.opacity = w.op;
      c.style.zIndex = w.z ?? (a < 0.5 ? 2 : 1);
      c.cap.style.opacity = w.cap ?? 1;
      c.style.filter = w.blur > 0.2 ? `blur(${w.blur.toFixed(1)}px)` : w.dim < 0.99 ? `brightness(${w.dim.toFixed(2)})` : '';
      c.style.pointerEvents = a < 0.4 ? '' : 'none';
    });
    if (s.band) s.band.style.setProperty('--perf', -((u * vw) % 48) + 'px');
    s.hoops?.forEach((h, i) => {
      const z = (((u * 2100 + i * 420) % 2940) + 2940) % 2940;
      h.style.transform = `translateZ(${z - 2500}px)`;
      h.style.opacity = calm() ? 0 : clamp(z / 900, 0, 1) * clamp((2900 - z) / 500, 0, 1) * 0.7;
    });
    if (s.here !== here) {
      if (s.here != null && s.world === 'finder' && s === cur) beep(1500, 0.04, 0.06), beep(900, 0.05, 0.05, 0.06);
      s.here = here;
      s.tag.textContent = `${s.name()}  ${here + 1}/${s.n}`;
    }
  }
  function drawWall(s, y) {
    const p = clamp((y - s.top) / s.travel, 0, 1);
    let first = 0;
    s.cols.forEach((c, k) => {
      const off = (s.sizes[k] - vh * 0.88) * (k ? 1 - p : p);
      c.style.transform = `translate3d(0,${-off}px,0)`;
      c.items?.forEach((it) => {
        const a = it.y - off, near = a < vh * 1.5 && a + it.h > -vh * 0.5, on = a < vh && a + it.h > 0;
        if (near) it.photos.forEach((q) => q._load());
        if (on !== it.on) it.style.visibility = (it.on = on) ? 'visible' : 'hidden';
        if (on) first++;
      });
    });
    const t = `${s.name()}  ${Math.round(p * 100)}%`;
    if (s.last !== t) s.tag.textContent = s.last = t;
  }

  /* ---------- 4. scrolling ---------- */
  let tvSec = null, titleTime = 0; // the opening video, and how long the title has been showing
  let started = false, run = false, dir = 1, pos = 0, resumeAt = 0, glideTo = null, cur = null, lastY = 0, skew = 0, waiting = false, stops = [];
  const rest = (ms) => (resumeAt = Math.max(resumeAt, performance.now() + ms));
  function layout() {
    const old = cur && { s: cur, p: (pos - cur.top) / cur.h };
    const full = document.documentElement.clientWidth;
    vw = full - (editing && full > 900 ? 390 : 0); // leave room for the Edit window
    main.style.width = vw + 'px';
    vh = innerHeight;
    phone = vw < vh;
    document.documentElement.style.setProperty('--vh', vh + 'px');
    const side = vw > 900 ? 168 : 28, step = vh * (phone ? 0.8 : 0.95), top = vh * 0.035;
    secs.forEach((s) => {
      if (s.kind === 'steps') {
        s.step = step;
        s.el.style.height = vh + (s.n - 1) * step + 'px';
        const bar = s.world === 'stack' ? 48 : 0, deck = $('#deck').offsetHeight, H = Math.min(vh * (phone ? 0.68 : 0.79), vh - top - deck - (vh < 480 ? 36 : 62)) - bar;
        s.cards.forEach((c) => {
          c.style.width = vw - side + 'px';
          const r = c.fit(vw - side - (bar ? 10 : 0), H);
          c.style.top = top + (H - r.h) / 2 + 'px';
          c.cap.style.maxWidth = vw > 900 ? '64vw' : '';
        });
      }
      if (s.kind === 'hero') s.el.style.height = vh + 'px';
      if (s.kind === 'tv') {
        const w = Math.min(vw * 0.9, Math.min(vh * 0.8, vh - 90) * (1076 / 720));
        s.tv.style.width = w + 'px';
        s.tv.style.height = (w * 720) / 1076 + 'px';
      }
      if (s.kind === 'wall') {
        const two = !phone, W = two ? (vw - side) * 0.485 : vw - 24;
        s.sizes = [0, 0];
        s.cols.forEach((c) => ((c.items = []), (c.style.width = W + 'px')));
        s.cols[1].style.display = two ? '' : 'none';
        s.items.forEach((it) => {
          const k = two && s.sizes[1] < s.sizes[0] ? 1 : 0;
          s.cols[k].append(it);
          s.cols[k].items.push(it);
          it.fit(W, vh * 0.8);
          it.y = s.sizes[k];
          it.style.top = it.y + 'px';
          it.h = it.offsetHeight;
          s.sizes[k] += it.h + vh * 0.05;
        });
        s.travel = Math.max(1, Math.max(...s.sizes) - vh * 0.88);
        s.el.style.height = s.travel + vh + 'px';
      }
      s.fit?.();
    });
    stops = [];
    secs.forEach((s) => {
      s.top = s.el.offsetTop;
      s.h = s.el.offsetHeight;
      const many = s.kind === 'steps' ? s.n : s.kind === 'wall' ? Math.ceil(s.travel / (vh * 0.7)) + 1 : 1;
      for (let i = 0; i < many; i++) stops.push({ s, y: s.top + (s.kind === 'steps' ? i * s.step : Math.min(i * vh * 0.7, s.travel || 0)) });
    });
    if (old) place(old.s.top + old.p * old.s.h);
    fitText();
  }
  function fitText() {
    $$('[data-fit]').forEach((h) => {
      h.style.fontSize = '';
      for (let i = 0; i < 12 && h.scrollWidth > h.clientWidth + 1; i++) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * 0.9 + 'px';
    });
  }
  const maxY = () => document.documentElement.scrollHeight - vh;
  function place(y) {
    pos = clamp(y, 0, maxY());
    scrollTo(0, pos);
  }
  function glide(y, ms) {
    y = clamp(y, 0, maxY());
    glideTo = { from: pos, to: y, t0: performance.now(), ms: calm() ? 1 : ms || clamp(600 + (Math.abs(y - pos) / vh) * 260, 700, 1700) };
  }
  function go(d) {
    if (!started) return start();
    const y = glideTo ? glideTo.to : pos;
    const list = d > 0 ? stops.filter((s) => s.y > y + 6) : stops.filter((s) => s.y < y - 6);
    const to = d > 0 ? list[0] : list.at(-1);
    if (!to) return;
    if (d > 0 && cur?.hold) cur.done = true;
    glide(to.y);
    rest(2600);
  }
  function goSection(s) {
    if (!started) start(true);
    s.done = false;
    if (Math.abs(s.top - pos) > vh * 4) place(s.top + (s.top > pos ? -vh : vh) * 0.8);
    glide(s.top);
    rest(2600);
  }
  function rewind() {
    document.body.classList.add('rew');
    AU.playbackRate = 1;
    const far = secs.find((s) => s.id === 'hero').top;
    secs.forEach((s) => (s.done = false));
    glide(far, 7000);
    dir = 1;
    drawDeck();
  }
  function setRun(on) {
    run = on;
    if (on) rest(400);
    drawDeck();
  }
  // The video starts once it is fully in view, and the page stays on it until it has finished.
  function opening(now) {
    if (cur !== tvSec || !started || editing) return false;
    if (Math.abs(pos - tvSec.top) >= 4) {
      if (tvSec.done || tvSec.live || now < resumeAt - 2000) return false;
      glide(tvSec.top, 600);
      return true;
    }
    if (tvSec.live || (tvSec.done && run && dir < 0)) return false;
    tvSec.live = true;
    tvSec.done = false;
    run = true;
    music(false);
    playVideo();
    drawDeck();
    return true;
  }
  function playVideo() {
    const v = tvSec.video;
    if (v.error) return v.onerror();
    v.play().catch((e) => {
      if (e.name === 'NotAllowedError') toast('Tap the television to play the video');
      else if (e.name !== 'AbortError') v.onerror();
    });
  }
  const watching = () => started && !editing && cur === tvSec && tvSec.live && !tvSec.done && !tvSec.video.paused;
  function autopilot(dt, now) {
    if (glideTo) {
      const g = glideTo, k = clamp((now - g.t0) / g.ms, 0, 1);
      place(g.from + (g.to - g.from) * (g.ms > 3000 ? smooth(k) : 1 - (1 - k) ** 3));
      if (k >= 1) (glideTo = null), document.body.classList.remove('rew');
      return;
    }
    if (Math.abs(scrollY - pos) > 2) pos = scrollY;
    const h = cur?.hold && !cur.done && Math.abs(pos - cur.top) < 4;
    const stuck = h || (dir > 0 && pos >= maxY() - 1) || (dir < 0 && pos <= 1);
    if (h && run && pos !== cur.top) place(cur.top); // land exactly
    if (waiting !== !!(h && run && !['tv', 'grow'].includes(cur.kind))) (waiting = !waiting), document.body.classList.toggle('wait', waiting), drawDeck();
    if (opening(now)) return;
    if (!cur || !run || !started || editing || stuck || now < resumeAt || popOpen()) return;
    if (cur?.kind === 'hero' && dir > 0 && pos <= cur.top + 4) {
      // let everyone read the title, then slide to the video
      titleTime += dt * own.speed;
      if (titleTime > 5.5) glide(tvSec.top, 1500);
      return;
    }
    const base = (vh * (phone ? 0.8 : 0.95)) / 6.4, v = base * (cur?.kind === 'steps' ? 1 : cur?.kind === 'wall' ? 0.95 : 1.25) * own.speed * clamp((now - resumeAt) / 900, 0.05, 1);
    let y = pos + dir * v * dt;
    for (const s of secs) if (s.hold && !s.done && ((dir > 0 && pos < s.top && y >= s.top) || (dir < 0 && pos > s.top && y <= s.top))) y = s.top;
    pos = clamp(y, 0, maxY());
    scrollTo(0, pos);
  }

  /* ---------- 5. music ---------- */
  const AU = new Audio();
  const builtIn = (m) => ({
    name: m.name,
    get: () => {
      const s = atob(m.data), u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return new Blob([u], { type: 'audio/mpeg' });
    },
  });
  const songs = window.MUSIC.map(builtIn);
  const special = Object.fromEntries(Object.entries(window.SONGS || {}).map(([k, m]) => [k, builtIn(m)]));
  const mine = [];
  let playing = null, asked = null, askedAt = 0, swapT, spot = {}; // the special song now on, and the one this part of the page wants
  let ctx, gain, fade, an, freq, track = 0, songUrl, wantMusic = false, beat = 0, avg = 0, lastBeat = 0, level = 0, beats = 0;
  const list = () => (own.mine && mine.length ? mine : songs);
  function wire() {
    if (ctx) return ctx.resume();
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      an = ctx.createAnalyser();
      gain = ctx.createGain();
      fade = ctx.createGain();
      an.fftSize = 2048;
      an.smoothingTimeConstant = 0.72;
      freq = new Uint8Array(an.frequencyBinCount);
      ctx.createMediaElementSource(AU).connect(an);
      an.connect(fade).connect(gain).connect(ctx.destination);
      ctx.resume();
    } catch (e) {
      ctx = null;
    }
    volume();
  }
  function load(i, key = null) {
    const l = list();
    track = (i + l.length) % l.length;
    playing = key;
    if (songUrl) URL.revokeObjectURL(songUrl);
    AU.src = songUrl = URL.createObjectURL((key ? special[key] : l[track]).get());
    drawDeck();
  }
  function fadeTo(v, sec) {
    if (!fade) return;
    const g = fade.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(v, t + sec);
  }
  // Changes to the song this part of the page asks for. Going back to a song carries on where it stopped.
  function followSong(now, quick) {
    const want = cur?.song || null;
    if (!started || document.body.classList.contains('rew')) return;
    if (want === asked) return void (askedAt = now);
    if (!quick && now - askedAt < 250) return;
    asked = want;
    clearTimeout(swapT);
    const swap = () => {
      if (want !== playing) {
        spot[playing || ''] = AU.currentTime;
        if (cur?.kind === 'hero') spot = {};
        load(track, want);
        AU.currentTime = spot[want || ''] || 0;
        if (wantMusic) AU.play().catch(() => {});
      }
      fadeTo(1, 0.8);
    };
    if (quick || want === playing || AU.paused) return swap();
    fadeTo(0, 0.6);
    swapT = setTimeout(swap, 620);
  }
  function music(on) {
    wantMusic = on;
    if (!on) return AU.pause();
    if (!AU.src) load(track);
    AU.play().catch(() => {});
  }
  let fails = 0;
  AU.onplaying = () => (fails = 0);
  AU.onended = () => (playing ? (AU.currentTime = 0) : load(track + 1), wantMusic && AU.play().catch(() => {}));
  AU.onerror = () => {
    if (++fails > list().length) return toast('No playable music found');
    load(track + 1);
    wantMusic && AU.play().catch(() => {});
  };
  function volume() {
    const v = own.mute ? 0 : own.vol;
    if (gain) gain.gain.value = v;
    else AU.volume = v;
    const tv = secs.find((s) => s.video)?.video;
    if (tv) (tv.volume = own.vol), (tv.muted = own.mute);
    save();
  }
  function beep(f, d, g, at = 0) {
    if (!ctx || own.mute) return;
    const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + at;
    o.type = 'square';
    o.frequency.value = f;
    a.gain.setValueAtTime(g * own.vol * 0.8, t);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a).connect(ctx.destination);
    o.start(t);
    o.stop(t + d);
  }
  const cheer = () => [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.22, 0.14, i * 0.075));
  // Listens to whatever is playing, so the lights follow your own MP3s too.
  function listen(dt, now) {
    beat *= Math.exp(-dt * 5.5);
    if (an && !AU.paused) {
      an.getByteFrequencyData(freq);
      let low = 0, all = 0;
      for (let i = 1; i < 7; i++) low += freq[i];
      for (let i = 1; i < 300; i++) all += freq[i];
      low /= 6;
      level += (all / 299 / 255 - level) * 0.2;
      if (low > avg * 1.07 + 5 && now - lastBeat > 270) (beat = 1), (lastBeat = now), beats++;
      avg += (low - avg) * 0.09;
    } else {
      freq?.fill(0);
      level *= 0.95;
      if (started && now - lastBeat > 1600) (beat = 0.35), (lastBeat = now);
    }
  }
  const store = () =>
    new Promise((y, n) => {
      const r = indexedDB.open(KEY, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('m', { autoIncrement: true });
      r.onsuccess = () => y(r.result);
      r.onerror = n;
    });
  async function loadMine() {
    try {
      const o = (await store()).transaction('m').objectStore('m'), k = o.getAllKeys(), v = o.getAll();
      await new Promise((y, n) => ((o.transaction.oncomplete = y), (o.transaction.onerror = n)));
      v.result.forEach((x, i) => mine.push({ name: x.name, key: k.result[i], get: () => x.blob }));
    } catch (e) {}
  }
  async function addMine(files) {
    for (const f of files) {
      if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg)$/i.test(f.name)) { toast(f.name + ' is not a music file'); continue; }
      const t = { name: f.name.replace(/\.\w+$/, ''), get: () => f };
      mine.push(t);
      try {
        const d = await store();
        t.key = await new Promise((y, n) => {
          const r = d.transaction('m', 'readwrite').objectStore('m').add({ name: t.name, blob: f });
          r.onsuccess = () => y(r.result);
          r.onerror = n;
        });
      } catch (e) {
        toast('Added for now only; this browser could not keep it');
      }
    }
    if (mine.length) (own.mine = true), save(), wire(), load(0), music(true);
    drawSetup();
  }

  /* ---------- 6. background: star field, sound terrain, wire parol ---------- */
  let cv, g2, bw, bh, tint = [87, 255, 168], hist = [], rowT = 0, sparks = [];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const stars = [...Array(80)].map((_, i) => ({ x: (i * 0.618034) % 1, y: (i * 0.414214) % 1, d: 0.15 + ((i * 0.271) % 1) * 0.6 }));
  const css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const tip = (r, a, z = 0) => [r * Math.sin(a), -r * Math.cos(a), z];
  const wireParol = (() => {
    const P = [], L = [], n = 5, W = Math.PI / 5;
    for (let i = 0; i < n; i++) P.push(tip(1, i * 2 * W), tip(0.4, (i * 2 + 1) * W));
    P.push([0, 0, 0.34], [0, 0, -0.34]);
    for (let i = 0; i < 10; i++) L.push([i, (i + 1) % 10], [i, 10], [i, 11]);
    return { P, L };
  })();
  function burst(color) {
    if (calm()) return;
    const cols = color ? [rgb(color)] : Object.values(COLOR).map(rgb);
    for (let i = 0; i < 110; i++) {
      const a = Math.random() * 6.283, v = 0.25 + Math.random() * 0.9;
      sparks.push({ x: bw / 2, y: bh * 0.45, vx: Math.cos(a) * v * bh, vy: Math.sin(a) * v * bh - bh * 0.25, l: 1, c: cols[i % cols.length] });
    }
  }
  function line(path, c, a, w) {
    g2.strokeStyle = css(c, a * 0.22);
    g2.lineWidth = w * 5;
    path();
    g2.stroke();
    g2.strokeStyle = css(c, a);
    g2.lineWidth = w;
    path();
    g2.stroke();
  }
  function parol(cx, cy, r, c, ry, spin, a = 1, full = true) {
    const cs = Math.cos(ry), sn = Math.sin(ry), ck = Math.cos(spin), sk = Math.sin(spin);
    const pr = ([x, y, z]) => {
      const X = x * ck - y * sk, Y = x * sk + y * ck, u = X * cs + z * sn, w = -X * sn + z * cs, k = 1 / (1 - w * 0.22);
      return [cx + u * r * k, cy + Y * r * k];
    };
    const Q = wireParol.P.map(pr);
    line(() => { g2.beginPath(); for (const [i, j] of wireParol.L) g2.moveTo(...Q[i]), g2.lineTo(...Q[j]); }, c, a, full ? 1.6 : 1.1);
    if (!full) return;
    const n = 30, on = beats % 3;
    for (let i = 0; i < n; i++) {
      const [x, y] = pr(tip(1.16, (i / n) * Math.PI * 2)), hot = i % 3 === on;
      g2.fillStyle = css(hot ? [255, 255, 255] : c, a * (hot ? 0.55 + beat * 0.45 : 0.6));
      g2.beginPath();
      g2.arc(x, y, r * (hot ? 0.022 + beat * 0.014 : 0.018), 0, 7);
      g2.fill();
    }
    line(() => {
      g2.beginPath();
      for (const s of [2, 3]) {
        const b = tip(1, (s * 2 * Math.PI) / 5);
        for (let j = -2; j <= 2; j++) g2.moveTo(...pr(b)), g2.lineTo(...pr([b[0] + j * 0.07, b[1] + 0.42 - Math.abs(j) * 0.04, Math.sin(ry * 2 + j) * 0.05]));
      }
    }, c, a * 0.8, 1.2);
  }
  function background(dt, now, y) {
    const wide = innerWidth, w = Math.round(wide * (wide > 1100 ? 0.7 : 1)), h = Math.round((vh * w) / wide), k = w / wide;
    if (w !== bw || h !== bh) (cv.width = bw = w), (cv.height = bh = h);
    const c = rgb(cur?.color || '#57ffa8');
    tint = tint.map((v, i) => v + (c[i] - v) * Math.min(1, dt * 2.5));
    g2.clearRect(0, 0, w, h);
    const busy = cur && ['steps', 'wall', 'tv', 'grow'].includes(cur.kind);
    for (const s of stars) {
      const sy = ((((s.y * h - y * k * s.d * 0.35) % h) + h) % h), z = 1 + s.d * 2.2;
      g2.fillStyle = css(tint, 0.25 + s.d * 0.6);
      g2.fillRect(s.x * w, sy, z, z + Math.min(40, Math.abs(skew) * 8 * s.d));
    }
    // terrain: every line is one moment of the music, moving toward you
    rowT += dt * 9;
    while (rowT > 1) {
      rowT--;
      hist.unshift([...Array(33)].map((_, i) => (freq && !AU.paused ? (freq[2 + Math.round(Math.abs(i - 16) ** 1.55)] / 255) ** 2 : 0.05 + 0.05 * Math.sin(i * 0.8 + now / 700))));
      hist.length = Math.min(hist.length, 22);
    }
    g2.lineJoin = 'round';
    for (let r = hist.length - 1; r >= 0; r--) {
      const d = 1 - (hist.length - 1 - r + 0) / 22, z = 1 - (r + rowT) / 22;
      if (z <= 0) continue;
      const near = 1 - z, py = h * (0.66 + 0.4 * near ** 1.7), sp = 0.55 + near * 0.9, amp = h * 0.16 * (0.4 + near);
      g2.beginPath();
      hist[r].forEach((v, i) => {
        const x = w / 2 + (i / 32 - 0.5) * w * sp, yy = py - v * amp;
        i ? g2.lineTo(x, yy) : g2.moveTo(x, yy);
      });
      g2.strokeStyle = css(tint, (busy ? 0.22 : cur?.hold ? 0.32 : 0.55) * Math.min(1, near * 3 + 0.15) * Math.min(1, z * 6));
      g2.lineWidth = 1 + near;
      g2.stroke();
    }
    // parols sit in their slots and travel with the page
    for (const s of secs) {
      if (!started || !s.parol || s.top > y + vh * 1.05 || s.top + s.h < y - vh * 0.05) continue;
      const b = s.slot.getBoundingClientRect(), cx = (b.left + b.width / 2) * k, cy = (b.top + b.height * 0.46) * k, big = Math.min(b.width, b.height) * k * 0.4;
      const ry = calm() ? 0.5 : now / 2300 + y * 0.0012, col = rgb(s.color);
      const x = s.kind === 'hero' ? smooth(clamp((y - s.top) / (vh * 0.7), 0, 1)) : 0;
      const many = s.kind === 'hero' || s.kind === 'end';
      parol(cx, cy, big * (many ? 0.62 : 0.86) * (1 + beat * 0.05), col, ry, 0, 1 - x * 0.6);
      if (many)
        branches().forEach((br, i) => {
          const a = (i / 7) * 6.283 + (calm() ? 0 : now / 5200), q = big * (0.98 + x * 1.9);
          parol(cx + Math.sin(a) * q * 1.12, cy - Math.cos(a) * q, big * (0.14 + x * 0.09) * (1 + (beats % 7 === i ? beat * 0.45 : 0)), rgb(COLOR[br.id]), ry * 1.6 + i, 0, 1, false);
        });
    }
    if (!started) parol(w * (phone ? 0.72 : 0.79), h * (phone ? 0.62 : 0.47), Math.min(w * 0.17, h * 0.33), rgb('#ffc04d'), calm() ? 0.5 : now / 2300, 0);
    sparks = sparks.filter((p) => (p.l -= dt * 0.55) > 0);
    for (const p of sparks) {
      p.vy += h * 0.7 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g2.fillStyle = css(p.c, p.l);
      g2.fillRect(p.x, p.y, 5, 5);
    }
  }
  function spectrum() {
    const c = $('#spec');
    if (!c.offsetWidth) return;
    const x = c.getContext('2d'), n = 18;
    x.clearRect(0, 0, 150, 40);
    for (let i = 0; i < n; i++) {
      const v = freq ? freq[2 + Math.round(i ** 1.75)] / 255 : 0;
      for (let j = 0; j < 8; j++) {
        x.fillStyle = j / 8 < v * v * 1.15 ? (j > 6 ? '#ff3d52' : j > 4 ? '#ffc04d' : '#57ffa8') : '#12302a';
        x.fillRect(i * 8.3, 36 - j * 5, 6.4, 3.4);
      }
    }
  }

  /* one loop drives everything */
  let lastT = 0, frames = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    listen(dt, now);
    autopilot(dt, now);
    const y = pos;
    skew += (clamp(((y - lastY) / Math.max(dt, 0.008) / vh) * 2.2, -7, 7) - skew) * 0.12;
    if (Math.abs(skew) < 0.02) skew = 0;
    lastY = y;
    let c = secs[0];
    for (const s of secs) if (s.top <= y + vh * 0.5) c = s;
    if (c !== cur) enter(c);
    followSong(now);
    for (const s of secs) {
      const near = s.top < y + vh * 1.6 && s.top + s.h > y - vh * 0.6;
      if (!near) {
        if (s.kind === 'grow' && s.age() >= 0) s.tick(now); // clears itself, so it grows again next time
        continue;
      }
      s.load?.();
      if (s.kind === 'steps') drawSteps(s, y);
      if (s.kind === 'wall') drawWall(s, y);
      s.tick?.(now);
      if (s.id === 'tree') s.el.querySelector('.ph')._load();
    }
    if (cur) cur.el.style.setProperty('--b', calm() ? 0 : (Math.round(beat * 12) / 12).toFixed(2));
    background(dt, now, y);
    if (frames++ % 3 === 0) spectrum();
    requestAnimationFrame(frame);
  }
  function enter(s) {
    const old = cur;
    cur = s;
    if (old) old.el.style.setProperty('--b', 0);
    $$('h1,h2', s.el).forEach((h) => (h.classList.remove('gl'), void h.offsetWidth, !document.body.classList.contains('rew') && h.classList.add('gl')));
    if (started) {
      if (s.kind === 'hero') (titleTime = 0), (spot = {});
      if (old === tvSec && tvSec.live) {
        tvSec.live = false;
        tvSec.video.pause();
        if (tvSec.done) tvSec.video.currentTime = 0;
        followSong(performance.now(), true);
        music(true);
      }
    }
    drawDeck();
  }

  /* ---------- 7. controls ---------- */
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const I = { play: ic('M7 4v16l13-8z'), pause: ic('M6 4h4v16H6zM14 4h4v16h-4z'), up: ic('M12 5l9 13H3z'), down: ic('M12 19L3 6h18z'), vol: ic('M4 9v6h4l5 5V4L8 9zM16 8a5 5 0 010 8zM16 4.500v-2a10 10 0 010 19v-2a8 8 0 000-15z'), mute: ic('M4 9v6h4l5 5V4L8 9zM22 9.400L20.600 8 18.500 10.100 16.400 8 15 9.400l2.100 2.100L15 13.600 16.400 15l2.100-2.100 2.100 2.100 1.400-1.400-2.100-2.100z'), full: ic('M4 4h6v2.500H6.500V10H4zM14 4h6v6h-2.500V6.500H14zM4 14h2.500v3.500H10V20H4zM17.500 14H20v6h-6v-2.500h3.500z'), edit: ic('M4 16.500V20h3.500L18 9.500 14.500 6zM20.700 6.800a1 1 0 000-1.400l-2.100-2.100a1 1 0 00-1.400 0L15.600 4.900l3.500 3.500z'), map: ic('M3 5h18v3H3zM3 10.500h18v3H3zM3 16h18v3H3z'), note: ic('M9 3v11.200A3.500 3.500 0 1011 17V7h7V3z') };
  const popOpen = () => $('#view').classList.contains('show') || $('#map').classList.contains('show');
  let toastT;
  function toast(t) {
    const e = $('#toast');
    e.textContent = t;
    e.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => e.classList.remove('show'), 3800);
  }
  function openView(id, caption) {
    const v = $('#view'), i = new Image();
    i.src = photoUrl(id);
    i.alt = caption || 'Family photo';
    v.replaceChildren(i, el('p', '', caption || ''));
    v.classList.add('show');
  }
  const closePops = () => ($$('#view,#map').forEach((e) => e.classList.remove('show')), rest(1200));
  function drawNav() {
    const dial = $('#dial'), map = $('#map .in');
    dial.replaceChildren();
    map.replaceChildren();
    secs.filter((s) => s.nav).forEach((s) => {
      const a = btn('', null, () => goSection(s));
      a.setAttribute('aria-label', s.nav());
      a.append(el('span', '', s.nav()));
      a.style.setProperty('--k', s.color);
      a.onmouseenter = () => (a.lastChild.textContent = s.nav());
      s.mark = a;
      dial.append(a);
      const b = btn('', s.nav(), () => (closePops(), goSection(s)));
      b.style.setProperty('--k', s.color);
      map.append(b);
    });
  }
  function drawDeck() {
    if (!$('#play')) return;
    const tv = cur?.kind === 'tv';
    $('#play').innerHTML = (run ? I.pause : I.play) + `<span class="l">${run ? 'Pause' : 'Play'}</span>`;
    $('#dir').innerHTML = (dir > 0 ? I.down : I.up) + `<span class="l">${dir > 0 ? 'Down' : 'Up'}</span>`;
    $('#mute').innerHTML = own.mute || !own.vol ? I.mute : I.vol;
    $('#mute').setAttribute('aria-label', own.mute ? 'Unmute' : 'Mute');
    const i = secs.indexOf(cur), head = cur && secs.slice(0, i + 1).reverse().find((s) => s.nav);
    $('#where').textContent = waiting ? 'Your turn. Press Next when ready' : tv ? 'Opening video' : head ? head.nav() : '';
    $$('#dial .cur').forEach((e) => e.classList.remove('cur'));
    head?.mark?.classList.add('cur');
    $('#song span').textContent = ((playing ? special[playing] : list()[track])?.name || '').replace(/^\d+ /, '');
  }
  function togglePlay() {
    if (!started) return start();
    const tv = tvSec.video;
    if (cur === tvSec && tvSec.live && !tvSec.done) {
      run = tv.paused;
      tv.paused ? playVideo() : tv.pause();
      return drawDeck();
    }
    setRun(!run);
  }
  function setEdit(on) {
    editing = on;
    document.body.classList.toggle('edit', on);
    $('#setup').classList.toggle('show', on);
    $('#edit').classList.toggle('main', on);
    secs.forEach((s) => s.load?.());
    layout();
    refreshText();
    if (on) drawSetup();
    else {
      $$('.roster>div').forEach((d) => d.classList.toggle('none', !text($('[data-k]', d).dataset.k)));
      secs.forEach((s) => s.here != null && (s.here = null));
      secs.find((s) => s.id === 'tree').fit();
      drawNav();
      drawDeck();
      rest(1500);
    }
  }
  function drawSetup() {
    const b = $('#setup .in');
    b.replaceChildren(el('p', '', 'Click any title or caption on the page to change it. Red means I made it up.'));
    const field = (l, get, set) => {
      const L = el('label', '', l), i = el('input');
      i.type = 'text';
      i.value = get();
      i.placeholder = '____';
      i.oninput = () => (set(i.value.trim()), save(), refreshText());
      L.append(i);
      b.append(L);
    };
    field('Lolo’s name', () => elder('lolo'), (v) => (own.lolo = v));
    field('Lola’s name', () => elder('lola'), (v) => (own.lola = v));
    b.append(el('h3', '', 'Seven siblings, eldest first'));
    const B = branches().map((x) => ({ ...x }));
    B.forEach((x, n) => {
      const r = el('div', 'br'), i = el('input');
      i.type = 'text';
      i.value = x.name;
      i.setAttribute('aria-label', 'Sibling ' + (n + 1));
      i.oninput = () => ((x.name = i.value.trim()), (own.branches = B), (own.birthOrder = 1), save(), refreshText());
      const up = btn('b', null, () => {
        [B[n - 1], B[n]] = [B[n], B[n - 1]];
        own.branches = B;
        own.birthOrder = 1;
        save();
        build();
        place(secs.find((s) => s.id === B[0].id + '0').top);
        volume();
        drawSetup();
      });
      up.innerHTML = I.up;
      up.disabled = !n;
      up.style.visibility = n ? '' : 'hidden';
      up.setAttribute('aria-label', `Move ${x.name} earlier`);
      r.append(i, up);
      b.append(r);
    });
    b.append(el('h3', '', 'Scrolling speed'));
    const sp = el('input');
    Object.assign(sp, { type: 'range', min: 0.4, max: 2.2, step: 0.1, value: own.speed });
    sp.style.width = '100%';
    sp.setAttribute('aria-label', 'Scrolling speed');
    sp.oninput = () => ((own.speed = +sp.value), save());
    b.append(sp, el('h3', '', 'Motion and glitch'));
    b.append(btn('key', calm() ? 'Turn effects on' : 'Turn effects off', () => ((own.calm = !calm()), document.body.classList.toggle('calm', calm()), save(), drawSetup())));
    b.append(el('h3', '', 'Music'));
    const f = el('input'), L = btn('key', 'Add my MP3s', () => f.click());
    Object.assign(f, { type: 'file', accept: 'audio/*,.mp3,.m4a', multiple: true, hidden: true, id: 'mp3' });
    f.onchange = () => addMine([...f.files]);
    b.append(L, f);
    if (mine.length) {
      b.append(btn('key', own.mine ? 'Use the built-in songs' : 'Use my MP3s', () => ((own.mine = !own.mine), save(), load(0), wantMusic && music(true), drawSetup())));
      mine.forEach((t, n) => {
        const r = el('div', 'br');
        r.append(el('span', '', t.name), btn('b', 'Remove', async () => {
          mine.splice(n, 1);
          if (t.key != null) (await store()).transaction('m', 'readwrite').objectStore('m').delete(t.key);
          if (own.mine) load(0), wantMusic && music(true);
          drawSetup();
        }));
        b.append(r);
      });
    }
    if (window.SINGLE) b.append(el('h3', '', 'Another device'), el('p', '', 'Saves one file with your names and captions inside. Share it only with family.'), btn('key', 'Save a copy', saveCopy));
    b.append(el('h3', '', 'Start over'));
    b.append(btn('key r', 'Undo changes made here', (e) => {
      const x = e.currentTarget;
      if (!x.dataset.s) return (x.dataset.s = 1), (x.textContent = 'Tap again to undo all');
      Object.keys(own).forEach((k) => delete own[k]);
      Object.assign(own, { text: {}, speed: 1, vol: 0.6, mute: false, mine: false });
      save();
      build();
      place(0);
      volume();
      drawSetup();
    }));
  }
  function saveCopy() {
    const all = { ...first, lolo: elder('lolo'), lola: elder('lola'), branches: branches(), birthOrder: 1, text: { ...first.text, ...own.text } };
    const parts = ['<!DOCTYPE html>\n<html lang="en">\n', document.head.outerHTML, '\n<body>\n<div id="app"></div>\n<script id="saved">window.SAVED=', JSON.stringify(all).replace(/</g, '\\u003c'), '<\/script>\n'];
    $$('body>script:not(#saved)').forEach((s) => parts.push(s.outerHTML, '\n'));
    parts.push('</body>\n</html>\n');
    const a = el('a');
    a.href = URL.createObjectURL(new Blob(parts, { type: 'text/html' }));
    a.download = 'Corage Memory Machine (my copy).html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast('Copy saved to your Downloads folder');
  }
  function fullScreen() {
    const d = document, e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    const f = e.requestFullscreen || e.webkitRequestFullscreen;
    if (!f) return toast('This phone does not allow full screen for web pages');
    f.call(e)?.catch?.(() => toast('Full screen was blocked. Press F11.'));
  }

  function boot() {
    const b = $('#boot'), log = $('#log'), B = branches();
    const lines = ['Starting the family memory machine', ...B.map((x, i) => `  Branch ${i + 1}: ${x.name}`), `${window.PHOTOS.length} photos and 1 video found`, 'Ready.'];
    let i = 0;
    const tick = () => {
      if (b.classList.contains('ready')) return;
      if (i >= lines.length) return b.classList.add('ready');
      const l = lines[i++];
      log.append(l);
      if (l.startsWith('  ')) log.append(el('b', '', '  OK'));
      log.append('\n');
      setTimeout(tick, i === 1 ? 500 : 210);
    };
    tick();
    b.onclick = () => start();
  }
  function start(jump) {
    if (started) return;
    started = true;
    document.body.classList.remove('off0');
    $('#boot').classList.add('off');
    setTimeout(() => $('#boot').remove(), 900);
    wire();
    run = true;
    wake();
    try {
      navigator.wakeLock?.request('screen').catch(() => {});
    } catch (e) {}
    if (!jump) {
      place(0);
      cur = null;
    }
    // phones only allow sound that a press has started: the same press unlocks the video for later
    const tv = tvSec.video;
    tv.play().catch(() => {});
    tv.pause();
    load(track);
    music(true);
    drawDeck();
  }

  $('#app').innerHTML = `<canvas id="bg" aria-hidden="true"></canvas><main></main><div id="crt"></div>
<nav id="dial" aria-label="Chapters"></nav>
<nav id="deck" aria-label="Controls"><button class="b" id="back" aria-label="Back">${ic('M18 4v16L8 12zM5 4h2.500v16H5z')}</button><button class="b main" id="play" aria-label="Play or pause"></button><button class="b nx" id="next" aria-label="Next">${ic('M6 4v16l10-8zM16.500 4H19v16h-2.500z')}<span class="l">Next</span></button><button class="b" id="dir" aria-label="Change scrolling direction"></button><span id="where"></span><span class="sp"></span><canvas id="spec" width="150" height="40" aria-hidden="true"></canvas><button class="b" id="song" aria-label="Next song">${I.note}<span></span></button><button class="b" id="mute"></button><input id="vol" type="range" min="0" max="100" aria-label="Volume"><button class="b" id="mapb" aria-label="All chapters">${I.map}<span class="l">Chapters</span></button><button class="b" id="edit" aria-label="Edit">${I.edit}<span class="l">Edit</span></button><button class="b" id="full" aria-label="Full screen">${I.full}</button></nav>
<div class="pop" id="map" role="dialog" aria-label="Chapters"><header>Chapters<button class="b">Close</button></header><div class="in"></div></div>
<div class="pop" id="setup" role="dialog" aria-label="Edit"><header>Edit<button class="b">Done</button></header><div class="in"></div></div>
<div id="view" role="dialog" aria-label="Enlarged photo"></div><div id="toast" role="status"></div>
<div id="boot"><h1><span>Corage</span><span>Reunion 2026</span></h1><div id="log"></div><button class="key" type="button">Press to start</button></div>`;
  cv = $('#bg');
  g2 = cv.getContext('2d');
  $('#back').onclick = () => go(-1);
  $('#next').onclick = () => go(1);
  $('#play').onclick = togglePlay;
  $('#dir').onclick = () => ((dir = -dir), setRun(true));
  $('#song').onclick = () => (load(track + 1), music(!tvSec.live));
  $('#mute').onclick = () => ((own.mute = !own.mute), volume(), drawDeck());
  $('#vol').value = own.vol * 100;
  $('#vol').oninput = (e) => ((own.vol = e.target.value / 100), (own.mute = false), volume(), drawDeck());
  $('#mapb').onclick = () => (drawNav(), drawDeck(), $('#map').classList.toggle('show'));
  $('#map header .b').onclick = $('#view').onclick = closePops;
  $('#edit').onclick = () => setEdit(!editing);
  $('#setup header .b').onclick = () => setEdit(false);
  $('#full').onclick = fullScreen;
  addEventListener('click', (e) => e.detail && e.target.closest?.('#deck button,#dial button')?.blur());

  let idleT;
  function wake() {
    document.body.classList.remove('idle');
    clearTimeout(idleT);
    idleT = setTimeout(() => started && !editing && !popOpen() && document.body.classList.add('idle'), 3200);
  }
  ['pointermove', 'pointerdown'].forEach((v) => addEventListener(v, wake));
  const byHand = (e) => {
    if (!started) return;
    if (watching() && !popOpen()) return e.type !== 'touchstart' && e.cancelable && e.preventDefault(); // the video finishes first
    glideTo = null;
    document.body.classList.remove('rew');
    rest(2600);
  };
  ['wheel', 'touchstart', 'touchmove'].forEach((v) => addEventListener(v, byHand, { passive: false }));
  addEventListener('keydown', (e) => {
    const t = e.target, typing = t.isContentEditable || (t.tagName === 'INPUT' && t.type !== 'range'), k = e.key;
    if (k === 'Escape') return typing ? t.blur() : popOpen() ? closePops() : editing && setEdit(false);
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ' || k === 'Enter') {
      if (k === 'Enter' && t.tagName === 'BUTTON') return;
      e.preventDefault();
      if (!e.repeat) $('#view').classList.contains('show') ? closePops() : togglePlay();
      t.blur?.();
    } else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k)) e.preventDefault(), closePops(), go(1);
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) e.preventDefault(), closePops(), go(-1);
    else if (k === 'Home') e.preventDefault(), goSection(secs[0]);
    else if (k === 'End') e.preventDefault(), goSection(secs.at(-1));
    else if (/^f$/i.test(k)) fullScreen();
    else if (/^m$/i.test(k)) $('#mute').click();
    else if (/^e$/i.test(k)) e.preventDefault(), setEdit(!editing);
  });
  let rw = 0, rh = 0;
  addEventListener('resize', () => {
    // phones change the height a little when the address bar hides: ignore that
    if (innerWidth === rw && Math.abs(innerHeight - rh) < 130 && matchMedia('(pointer:coarse)').matches) return;
    (rw = innerWidth), (rh = innerHeight);
    layout();
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  document.body.classList.toggle('calm', calm());
  document.body.classList.add('off0');
  build();
  (rw = innerWidth), (rh = innerHeight);
  volume();
  document.fonts?.ready.then(layout);
  loadMine();
  boot();
  requestAnimationFrame((t) => ((lastT = t), frame(t)));
  window.__m = { song: () => playing, secs: () => secs, stops: () => stops, place, go, own, AU, state: () => ({ cur: cur?.id, run, waiting, pos, beat, beats, level, dir, started, glide: !!glideTo, freq: !!freq && freq.some((v) => v) }) };
})();
