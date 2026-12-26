// Corage Reunion slideshow. Photos, video and music are stored in the HTML file; the look is in style.css.
function corage() {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q),
    $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const DATA = JSON.parse($('#data').textContent),
    PH = Object.fromEntries(DATA.photos.map((p) => [p.id, p])),
    DEF = Object.fromEntries(DATA.slides.map((s) => [s.id, s]));
  const BR = ['boy', 'bebie', 'lelit', 'fe', 'dodong', 'inday', 'jojo'], // eldest to youngest
    NAME = { bebie: 'Bebie', boy: 'Boy', dodong: 'Dodong', fe: 'Fe', inday: 'Inday', jojo: 'Jojo', lelit: 'Lelit' };
  const COL = {
    bebie: '#d81e3a',
    boy: '#1f8f5a',
    dodong: '#e79a16',
    fe: '#c23a8c',
    inday: '#2f7fd1',
    jojo: '#7a4fc9',
    lelit: '#12a0a0',
  };
  const FRESH = {
    id: 'main',
    sec: 7,
    vol: 0.6,
    mute: false,
    src: 'happy',
    happy: 1,
    lolo: 'Titing',
    lola: 'Sebia',
    branches: BR.map((b) => ({ id: b, name: NAME[b] })),
    orderOK: true,
    birthOrder: 1,
    order: DATA.slides.map((s) => s.id),
    hidden: { mix2: 1 },
    text: {},
    ok: {},
    dares: [
      'Sing one line of a Christmas carol, all together',
      'Do your best budots for 10 seconds',
      'Hug someone from another branch',
      'Tell us your funniest family memory',
      'Everyone in the branch: one big group pose!',
      'Speak only in a whisper until the next chapter',
      'Say one thing you love about Lolo and Lola',
      'Pick a cousin and copy their laugh',
      'Lead the whole room in a loud "Maligayang Pasko!"',
      'Show your best parol impression: twinkle!',
    ],
    quiz: [
      { q: 'How many brothers and sisters started the seven branches?', o: ['Five', 'Six', 'Seven', 'Eight'], a: 2 },
      { q: 'What do we call the Christmas Eve midnight feast?', o: ['Merienda', 'Noche Buena', 'Media Noche', 'Fiesta'], a: 1 },
      { q: 'What year is written on our oldest reunion photo?', o: ['1961', '1971', '1981', '1991'], a: 1 },
      { q: 'How many dawn Masses make a complete Simbang Gabi?', o: ['Three', 'Seven', 'Nine', 'Twelve'], a: 2 },
      { q: 'Who is the eldest of the seven siblings?', o: ['Boy', 'Dodong', 'Inday', 'Lelit'], a: 0 },
      { q: 'Where did Lolo and Lola first meet?', o: ['Robinsons Mall', 'Tubigon, Bohol', 'Cabulihan, Bohol', 'West Poblacion, Kalilangan'], a: 1 },
    ],
    guess: { g1: 'jojo-01', g2: 'sibold-07' },
    then: { t1: ['lolo-02', 'lolo-01'], t2: ['sibold-05', 'mix-59'] },
    pos: 0,
  };
  let S, KEY;
  {
    const emb = JSON.parse($('#saved').textContent);
    KEY = 'corage-2026-' + ((emb && emb.id) || 'main');
    let loc = null;
    try {
      loc = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {}
    S = Object.assign(structuredClone(FRESH), emb || {}, loc || {});
    S.order = S.order.filter((i) => DEF[i]);
    DATA.slides.forEach((s, n) => {
      if (S.order.includes(s.id)) return;
      let k = n;
      while (k > 0 && DATA.slides[k].type === 'photos') k--;
      let j = S.order.indexOf(DATA.slides[k].id);
      if (s.type !== 'photos' && n) j = S.order.indexOf(DATA.slides[n - 1].id) + 1;
      else if (k === n || j < 0) j = S.order.length - 1;
      else {
        j++;
        while (j < S.order.length && DEF[S.order[j]].type === 'photos') j++;
      }
      S.order.splice(j, 0, s.id);
    });
    // Names and answers that were still empty in older saved edits
    S.lolo = S.lolo || FRESH.lolo;
    S.lola = S.lola || FRESH.lola;
    S.quiz = S.quiz.map((q) => (q.a < 0 && q.o.every((o) => o === '____') && FRESH.quiz.find((f) => f.q === q.q)) || q);
    // Edits saved before the birth order was known: put the families in order once, keep everything else.
    const old = loc || emb;
    // Edits saved when there were only carols: switch to the happy music once.
    if (old && !old.happy) {
      if (S.src === 'carols') S.src = 'happy';
      S.happy = 1;
    }
    if (old && !old.birthOrder) {
      const isHead = (i) => BR.some((b) => i === b + '0');
      const blocks = {};
      const rest = [];
      let head = null;
      S.order.forEach((i) => {
        if (isHead(i)) {
          blocks[(head = i)] = [i];
          rest.push(null);
        } else if (head && DEF[i].type === 'photos') blocks[head].push(i);
        else {
          head = null;
          rest.push(i);
        }
      });
      let n = 0;
      S.order = rest.flatMap((i) => (i === null ? blocks[BR[n++] + '0'] : [i]));
      S.branches = BR.map((id) => S.branches.find((b) => b.id === id));
      S.quiz.forEach((q) => {
        if (q.q === 'Who is the eldest of the seven siblings?' && q.a < 0 && q.o[0] === 'Boy') q.a = 0;
      });
      S.orderOK = true;
      S.birthOrder = 1;
    }
  }
  let warned = false;
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {
      if (!warned) {
        warned = true;
        toast('This browser is not keeping your edits. Use "Save a copy" before closing.');
      }
    }
  };

  /* ---------- helpers ---------- */
  const E = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const txt = (tag, cls, t) => {
    const e = E(tag, cls);
    e.textContent = t;
    return e;
  };
  const btn = (cls, t, fn) => {
    const b = txt('button', cls, t);
    b.type = 'button';
    b.onclick = (e) => {
      e.stopPropagation();
      fn(e);
    };
    return b;
  };
  const urls = {};
  function bytes(b64) {
    const s = atob(b64),
      u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }
  const url = (id) =>
    urls[id] || (urls[id] = URL.createObjectURL(new Blob([bytes($('#p-' + id).textContent)], { type: 'image/webp' })));
  const vurl = () =>
    urls.video || (urls.video = URL.createObjectURL(new Blob([bytes($('#v-open').textContent)], { type: 'video/mp4' })));
  // Gets the opening video ready while the title is showing, so it starts at once.
  let warm = null;
  const warmUp = () => {
    if (warm) return;
    warm = document.createElement('video');
    warm.preload = 'auto';
    warm.src = vurl();
  };
  const thumb = (id) => 'data:image/jpeg;base64,' + PH[id].t;
  const ar = (id) => PH[id].w / PH[id].h;
  const img = (id) => {
    const i = new Image();
    i.src = url(id);
    i.dataset.id = id;
    i.alt = 'Family photo';
    i.draggable = false;
    return i;
  };
  let toastT;
  function toast(t) {
    const e = $('#toast');
    e.textContent = t;
    e.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => e.classList.remove('show'), 4200);
  }
  const bn = (id) => S.branches.find((b) => b.id === id).name || '____';

  /* ---------- editable text: everything shown on a slide goes through here ---------- */
  const SPECIAL = {
    lolo: { get: () => S.lolo, set: (v) => (S.lolo = v) },
    lola: { get: () => S.lola, set: (v) => (S.lola = v) },
  };
  function dflt(k) {
    const [id, f] = k.split('.');
    const s = DEF[id];
    if (f === 'cap') return s.cap || '';
    const D = {
      'boy0.par': 'Boy and Pita',
      'bebie0.par': 'Bebie and Totoy',
      'lelit0.par': 'Lelit and Nestor',
      'fe0.par': 'Fe and Bobong',
      'dodong0.par': 'Dodong and Liit',
      'inday0.par': 'Inday and Dodong',
      'jojo0.par': 'Jojo and Vicky',
      'title.h': 'Corage Reunion 2026',
      'title.s': 'Seven branches, one family. Maligayang Pasko!',
      'lolo0.h': S.lolo || S.lola ? `${('Lolo ' + S.lolo).trim()} & ${('Lola ' + S.lola).trim()}` : 'Lolo & Lola',
      'lolo0.s': 'Where our story begins',
      'sib0.h': 'The Seven Siblings',
      'sib0.s': 'Brothers and sisters, then and now',
      'mix0.h': 'Mixed Memories',
      'mix0.s': 'All the branches, all together',
      'tree.done': 'All seven branches are shining!',
      'g1.h': 'Guess who?',
      'g1.ans': 'A birthday star from the ' + bn('jojo') + ' branch!',
      'g2.h': 'Guess who?',
      'g2.ans': 'From the siblings’ old album. Who knows the name?',
      'wheel.h': 'Spin for a branch!',
      'quiz.h': 'Family quiz',
      't1.h': 'Then and now',
      't1.a': 'Then',
      't1.b': 'Now',
      't2.h': 'Our reunions, then and now',
      't2.a': '1971',
      't2.b': 'Now',
      'end.h': 'Maligayang Pasko, Corage family!',
      'end.s': 'Until our next reunion. We love you all.',
    };
    if (k in D) return D[k];
    if (s && s.type === 'chapter') {
      if (f === 'h') return bn(s.b) + '’s Family';
      return '';
    }
    return '';
  }
  const FACT = new Set([
    ...BR.map((b) => b + '0.par'),
    'title.h',
    'lolo0.h',
    'sib0.h',
    'mix0.h',
    'g1.h',
    'g2.h',
    'quiz.h',
    't1.h',
    't1.a',
    't1.b',
    't2.b',
    ...BR.map((b) => b + '0.h'),
  ]);
  const get = (k) => (k in SPECIAL ? SPECIAL[k].get() : (S.text[k] ?? dflt(k)));
  const isDraft = (k) => !(k in SPECIAL) && !FACT.has(k) && S.text[k] == null && !S.ok[k] && dflt(k) !== '';
  let editing = false;
  function T(tag, cls, k, ph) {
    const e = E(tag, cls);
    e.textContent = get(k);
    e.dataset.k = k;
    if (editing) {
      e.contentEditable = 'true';
      e.spellcheck = false;
      e.dataset.ph = ph || 'Type here';
      if (isDraft(k)) e.classList.add('draft');
      e.oninput = () => {
        const v = e.innerText.replace(/\s*\n\s*/g, ' ').trim();
        if (k in SPECIAL) SPECIAL[k].set(v);
        else S.text[k] = v;
        e.classList.remove('draft');
        if (!v) e.textContent = '';
        save();
      };
      e.onkeydown = (v) => {
        if (v.key === 'Enter') {
          v.preventDefault();
          e.blur();
        }
      };
      e.onpaste = (v) => {
        v.preventDefault();
        document.execCommand('insertText', false, v.clipboardData.getData('text/plain').replace(/\s+/g, ' '));
      };
      e.onblur = () => {
        if (tab === 'todo') drawPanel();
      };
    }
    return e;
  }

  /* ---------- drawings ---------- */
  function parol(c, c2 = '#f6c445') {
    const pt = (r, a) => [100 + r * Math.sin(a), 104 - r * Math.cos(a)],
      P = Math.PI,
      f = (n) => n.map((v) => v.toFixed(1)).join(',');
    let star = '',
      ring = '',
      tail = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * P) / 5,
        o = pt(80, a),
        l = pt(33, a - P / 5),
        r = pt(33, a + P / 5);
      star += `<path d="M100,104L${f(l)}L${f(o)}Z" fill="${c}"/><path d="M100,104L${f(r)}L${f(o)}Z" fill="color-mix(in oklab,${c} 62%,white)"/><path d="M${f(l)}L${f(o)}L${f(r)}" fill="none" stroke="${c2}" stroke-width="2.4" stroke-linejoin="round"/>`;
    }
    for (let i = 0; i < 30; i++) {
      const a = (i * 2 * P) / 30,
        p = pt(85, a);
      ring += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6.4" fill="${i % 2 ? c2 : '#fff4dc'}"${i % 3 ? '' : ` class="bulb" style="animation-delay:${-(i % 7) * 0.45}s"`}/>`;
    }
    for (const s of [-1, 1]) {
      const p = pt(80, (s * 4 * P) / 5);
      for (let j = -3; j <= 3; j++)
        tail += `<path d="M${f(p)}q${j * 3},34 ${j * 4.4 + s * 3},${68 - Math.abs(j) * 5}" stroke="${j % 2 ? c2 : c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
      tail += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="8" fill="${c2}"/>`;
    }
    return `<svg class="parol" style="animation-delay:${-Math.random() * 6}s" viewBox="0 0 200 250" aria-hidden="true"><path d="M100,-300V20" stroke="#d9b25a" stroke-width="1.6"/><circle cx="100" cy="104" r="85" fill="#0a153366"/>${tail}${ring}${star}<circle cx="100" cy="104" r="9" fill="#fff4dc"/></svg>`;
  }
  const BULB = ['#ff4b55', '#ffd35c', '#43d08a', '#6fb4ff', '#ff9a3d'];
  function lights(cls, n, h) {
    let d = '',
      b = '';
    const w = 1600 / n;
    for (let i = 0; i < n; i++) {
      const x = i * w;
      d += `M${x},0Q${x + w / 2},${h * 1.5} ${x + w},0`;
      for (let j = 1; j < 6; j++) {
        const t = j / 6,
          y = 2 * t * (1 - t) * h * 1.5;
        b += `<ellipse class="bulb" style="animation-delay:${-(((i * 5 + j) * 0.71) % 3.2).toFixed(2)}s" cx="${(x + w * t).toFixed(1)}" cy="${(y + 8).toFixed(1)}" rx="6" ry="9" fill="${BULB[(i * 5 + j) % 5]}"/>`;
      }
    }
    return `<svg class="${cls}" viewBox="0 0 1600 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="${d}" fill="none" stroke="#1e6b45" stroke-width="3"/>${b}</svg>`;
  }
  function wire() {
    let b = '';
    for (let i = 0; i < 32; i++)
      b += `<circle class="bulb" style="animation-delay:${-((i * 0.71) % 3.2).toFixed(2)}s" cx="${25 + i * 50}" cy="${i % 2 ? 19 : 23}" r="6" fill="${BULB[i % 5]}"/>`;
    return `<svg class="wire" viewBox="0 0 1600 34" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0,14${'q25,14 50,0'.repeat(32)}" fill="none" stroke="#1e6b45" stroke-width="3"/>${b}</svg>`;
  }
  function scene() {
    let st = '',
      weave = '',
      win = '',
      orn = '';
    const R = (i, m) => (((i * 7919 + 13) % 997) / 997) * m;
    for (let i = 0; i < 70; i++)
      st += `<circle cx="${R(i, 1600).toFixed(0)}" cy="${R(i * 3 + 5, 480).toFixed(0)}" r="${(1 + R(i, 1.6)).toFixed(1)}" fill="#fff4dc" opacity="${(0.35 + R(i + 9, 0.6)).toFixed(2)}"/>`;
    for (let i = 0; i < 27; i++)
      weave += `<path d="M${i * 62 - 20},790l31,55l31,-55z" fill="${['#c4152b', '#f6c445', '#0d6b43'][i % 3]}"/><path d="M${i * 62 + 11},900l31,-55l31,55z" fill="${['#f6c445', '#0d6b43', '#c4152b'][i % 3]}" opacity=".85"/>`;
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++)
        win += `<rect x="${200 + c * 27}" y="${552 + r * 27}" width="24" height="24" rx="2" fill="#ffdf8f"/>`;
    [
      [1330, 470],
      [1382, 500],
      [1300, 545],
      [1362, 560],
      [1420, 575],
      [1275, 630],
      [1335, 640],
      [1400, 650],
      [1455, 662],
      [1250, 705],
      [1312, 715],
      [1380, 722],
      [1440, 730],
    ].forEach(
      ([x, y], i) =>
        (orn += `<circle class="${i % 2 ? 'bulb' : ''}" style="animation-delay:${-i * 0.4}s" cx="${x}" cy="${y}" r="11" fill="${BULB[i % 5]}"/>`),
    );
    return `<svg class="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#0a1533"/><stop offset=".62" stop-color="#1d3a7a"/><stop offset="1" stop-color="#3a4f8f"/></linearGradient></defs>
 <rect width="1600" height="900" fill="url(#sk)"/>${st}
 <path d="M0,640Q200,520 420,610T860,590T1260,600T1600,560V900H0Z" fill="#0f2450"/><path d="M0,720Q300,640 640,700T1200,690T1600,680V900H0Z" fill="#07452c"/>
 <g><path d="M60,770C80,640 66,560 92,470" stroke="#3b2a1c" stroke-width="15" fill="none"/>${[-150, -115, -70, -30, 10, 45].map((a) => `<path transform="translate(92 470) rotate(${a})" d="M0,0Q60,-34 128,14Q62,-8 0,0" fill="#0d6b43"/>`).join('')}</g>
 <g><path d="M165,770V650M355,770V650M260,770V650" stroke="#5a3a1e" stroke-width="11"/><rect x="150" y="530" width="220" height="128" fill="#8a5a2b"/><path d="M150,560H370M150,590H370M150,620H370" stroke="#6d4520" stroke-width="3"/><rect x="194" y="546" width="116" height="88" fill="#5a3a1e"/>${win}<path d="M112,540L260,408L408,540Z" fill="#c79a4a"/><path d="M112,540L260,408L408,540M150,540L260,430M190,540L260,455M330,540L260,455M370,540L260,430" stroke="#96702c" stroke-width="4" fill="none"/></g>
 <g><rect x="1340" y="735" width="34" height="60" fill="#5a3a1e"/><path d="M1357,395L1440,530H1408L1482,640H1445L1525,760H1190L1270,640H1232L1306,530H1274Z" fill="#0d6b43"/><path d="M1296,520Q1370,560 1424,505M1252,632Q1370,690 1468,618M1206,746Q1370,790 1510,738" stroke="#f6c445" stroke-width="6" fill="none"/>${orn}<path d="M1357,340l15,38 41,3-32,26 11,40-35,-22-35,22 11,-40-32,-26 41,-3z" fill="#f6c445"/></g>
 <g><path d="M0,790H1600V900H0Z" fill="#fff4dc"/>${weave}<path d="M0,790H1600" stroke="#8d0c1e" stroke-width="9"/></g>
 <g transform="translate(0,6)">
  <ellipse cx="800" cy="776" rx="232" ry="17" fill="#2f8f4e"/><path d="M610,740C620,686 720,670 830,676C905,678 950,694 968,718L1006,712L996,736L1010,752L962,756C930,778 640,784 610,740Z" fill="#a8431b"/><path d="M640,722C700,690 830,688 930,712" stroke="#d9773a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M930,692l18,-22 10,30z" fill="#8a3413"/><circle cx="958" cy="716" r="4.5" fill="#2b0f05"/><path d="M612,732q-26,-10 -18,-26q12,-6 12,8" stroke="#a8431b" stroke-width="6" fill="none"/><path d="M690,766v14M740,770v12M860,770v12M905,764v14" stroke="#8a3413" stroke-width="13" stroke-linecap="round"/>
  <ellipse cx="500" cy="780" rx="66" ry="10" fill="#e8dcc0"/><circle cx="500" cy="738" r="40" fill="#d3172e"/><path d="M500,738L536,720A40,40 0 0 1 531,763Z" fill="#ffd766"/>
  <ellipse cx="1108" cy="780" rx="74" ry="10" fill="#2f8f4e"/><ellipse cx="1108" cy="766" rx="58" ry="15" fill="#e9a53a"/><ellipse cx="1108" cy="760" rx="50" ry="11" fill="#ffd97c"/><path d="M1080,757h18M1106,763h20M1118,755h14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="372" cy="780" rx="52" ry="9" fill="#2f8f4e"/><path d="M336,768l70,-12M340,776l70,-10M334,760l64,-14" stroke="#6b2f86" stroke-width="13" stroke-linecap="round"/><path d="M352,752l36,-6" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 9"/>
  <path d="M1212,738h46v32q0,12 -12,12h-22q-12,0 -12,-12z" fill="#fff4dc"/><path d="M1258,746q20,0 16,16q-4,10 -18,8" stroke="#fff4dc" stroke-width="6" fill="none"/><path d="M1224,728q-8,-10 0,-20q8,-10 0,-20M1244,728q-8,-10 0,-20q8,-10 0,-20" stroke="#fff4dc" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
 </g></svg>`;
  }

  /* ---------- photo layout: rows or columns, always whole photos ---------- */
  function solve(ids, W, H, g) {
    const A = ids.map(ar),
      n = A.length;
    let best = null;
    for (let m = 0; m < 1 << (n - 1); m++) {
      const rows = [[0]];
      for (let i = 1; i < n; i++) (m >> (i - 1)) & 1 ? rows.push([i]) : rows.at(-1).push(i);
      for (const col of [0, 1]) {
        const w0 = col ? H : W,
          h0 = col ? W : H,
          a = (i) => (col ? 1 / A[i] : A[i]);
        let hs = rows.map((r) => (w0 - g * (r.length - 1)) / r.reduce((s, i) => s + a(i), 0));
        const avail = h0 - g * (rows.length - 1),
          tot = hs.reduce((s, x) => s + x, 0);
        const k = Math.min(1, avail / tot);
        hs = hs.map((h) => h * k);
        const out = [];
        let y = (h0 - hs.reduce((s, x) => s + x, 0) - g * (rows.length - 1)) / 2;
        rows.forEach((r, q) => {
          const h = hs[q],
            tw = r.reduce((s, i) => s + a(i) * h, 0) + g * (r.length - 1);
          let x = (w0 - tw) / 2;
          r.forEach((i) => {
            const w = a(i) * h;
            out[i] = col ? { x: y, y: x, w: h, h: w } : { x, y, w, h };
            x += w + g;
          });
          y += h + g;
        });
        const ar2 = out.map((o) => o.w * o.h),
          sc = ar2.reduce((s, x) => s + x, 0) + Math.min(...ar2) * n * 1.2;
        if (!best || sc > best.sc) best = { sc, out };
      }
    }
    return best.out;
  }
  const cap = (id) => get(id + '.cap');
  function pic(id, caption) {
    const b = E('button', 'pic');
    b.type = 'button';
    b.setAttribute('aria-label', 'Enlarge photo');
    b.append(img(id));
    b.onclick = (e) => {
      e.stopPropagation();
      openLB(id, caption());
    };
    return b;
  }

  const R = {
    photos(s) {
      const n = s.ph.length,
        one = n === 1,
        tall = one && ar(s.ph[0]) < 0.99,
        e = E('div', 'slide photos ' + (tall ? 'half framed' : one ? 'full' : 'framed'));
      const bd = new Image();
      bd.className = 'backdrop';
      bd.src = thumb(s.ph[0]);
      bd.alt = '';
      e.append(bd);
      const a = E('div', 'area');
      s.ph.forEach((p) => a.append(pic(p, () => cap(s.id))));
      e.append(a);
      const c = T('div', 'cap', s.id + '.cap', 'Add a caption');
      if (tall) {
        const d = E('div', 'side', parol(COL[BR[S.order.indexOf(s.id) % 7]]));
        d.append(c);
        e.append(d);
      } else {
        const d = E('div', 'capbar', wire());
        d.append(c);
        e.append(d);
      }
      e._fit = () => {
        const st = $('#stage').getBoundingClientRect(),
          W = st.width,
          H = st.height,
          port = W <= H,
          side = tall && !port;
        a.style.right = side ? '50%' : '0';
        a.style.bottom = side ? '0' : '';
        const cp = H * (port ? 0.13 : 0.12),
          pd = one && !tall ? 0 : Math.min(W, H) * 0.03,
          aw = (side ? W / 2 : W) - 2 * pd,
          ah = (side ? H : H - cp) - 2 * pd - (pd ? 0 : H * 0.012),
          r = solve(s.ph, aw, ah, Math.min(W, H) * 0.025);
        $$('.pic', a).forEach((p, i) => {
          const o = r[i];
          Object.assign(p.style, { left: o.x + pd + 'px', top: o.y + pd + 'px', width: o.w + 'px', height: o.h + 'px' });
        });
      };
      return e;
    },
    video(s) {
      const e = E('div', 'slide film'),
        v = warm || E('video');
      v.playsInline = true;
      v.preload = 'auto';
      if (!warm) v.src = vurl();
      warm = null;
      v.volume = S.vol;
      v.muted = S.mute;
      v.setAttribute('aria-label', 'Opening video');
      v.ontimeupdate = () => {
        if (node === e && v.duration) $('#prog').style.transform = `scaleX(${v.currentTime / v.duration})`;
      };
      v.onended = () => {
        if (node === e && playing && !editing) go(1);
      };
      v.onerror = () => {
        if (node === e && started && !editing) {
          toast('The video could not play here');
          go(1);
        }
      };
      v.onclick = () => {
        if (!editing) toggle();
      };
      e.append(v);
      return e;
    },
    title(s) {
      const e = E('div', 'slide title', scene() + lights('toplights', 5, 52)),
        c = E('div', 'center');
      c.append(T('h1', '', 'title.h'), T('p', 'sub', 'title.s'));
      if (!started) {
        const r = E('div', 'row');
        r.append(btn('big', 'Start the show', () => begin(false)));
        if (S.pos > 1) r.append(btn('big g', 'Continue from slide ' + (S.pos + 1), () => begin(true)));
        c.append(r);
      }
      e.append(c);
      return e;
    },
    closing(s) {
      const e = E('div', 'slide title', scene() + lights('toplights', 5, 52)),
        c = E('div', 'center');
      c.append(T('h1', '', 'end.h'), T('p', 'sub', 'end.s'));
      e.append(c);
      return e;
    },
    section(s) {
      const cc = { lolo: '#c4152b', sib: '#0d6b43', mix: '#e79a16' }[s.sec],
        e = E('div', 'slide chap', lights('toplights', 5, 52) + `<div class="art">${parol(cc)}</div>`);
      e.style.setProperty('--c', cc);
      const t = E('div', 'txt');
      t.append(T('h1', '', s.id + '.h'));
      if (s.sec === 'lolo' && editing) {
        const r = E('div', 'roster');
        for (const [k, l] of [
          ['lolo', 'Lolo'],
          ['lola', 'Lola'],
        ]) {
          const d = E('div');
          d.append(txt('b', '', l + ' '), T('span', 'v', k, '____'));
          r.append(d);
        }
        t.append(r);
      }
      t.append(T('p', 'sub', s.id + '.s'));
      e.append(t);
      return e;
    },
    chapter(s) {
      const e = E('div', 'slide chap', lights('toplights', 5, 52) + `<div class="art">${parol(COL[s.b])}</div>`);
      e.style.setProperty('--c', COL[s.b]);
      const t = E('div', 'txt'),
        i = S.branches.findIndex((b) => b.id === s.b);
      t.append(txt('div', 'kick', `Branch ${i + 1} of 7`), T('h1', '', s.id + '.h'));
      const r = E('div', 'roster');
      for (const [f, l] of [
        ['par', 'Parents'],
        ['ch', 'Children'],
        ['gc', 'Grandchildren'],
      ])
        if (editing || get(s.id + '.' + f)) {
          const d = E('div');
          d.append(txt('b', '', l + ': '), T('span', 'v', s.id + '.' + f, '____ (hidden until filled)'));
          r.append(d);
        }
      t.append(r);
      e.append(t);
      return e;
    },
    tree(s) {
      const e = E('div', 'slide', lights('toplights', 5, 52)),
        b = E('div', 'treebox');
      e.append(b);
      const el = E('div', 'elders');
      el.append(pic('lolo-01', () => get('lolo0.h')));
      el.append(txt('div', 'names disp', get('lolo0.h')));
      const ch = txt('div', 'cheer disp', 'Tap a parol to cheer for your branch!');
      b.append(ch);
      const lit = new Set();
      const nodes = S.branches.map((x) => {
        const n = E('button', 'node', parol(COL[x.id]));
        n.type = 'button';
        n.style.setProperty('--c', COL[x.id]);
        n.append(txt('span', 'nm', x.name || '____'));
        n.onclick = (v) => {
          v.stopPropagation();
          lit.add(x.id);
          n.classList.add('lit');
          n.classList.remove('hop');
          void n.offsetWidth;
          n.classList.add('hop');
          ch.textContent = `Go, ${x.name} branch! ${lit.size < 7 ? `(${lit.size} of 7)` : ''}`;
          cheer(lit.size);
          if (lit.size === 7 && !e._won) {
            e._won = 1;
            setTimeout(() => {
              if (e.isConnected) {
                ch.textContent = get('tree.done');
                confetti();
                cheer(12);
              }
            }, 700);
          }
        };
        b.append(n);
        return n;
      });
      b.append(el);
      e._fit = () => {
        const st = $('#stage').getBoundingClientRect(),
          port = st.width <= st.height;
        let l = '';
        nodes.forEach((n, i) => {
          let x, y;
          if (port) {
            const top = i < 4;
            x = top ? 12.5 + i * 25 : 20 + (i - 4) * 30;
            y = top ? 46 : 69;
          } else {
            x = 8 + i * 14;
            y = 50 + [0, 2.5, 4, 4.5, 4, 2.5, 0][i];
          }
          n.style.left = x + '%';
          n.style.top = y + '%';
          const y0 = port ? 27 : 44;
          l += `<path d="M50,${y0}C50,${y0 + (y - y0) * 0.6} ${x},${y0} ${x},${y + 2}" fill="none" stroke="#f6c445" stroke-width="4" vector-effect="non-scaling-stroke"/>`;
        });
        $('.lines', b)?.remove();
        b.insertAdjacentHTML(
          'afterbegin',
          `<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${l}</svg>`,
        );
      };
      return e;
    },
    guess(s) {
      const id = S.guess[s.id],
        e = E('div', 'slide game guess', lights('toplights', 5, 52)),
        c = E('div', 'center'),
        bd = E('div', 'board'),
        t = E('div', 'tiles' + (ar(id) < 1 ? ' v' : '')),
        sd = E('div', 'side2'),
        ans = E('div', 'ans disp');
      e.append(c);
      bd.append(pic(id, () => get(s.id + '.ans')));
      const ts = [...Array(12)].map((_, i) => btn('tile', i + 1, (v) => v.currentTarget.classList.add('open')));
      ts.forEach((x) => t.append(x));
      bd.append(t);
      const A = T('span', '', s.id + '.ans', 'Type the answer');
      A.style.visibility = editing ? 'visible' : 'hidden';
      ans.append(A);
      const r = E('div', 'row');
      r.append(
        btn('big o', 'Open a tile', () => {
          const l = ts.filter((x) => !x.classList.contains('open'));
          l.length && l[(Math.random() * l.length) | 0].classList.add('open');
        }),
        btn('big', 'Show answer', () => {
          ts.forEach((x, i) => setTimeout(() => x.classList.add('open'), i * 60));
          A.style.visibility = 'visible';
          cheer(5);
        }),
        btn('big g', 'Cover again', () => {
          ts.forEach((x) => x.classList.remove('open'));
          if (!editing) A.style.visibility = 'hidden';
        }),
      );
      if (editing)
        r.append(
          btn('big g', 'Change photo', () =>
            choose((p) => {
              S.guess[s.id] = p;
              save();
              show(cur);
            }),
          ),
        );
      sd.append(T('h2', '', s.id + '.h'), ans, r);
      c.append(bd, sd);
      e._fit = () => {
        const st = $('#stage').getBoundingClientRect(),
          port = st.width <= st.height,
          q = solve([id], st.width * (port ? 0.9 : 0.46), st.height * (port ? 0.5 : 0.8), 0)[0];
        bd.style.width = q.w + 'px';
        bd.style.height = q.h + 'px';
      };
      return e;
    },
    wheel(s) {
      const e = E('div', 'slide game', lights('toplights', 5, 52)),
        c = E('div', 'center'),
        row = E('div', 'wheelrow'),
        B = S.branches;
      let g = '';
      e.append(c);
      B.forEach((b, i) => {
        const a = (i * 2 * Math.PI) / 7,
          z = ((i + 1) * 2 * Math.PI) / 7,
          p = (x) => `${(100 + 96 * Math.sin(x)).toFixed(2)},${(100 - 96 * Math.cos(x)).toFixed(2)}`,
          m = ((i + 0.5) * 360) / 7;
        const nm = b.name.slice(0, 14).replace(/[<&]/g, '');
        g += `<path d="M100,100L${p(a)}A96,96 0 0 1 ${p(z)}Z" fill="${COL[b.id]}" stroke="#fff4dc" stroke-width="1.5"/><text transform="rotate(${m} 100 100) translate(100 30) rotate(90)" text-anchor="start" dominant-baseline="central" font-family="Oleo" font-size="${Math.min(15, 110 / Math.max(nm.length, 1))}" fill="#fff" stroke="#0006" stroke-width=".4" x="-16">${nm}</text>`;
      });
      const w = E(
          'div',
          'wheelbox',
          `<div class="ptr"></div><svg viewBox="0 0 200 200"><g class="rot" style="transform-origin:100px 100px">${g}<circle cx="100" cy="100" r="12" fill="#f6c445"/></g></svg>`,
        ),
        rs = E('div', 'wres'),
        who = txt('div', 'who disp', ''),
        da = txt('div', 'dare', 'Which branch will it be?');
      let ang = 0,
        busy = false,
        last = -1;
      const dare = () => {
        const d = S.dares.filter(Boolean);
        if (!d.length) return 'Add some dares in the Games tab';
        let i;
        do i = (Math.random() * d.length) | 0;
        while (d.length > 1 && i === last);
        last = i;
        return d[i];
      };
      const spin = () => {
        if (busy) return;
        busy = true;
        who.textContent = '';
        da.textContent = 'Drum roll…';
        const i = (Math.random() * 7) | 0,
          target = 360 - ((i + 0.5) * 360) / 7 + (Math.random() - 0.5) * 36;
        ang += 360 * 6 + ((target - (ang % 360) + 360) % 360);
        $('.rot', w).style.transform = `rotate(${ang}deg)`;
        const k = setInterval(() => beep(900, 0.03, 0.05), 130);
        setTimeout(() => clearInterval(k), 3300);
        setTimeout(() => {
          busy = false;
          if (!e.isConnected) return;
          e._pick = B[i].id;
          who.textContent = B[i].name + ' branch!';
          da.textContent = dare();
          cheer(6);
          confetti(70);
        }, 4700);
      };
      const r = E('div', 'row');
      r.append(
        btn('big', 'Spin', spin),
        btn('big g', 'New dare', () => {
          if (!busy && who.textContent) da.textContent = dare();
        }),
      );
      rs.append(who, da, r);
      row.append(w, rs);
      c.append(T('h2', '', 'wheel.h'), row);
      return e;
    },
    quiz(s) {
      const e = E('div', 'slide game quiz', lights('toplights', 5, 52)),
        c = E('div', 'center'),
        Q = S.quiz.filter((q) => q.a >= 0 && q.q.trim() && (q.o[q.a] || '').trim());
      e.append(c);
      let i = 0,
        pts = 0;
      const draw = () => {
        c.replaceChildren(T('h2', '', 'quiz.h'));
        if (!Q.length) {
          c.append(txt('p', 'sub', 'Add questions in the Games tab.'));
          return;
        }
        if (i >= Q.length) {
          c.append(
            txt('div', 'q', 'That’s the quiz! Palakpakan!'),
            btn('big', 'Play again', () => {
              i = 0;
              draw();
            }),
          );
          confetti();
          cheer(10);
          return;
        }
        const q = Q[i];
        c.append(txt('div', 'q', q.q));
        const o = E('div', 'opts');
        let done = false;
        q.o.forEach((t, k) => {
          if (!t.trim()) return;
          o.append(
            btn('opt', t, (v) => {
              if (done) return;
              if (k === q.a) {
                done = true;
                v.currentTarget.classList.add('yes');
                cheer(6);
                confetti(50);
              } else {
                v.currentTarget.classList.add('no');
                beep(170, 0.3, 0.12);
              }
            }),
          );
        });
        const r = E('div', 'row');
        r.append(
          txt('span', 'sub', `Question ${i + 1} of ${Q.length}`),
          btn('big o', i < Q.length - 1 ? 'Next question' : 'Finish', () => {
            i++;
            draw();
          }),
        );
        c.append(o, r);
      };
      draw();
      return e;
    },
    then(s) {
      const [a, b] = S.then[s.id],
        e = E('div', 'slide game then', lights('toplights', 5, 52)),
        c = E('div', 'center'),
        x = E('div', 'ba'),
        l = E('div', 'balab');
      e.append(c);
      const o = img(a);
      o.className = 'was';
      x.append(img(b), o, E('div', 'bar'));
      const r = E('input');
      r.type = 'range';
      r.min = 0;
      r.max = 100;
      r.value = 50;
      r.step = 0.5;
      r.setAttribute('aria-label', 'Slide between then and now');
      const set = () => x.style.setProperty('--p', r.value + '%');
      r.oninput = set;
      r.onpointerup = r.onchange = () => r.blur();
      set();
      x.append(r);
      l.append(T('span', '', s.id + '.a'), T('span', '', s.id + '.b'));
      c.append(T('h2', '', s.id + '.h'), x, l);
      if (editing) {
        const w = E('div', 'row');
        [
          ['Change "then" photo', 0],
          ['Change "now" photo', 1],
        ].forEach(([t, i]) =>
          w.append(
            btn('big g', t, () =>
              choose((p) => {
                S.then[s.id][i] = p;
                save();
                show(cur);
              }),
            ),
          ),
        );
        c.append(w);
      }
      e._fit = () => {
        const st = $('#stage').getBoundingClientRect(),
          H = st.height * (editing ? 0.52 : 0.64),
          W = st.width * 0.92,
          q = Math.max(ar(a), ar(b)),
          w = Math.min(W, H * q);
        x.style.width = l.style.width = w + 'px';
        x.style.height = w / q + 'px';
      };
      return e;
    },
  };

  /* ---------- navigation ---------- */
  let cur = S.order[0],
    node = null,
    playing = false,
    started = false,
    tm,
    t0 = 0,
    left = 0;
  const HOLD = new Set(['tree', 'guess', 'wheel', 'quiz', 'then']);
  const vis = () => S.order.filter((i) => !S.hidden[i] || i === cur);
  function show(id) {
    if (id !== cur) {
      cf++;
      const k = $('#conf');
      k.width = k.width;
    }
    cur = id;
    const s = DEF[id],
      n = R[s.type](s),
      old = node;
    node = n;
    n.dataset.id = id;
    $('#stage').append(n);
    n._fit && n._fit();
    if (old) {
      $('video', old)?.pause();
      old.classList.add('out');
      old.inert = true;
      setTimeout(() => old.remove(), 700);
    }
    const v = S.order.filter((i) => !S.hidden[i]);
    $('#count').textContent = (S.hidden[id] ? 'Removed' : v.indexOf(id) + 1) + ' / ' + v.length;
    document.body.classList.toggle('hold', HOLD.has(s.type));
    if (started) {
      S.pos = Math.max(0, v.indexOf(id));
      save();
    }
    const nx = v[v.indexOf(id) + 1];
    if (nx && DEF[nx].type === 'video') setTimeout(warmUp, 300);
    if (nx && DEF[nx].ph)
      setTimeout(
        () =>
          DEF[nx].ph.forEach((p) => {
            const i = new Image();
            i.src = url(p);
            i.decode && i.decode().catch(() => {});
          }),
        300,
      );
    arm();
    if (editing && tab === 'slides') markRow();
  }
  function arm() {
    clearTimeout(tm);
    const p = $('#prog');
    p.style.transition = 'none';
    p.style.transform = 'scaleX(0)';
    $('#play').innerHTML = playing ? I.pause : I.play;
    $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
    const film = $('video', node),
      quiet = started && !editing && !!film;
    if (quiet) AU.pause();
    else if (started && wantMusic && AU.paused && AU.src) AU.play().catch(() => {});
    if (film) {
      if (playing && !editing)
        film.play().catch((x) => {
          if (x.name === 'NotAllowedError' && node.contains(film)) {
            playing = false;
            $('#play').innerHTML = I.play;
          }
        });
      else film.pause();
      film.ontimeupdate();
      return;
    }
    if (!playing || editing || HOLD.has(DEF[cur].type) || $('#lb').classList.contains('show')) return;
    void p.offsetWidth;
    p.style.transition = `transform ${S.sec}s linear`;
    p.style.transform = 'scaleX(1)';
    tm = setTimeout(() => {
      const v = vis();
      v.indexOf(cur) < v.length - 1 ? go(1) : ((playing = false), arm());
    }, S.sec * 1000);
  }
  function go(d) {
    if (!started) {
      begin(false);
      if (d > 0) return;
    }
    const v = vis(),
      i = v.indexOf(cur) + d;
    if (i >= 0 && i < v.length) show(v[i]);
  }
  function begin(cont) {
    started = true;
    playing = true;
    music(true);
    const v = S.order.filter((i) => !S.hidden[i]);
    show(cont ? v[Math.min(S.pos, v.length - 1)] : v[1] || v[0]);
  }
  function toggle() {
    if (!started) return begin(false);
    playing = !playing;
    arm();
    toast(playing ? 'Playing' : 'Paused');
  }
  function full() {
    const d = document,
      e = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else if (e.requestFullscreen || e.webkitRequestFullscreen) {
      const p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e);
      p && p.catch && p.catch(() => toast('Full screen was blocked. Press F11.'));
    } else toast('This phone does not allow full screen for web pages.');
  }
  function openLB(id, c) {
    const l = $('#lb');
    l.replaceChildren(btn('x', '✕', closeLB), img(id), txt('p', '', c || ''));
    l.classList.add('show');
    arm();
  }
  function closeLB() {
    $('#lb').classList.remove('show');
    arm();
  }
  function choose(fn) {
    const p = $('#pick'),
      g = E('div', 'g');
    DATA.photos.forEach((x) => {
      const b = btn('', '', () => {
        p.classList.remove('show');
        fn(x.id);
      });
      const i = new Image();
      i.src = thumb(x.id);
      i.alt = x.src;
      b.title = x.src;
      b.append(i);
      g.append(b);
    });
    p.replaceChildren(
      btn('x', '✕', () => p.classList.remove('show')),
      g,
    );
    p.classList.add('show');
  }

  /* ---------- music and sounds ---------- */
  const AU = new Audio();
  const packed = (cls) =>
    $$(cls).map((e) => ({
      name: e.dataset.name,
      get: () => new Blob([bytes(e.textContent)], { type: 'audio/mpeg' }),
    }));
  let tracks = {
      happy: packed('.happy'),
      carols: packed('.carol'),
      mine: [],
    },
    ti = 0,
    wantMusic = false,
    aurl,
    ac;
  $$('.mine').forEach((e) =>
    tracks.mine.push({
      name: e.dataset.name,
      emb: 1,
      get: () => new Blob([bytes(e.textContent)], { type: e.dataset.type || 'audio/mpeg' }),
    }),
  );
  const list = () => (tracks[S.src]?.length ? tracks[S.src] : tracks.happy);
  function load(i) {
    const l = list();
    ti = (i + l.length) % l.length;
    if (aurl) URL.revokeObjectURL(aurl);
    aurl = URL.createObjectURL(l[ti].get());
    AU.src = aurl;
  }
  function music(on) {
    wantMusic = on;
    if (on) {
      if (!AU.src) load(ti);
      AU.play().catch(() => {});
    } else AU.pause();
  }
  let fails = 0;
  AU.onplaying = () => {
    fails = 0;
  };
  AU.onended = () => {
    load(ti + 1);
    wantMusic && AU.play().catch(() => {});
    if (editing && tab === 'music') drawPanel();
  };
  AU.onerror = () => {
    if (++fails > list().length) return toast('No playable music found');
    toast('Could not play ' + list()[ti].name);
    load(ti + 1);
    wantMusic && AU.play().catch(() => {});
  };
  function vol() {
    AU.volume = S.vol;
    AU.muted = S.mute;
    $$('#stage video').forEach((v) => {
      v.volume = S.vol;
      v.muted = S.mute;
    });
    $('#vol').value = S.vol * 100;
    $('#mute').innerHTML = S.mute || !S.vol ? I.mute : I.vol;
    $('#mute').setAttribute('aria-label', S.mute ? 'Unmute' : 'Mute');
    save();
  }
  function beep(f, d, g, type = 'triangle', at = 0) {
    if (S.mute) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      const o = ac.createOscillator(),
        a = ac.createGain(),
        t = ac.currentTime + at;
      o.type = type;
      o.frequency.value = f;
      a.gain.setValueAtTime(g * S.vol * 1.4, t);
      a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a).connect(ac.destination);
      o.start(t);
      o.stop(t + d);
    } catch (e) {}
  }
  function cheer(n) {
    [523, 659, 784, 1047].forEach((f, i) => beep(f * (1 + Math.min(n, 7) * 0.02), 0.35, 0.14, 'triangle', i * 0.07));
    if (S.mute || !ac) return;
    const len = 0.9,
      b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate),
      d = b.getChannelData(0);
    for (let c = 0; c < 14 + n * 5; c++) {
      const at = (Math.random() * (len - 0.05) * ac.sampleRate) | 0;
      for (let i = 0; i < 900; i++) d[at + i] += (Math.random() * 2 - 1) * Math.exp(-i / 140) * 0.35;
    }
    const s = ac.createBufferSource(),
      g = ac.createGain();
    s.buffer = b;
    g.gain.value = S.vol * 0.35;
    s.connect(g).connect(ac.destination);
    s.start();
  }
  const db = () =>
    new Promise((y, n) => {
      const r = indexedDB.open(KEY, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('m', { autoIncrement: true });
      r.onsuccess = () => y(r.result);
      r.onerror = n;
    });
  async function dbAll() {
    try {
      const d = await db(),
        q = d.transaction('m').objectStore('m'),
        k = q.getAllKeys(),
        v = q.getAll();
      await new Promise((y, n) => {
        q.transaction.oncomplete = y;
        q.transaction.onerror = n;
      });
      v.result.forEach((x, i) => tracks.mine.push({ name: x.name, key: k.result[i], get: () => x.blob }));
    } catch (e) {}
  }
  async function addMusic(files) {
    for (const f of files) {
      if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg)$/i.test(f.name)) {
        toast(f.name + ' is not a music file');
        continue;
      }
      const t = { name: f.name.replace(/\.\w+$/, ''), get: () => f };
      tracks.mine.push(t);
      try {
        const d = await db();
        t.key = await new Promise((y, n) => {
          const r = d.transaction('m', 'readwrite').objectStore('m').add({ name: t.name, blob: f });
          r.onsuccess = () => y(r.result);
          r.onerror = n;
        });
      } catch (e) {
        toast('Music added for now only; this browser could not store it');
      }
    }
    if (tracks.mine.length) {
      S.src = 'mine';
      save();
      load(0);
      music(true);
    }
    drawPanel();
  }

  /* ---------- confetti ---------- */
  let cf = 0;
  function confetti(n = 190) {
    const c = $('#conf'),
      x = c.getContext('2d');
    c.width = innerWidth;
    c.height = innerHeight;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) n = 25;
    const P = [...Array(n)].map(() => ({
        x: Math.random() * c.width,
        y: -Math.random() * c.height * 0.6,
        v: 2.5 + Math.random() * 3.5,
        s: c.height / 70 + (Math.random() * c.height) / 60,
        r: Math.random() * 6,
        w: (Math.random() - 0.5) * 0.12,
        c: BULB[(Math.random() * 5) | 0],
        d: Math.random() * 6,
      })),
      me = ++cf,
      st = performance.now();
    (function f(t) {
      if (me !== cf) return;
      const k = (t - st) / 1000;
      x.clearRect(0, 0, c.width, c.height);
      if (k > 5.5) return;
      x.globalAlpha = Math.min(1, Math.max(0, 5.5 - k));
      P.forEach((p) => {
        p.y += (p.v * c.height) / 800;
        p.r += p.w;
        x.save();
        x.translate(p.x + Math.sin(k * 2 + p.d) * 20, p.y);
        x.rotate(p.r);
        x.fillStyle = p.c;
        x.beginPath();
        x.moveTo(-p.s / 2, -p.s / 2);
        x.lineTo(p.s / 2, -p.s / 2);
        x.lineTo(0, p.s / 2);
        x.fill();
        x.restore();
      });
      requestAnimationFrame(f);
    })(st);
  }

  /* ---------- editing panel ---------- */
  let tab = 'todo';
  const TABS = { todo: 'To replace', slides: 'Slides', family: 'Family', games: 'Games', music: 'Music' };
  function setEdit(on) {
    editing = on;
    document.body.classList.toggle('edit', on);
    document.documentElement.style.setProperty('--panel', on && innerWidth > 760 ? '400px' : '0px');
    $('#edit').classList.toggle('on', on);
    if (on) {
      drawPanel();
      wake();
    }
    show(cur);
  }
  function drawPanel() {
    if (!editing) return;
    const b = $('#pbody'),
      sc = b.scrollTop;
    $$('.tabs button').forEach((t) => t.setAttribute('aria-selected', t.dataset.t === tab));
    b.replaceChildren();
    PANEL[tab](b);
    b.scrollTop = sc;
  }
  const label = (i) => {
    const s = DEF[i];
    return s.type === 'photos'
      ? get(i + '.cap') || '(no caption)'
      : s.type === 'video'
        ? 'Opening video'
        : s.type === 'tree'
          ? 'Family tree'
          : get(i + '.h');
  };
  const SECT = (i) => ['chapter', 'section'].includes(DEF[i].type);
  const block = (i) => {
    const o = S.order;
    let j = o.indexOf(i) + 1;
    while (j < o.length && DEF[o[j]].type === 'photos') j++;
    return [o.indexOf(i), j];
  };
  function reorderBranches(from, to) {
    const o = S.order,
      slots = S.branches.map((b) => b.id + '0'),
      bl = Object.fromEntries(slots.map((i) => [i, o.slice(...block(i))])),
      seq = o.filter((i) => slots.includes(i)),
      inB = new Set(Object.values(bl).flat());
    const [m] = S.branches.splice(from, 1);
    S.branches.splice(to, 0, m);
    const nw = S.branches.map((b) => b.id + '0');
    S.order = o.flatMap((i) => (seq.includes(i) ? bl[nw[seq.indexOf(i)]] : inB.has(i) ? [] : [i]));
    save();
    show(cur);
    drawPanel();
  }
  function markRow() {
    $$('.li', $('#pbody')).forEach((l) => {
      const on = l.dataset.i === cur;
      l.classList.toggle('cur', on);
      if (on) l.scrollIntoView({ block: 'nearest' });
    });
    $('.curname') && ($('.curname').textContent = label(cur));
    const h = $('.rm');
    if (h) h.textContent = S.hidden[cur] ? 'Put back' : 'Remove';
  }
  const PANEL = {
    todo(b) {
      b.append(
        txt('p', '', 'Everything here is missing or was made up for you. Tap a row, then change the red text on the slide.'),
      );
      const need = [];
      if (!S.lolo) need.push(['Lolo’s name', 'lolo0']);
      if (!S.lola) need.push(['Lola’s name', 'lolo0']);
      if (!S.orderOK) need.push(['Eldest-to-youngest order (not confirmed)', null, 'family']);
      S.branches.forEach((x) => {
        const m = [
          ['par', 'parents'],
          ['ch', 'children'],
          ['gc', 'grandchildren'],
        ]
          .filter(([f]) => !get(x.id + '0.' + f))
          .map((z) => z[1]);
        if (m.length && !S.ok[x.id + '.r']) need.push([`${x.name}: names of ${m.join(', ')}`, x.id + '0']);
      });
      S.quiz.forEach((q, i) => {
        if (q.a < 0) need.push([`Quiz answer: ${q.q}`, null, 'games']);
      });
      if (!S.ok.mix) need.push(['Mixed Memories: move photos to the right family, if you know it', 'mix0']);
      const row = (t, i, tb) => {
        const r = btn('li', t, () => {
          if (tb) {
            tab = tb;
            drawPanel();
          } else show(i);
        });
        b.append(r);
      };
      b.append(txt('h3', '', `Missing (${need.length})`));
      need.forEach((n) => row(...n));
      if (!need.length) b.append(txt('p', '', 'Nothing missing.'));
      const dr = [];
      S.order.forEach((i) => {
        const s = DEF[i];
        (s.type === 'photos' ? ['cap'] : ['h', 's', 'a', 'b', 'ans', 'done']).forEach((f) => {
          const k = i + '.' + f;
          if (isDraft(k)) dr.push([k, i]);
        });
      });
      const gd = !S.ok.dares;
      b.append(txt('h3', '', `Text I made up (${dr.length + (gd ? 1 : 0)})`));
      if (dr.length || gd)
        b.append(
          btn('pb', 'Keep all of it', () => {
            dr.forEach(([k]) => (S.ok[k] = 1));
            S.ok.dares = 1;
            save();
            show(cur);
            drawPanel();
          }),
        );
      if (gd) row('The dares and quiz questions', null, 'games');
      dr.forEach(([k, i]) => row(get(k), i));
    },
    slides(b) {
      const t = E('div', 'tools'),
        mv = (d) => {
          const o = S.order,
            i = o.indexOf(cur),
            j = i + d;
          if (j < 0 || j >= o.length) return;
          [o[i], o[j]] = [o[j], o[i]];
          save();
          show(cur);
          drawPanel();
        };
      t.append(
        txt('b', 'curname', label(cur)),
        E('br'),
        btn('pb l', 'Move up', () => mv(-1)),
        btn('pb l', 'Move down', () => mv(1)),
        btn('pb r rm', S.hidden[cur] ? 'Put back' : 'Remove', () => {
          S.hidden[cur] ? delete S.hidden[cur] : (S.hidden[cur] = 1);
          save();
          show(cur);
          drawPanel();
        }),
      );
      const se = E('select');
      se.setAttribute('aria-label', 'Move this slide to a chapter');
      se.append(new Option('Move to the end of a chapter…', ''));
      S.order.filter(SECT).forEach((i) => se.append(new Option(label(i), i)));
      se.disabled = DEF[cur].type !== 'photos';
      se.onchange = () => {
        const to = se.value;
        if (!to) return;
        S.order.splice(S.order.indexOf(cur), 1);
        S.order.splice(block(to)[1], 0, cur);
        save();
        show(cur);
        drawPanel();
        toast('Moved to ' + label(to));
      };
      t.append(se);
      b.append(t);
      S.order.forEach((i, n) => {
        const s = DEF[i],
          r = btn('li' + (S.hidden[i] ? ' hid' : '') + (s.type === 'photos' ? '' : ' sec'), '', () => {
            show(i);
            se.disabled = s.type !== 'photos';
          });
        r.dataset.i = i;
        r.append(txt('span', 'n', n + 1));
        if (s.ph) {
          const m = new Image();
          m.src = thumb(s.ph[0]);
          m.alt = '';
          r.append(m);
        }
        r.append(txt('span', '', label(i)));
        b.append(r);
      });
      markRow();
    },
    family(b) {
      const f = (l, k) => {
        const L = txt('label', '', l),
          i = E('input');
        i.type = 'text';
        i.value = S[k];
        i.placeholder = '____';
        i.oninput = () => {
          S[k] = i.value.trim();
          save();
        };
        i.onchange = () => show(cur);
        L.append(i);
        b.append(L);
      };
      b.append(txt('h3', '', 'Grandparents'));
      f('Lolo', 'lolo');
      f('Lola', 'lola');
      b.append(
        txt('h3', '', 'Seven siblings, eldest first'),
        txt('p', '', 'Names come from your folders. Moving a name also moves that family’s whole chapter.'),
      );
      S.branches.forEach((x, n) => {
        const r = E('div', 'br'),
          i = E('input');
        i.type = 'text';
        i.value = x.name;
        i.setAttribute('aria-label', 'Sibling ' + (n + 1));
        i.oninput = () => {
          x.name = i.value.trim();
          save();
        };
        i.onchange = () => show(cur);
        const u = btn('pb l', '▲', () => reorderBranches(n, n - 1)),
          d = btn('pb l', '▼', () => reorderBranches(n, n + 1));
        u.disabled = !n;
        d.disabled = n === 6;
        u.setAttribute('aria-label', 'Move up');
        d.setAttribute('aria-label', 'Move down');
        r.append(txt('b', '', n + 1), i, u, d);
        b.append(r);
      });
      const l = E('label', 'ck'),
        c = E('input');
      c.type = 'checkbox';
      c.checked = S.orderOK;
      c.onchange = () => {
        S.orderOK = c.checked;
        save();
      };
      l.append(c, 'This order is correct');
      b.append(l);
      b.append(
        txt('h3', '', 'Parents, children, grandchildren'),
        txt(
          'p',
          '',
          'Type these on each family’s title slide. A line left empty is not shown, so a branch without grandchildren needs nothing.',
        ),
      );
      S.branches.forEach((x) => b.append(btn('pb l', x.name || '____', () => show(x.id + '0'))));
    },
    games(b) {
      b.append(txt('h3', '', 'Dares, one per line'));
      const t = E('textarea');
      t.value = S.dares.join('\n');
      t.setAttribute('aria-label', 'Dares');
      t.oninput = () => {
        S.dares = t.value
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean);
        S.ok.dares = 1;
        save();
      };
      b.append(t);
      b.append(
        txt('h3', '', 'Quiz questions'),
        txt('p', '', 'Mark the right answer with the circle. A question with no answer marked is skipped in the show.'),
      );
      const re = () => {
        save();
        if (DEF[cur].type === 'quiz') show(cur);
      };
      S.quiz.forEach((q, n) => {
        const d = E('div', 'qz'),
          i = E('input');
        i.type = 'text';
        i.value = q.q;
        i.setAttribute('aria-label', 'Question ' + (n + 1));
        i.oninput = () => {
          q.q = i.value;
          save();
        };
        i.onchange = re;
        d.append(i);
        q.o.forEach((o, k) => {
          const r = E('div', 'o'),
            c = E('input'),
            x = E('input');
          c.type = 'radio';
          c.name = 'q' + n;
          c.checked = q.a === k;
          c.setAttribute('aria-label', 'Right answer');
          c.onchange = () => {
            q.a = k;
            re();
          };
          x.type = 'text';
          x.value = o;
          x.setAttribute('aria-label', 'Choice ' + (k + 1));
          x.oninput = () => {
            q.o[k] = x.value;
            save();
          };
          x.onchange = re;
          r.append(c, x);
          d.append(r);
        });
        d.append(
          btn('pb l', 'Delete question', () => {
            S.quiz.splice(n, 1);
            re();
            drawPanel();
          }),
        );
        b.append(d);
      });
      b.append(
        btn('pb', 'Add a question', () => {
          S.quiz.push({ q: '', o: ['', '', '', ''], a: -1 });
          save();
          drawPanel();
        }),
        txt('h3', '', 'Photos in the games'),
      );
      for (const [i, l] of [
        ['g1', 'Guess who, first'],
        ['g2', 'Guess who, second'],
        ['t1', 'Then and now, first'],
        ['t2', 'Then and now, second'],
        ['wheel', 'Wheel'],
        ['quiz', 'Quiz'],
      ])
        b.append(btn('pb l', l, () => show(i)));
    },
    music(b) {
      const L = txt('label', '', 'Seconds per slide'),
        i = E('input');
      i.type = 'number';
      i.min = 2;
      i.max = 120;
      i.id = 'sec';
      i.value = S.sec;
      i.onchange = () => {
        S.sec = Math.min(120, Math.max(2, +i.value || 7));
        i.value = S.sec;
        save();
        arm();
      };
      L.append(i);
      b.append(txt('h3', '', 'Timing'), L, txt('p', '', 'Games and the family tree wait until you press Next.'));
      b.append(txt('h3', '', 'Music'));
      const V = txt('label', '', 'Volume'),
        v = E('input');
      v.type = 'range';
      v.min = 0;
      v.max = 100;
      v.value = S.vol * 100;
      v.style.width = '100%';
      v.oninput = () => {
        S.vol = v.value / 100;
        S.mute = false;
        vol();
      };
      V.append(v);
      b.append(
        V,
        btn('pb', AU.paused ? 'Play music' : 'Stop music', () => {
          music(AU.paused);
          setTimeout(drawPanel, 150);
        }),
      );
      const F = E('label', 'pb');
      F.textContent = 'Add my own MP3s';
      F.style.display = 'inline-block';
      const f = E('input');
      f.type = 'file';
      f.accept = 'audio/*,.mp3,.m4a';
      f.multiple = true;
      f.hidden = true;
      f.id = 'mp3';
      f.onchange = () => addMusic([...f.files]);
      F.append(f);
      b.append(F);
      for (const [k, h] of [
        ['mine', 'My music'],
        ['happy', 'Happy music (made for this show, free to use)'],
        ['carols', 'Traditional carols (free to use)'],
      ]) {
        if (!tracks[k].length) continue;
        b.append(txt('h3', '', h));
        tracks[k].forEach((t, n) => {
          const on = list() === tracks[k] && ti === n && !AU.paused,
            r = E('div', 'br'),
            p = btn('li' + (on ? ' cur' : ''), t.name, () => {
              S.src = k;
              save();
              load(n);
              music(true);
              setTimeout(drawPanel, 150);
            });
          r.append(p);
          if (k === 'mine')
            r.append(
              btn('pb l', '✕', async () => {
                if (t.key != null)
                  try {
                    (await db()).transaction('m', 'readwrite').objectStore('m').delete(t.key);
                  } catch (e) {}
                t.dead = 1;
                tracks.mine.splice(n, 1);
                if (S.src === 'mine') {
                  if (!tracks.mine.length) S.src = 'happy';
                  save();
                  load(0);
                  wantMusic && music(true);
                }
                drawPanel();
              }),
            );
          b.append(r);
        });
      }
      b.append(
        txt('h3', '', 'Keep your edits'),
        txt(
          'p',
          '',
          'Edits are saved in this browser on this device. To use them on another laptop or phone, save a copy and move that file. It holds all the photos, so share it only with family.',
        ),
        btn('pb', 'Save a copy', saveCopy),
        btn('pb l', 'Undo all edits', function f(e) {
          const x = e.currentTarget;
          if (x.dataset.s) {
            localStorage.removeItem(KEY);
            S = structuredClone(FRESH);
            save();
            vol();
            cur = S.order[0];
            show(cur);
            drawPanel();
            toast('All edits undone');
          } else {
            x.dataset.s = 1;
            x.textContent = 'Tap again to erase all edits';
          }
        }),
      );
    },
  };
  /* A saved copy is one single file: the styles and this script are packed inside it. */
  function packHead(head) {
    $$('link,style', head).forEach((e) => e.remove());
    const s = E('style');
    s.textContent = $('#css-copy').textContent;
    head.append(s);
    return head.outerHTML;
  }
  async function saveCopy() {
    toast('Preparing your copy…');
    await new Promise((r) => setTimeout(r, 60));
    const id = 'c' + Date.now().toString(36),
      st = { ...S, id, pos: 0 },
      head = $('head').cloneNode(true),
      P = [
        '<!DOCTYPE html>\n<html lang="en">',
        packHead(head),
        '<body>\n<div id="app"><p id="boot">Preparing the photos…</p></div>\n',
      ];
    $$('.blob')
      .filter((e) => !e.classList.contains('mine'))
      .forEach((e) => P.push(e.outerHTML, '\n'));
    for (const t of tracks.mine) {
      const u = await new Promise((y, n) => {
          const r = new FileReader();
          r.onload = () => y(r.result);
          r.onerror = n;
          r.readAsDataURL(t.get());
        }),
        s = E('script', 'blob mine');
      s.type = 'text/plain';
      s.dataset.name = t.name;
      s.dataset.type = t.get().type;
      s.textContent = u.slice(u.indexOf(',') + 1);
      P.push(s.outerHTML, '\n');
    }
    P.push(
      '<script type="application/json" id="saved">',
      JSON.stringify(st).replace(/</g, '\\u003c'),
      '<\/script>\n',
      '<script id="js">',
      corage.toString(),
      '\ncorage();<\/script>',
      '\n</body></html>',
    );
    const a = E('a');
    a.href = URL.createObjectURL(new Blob(P, { type: 'text/html' }));
    a.download = 'Corage Reunion 2026 (my copy).html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast('Copy saved to your Downloads folder');
  }

  /* ---------- shell ---------- */
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,
    I = {
      play: ic('M7 4v16l13-8z'),
      pause: ic('M6 4h4v16H6zM14 4h4v16h-4z'),
      back: ic('M18 4v16L8 12zM5 4h2.500v16H5z'),
      next: ic('M6 4v16l10-8zM16.500 4H19v16h-2.500z'),
      vol: ic('M4 9v6h4l5 5V4L8 9zM16 8a5 5 0 010 8zM16 4.500v-2a10 10 0 010 19v-2a8 8 0 000-15z'),
      mute: ic(
        'M4 9v6h4l5 5V4L8 9zM22 9.400L20.600 8 18.500 10.100 16.400 8 15 9.400l2.100 2.100L15 13.600 16.400 15l2.100-2.100 2.100 2.100 1.400-1.400-2.100-2.100z',
      ),
      full: ic('M4 4h6v2.500H6.500V10H4zM14 4h6v6h-2.500V6.500H14zM4 14h2.500v3.500H10V20H4zM17.500 14H20v6h-6v-2.500h3.500z'),
      edit: ic(
        'M4 16.500V20h3.500L18 9.500 14.500 6zM20.700 6.800a1 1 0 000-1.400l-2.100-2.100a1 1 0 00-1.400 0L15.600 4.900l3.500 3.500z',
      ),
    };
  $('#app').innerHTML =
    `<main id="stage"></main><canvas id="conf"></canvas><nav id="bar" aria-label="Slideshow controls"><div id="prog"></div><div class="grp"><button class="ib" id="back" aria-label="Back">${I.back}</button><button class="ib main" id="play"></button><button class="ib nx" id="next" aria-label="Next">${I.next}</button><span id="count"></span></div><span class="sp"></span><div class="grp"><button class="ib" id="mute"></button><input id="vol" type="range" min="0" max="100" aria-label="Volume"><button class="ib" id="edit" aria-label="Edit">${I.edit}<span class="lbl">Edit</span></button><button class="ib" id="full" aria-label="Full screen">${I.full}</button></div></nav>
<aside id="panel" aria-label="Edit the slideshow"><header><b>Edit the slideshow</b><button class="ib" id="done">Done</button></header><div class="tabs" role="tablist">${Object.entries(
      TABS,
    )
      .map(([k, v]) => `<button role="tab" data-t="${k}">${v}</button>`)
      .join(
        '',
      )}</div><div id="pbody"></div></aside><div id="lb" role="dialog" aria-label="Enlarged photo"></div><div id="pick" role="dialog" aria-label="Choose a photo"></div><div id="toast" role="status"></div>`;
  $('#back').onclick = () => go(-1);
  $('#next').onclick = () => go(1);
  $('#play').onclick = toggle;
  $('#full').onclick = full;
  $('#edit').onclick = () => setEdit(!editing);
  $('#done').onclick = () => setEdit(false);
  $('#mute').onclick = () => {
    S.mute = !S.mute;
    vol();
  };
  $('#vol').oninput = (e) => {
    S.vol = e.target.value / 100;
    S.mute = false;
    vol();
  };
  $('#vol').onpointerup = (e) => e.target.blur();
  $('#lb').onclick = closeLB;
  $$('.tabs button').forEach(
    (t) =>
      (t.onclick = () => {
        tab = t.dataset.t;
        drawPanel();
        $('#pbody').scrollTop = 0;
        if (tab === 'slides') markRow();
      }),
  );
  let idleT;
  function wake() {
    document.body.classList.remove('idle');
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (started && !editing && !document.body.classList.contains('small')) document.body.classList.add('idle');
    }, 3000);
  }
  ['pointermove', 'pointerdown'].forEach((v) => addEventListener(v, wake));
  addEventListener('click', (e) => {
    const b = e.target.closest('#bar button');
    if (b && e.detail) b.blur();
  });
  addEventListener('keydown', (e) => {
    const t = e.target,
      typing = t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || t.tagName === 'INPUT';
    if (e.key === 'Escape') {
      if ($('#lb').classList.contains('show')) closeLB();
      else if ($('#pick').classList.contains('show')) $('#pick').classList.remove('show');
      else if (typing) t.blur();
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const lb = $('#lb').classList.contains('show');
    const k = e.key;
    if (k === ' ' || k === 'Spacebar') {
      e.preventDefault();
      if (e.repeat) return;
      lb ? closeLB() : toggle();
      if (t.blur) t.blur();
    } else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k)) {
      e.preventDefault();
      lb && closeLB();
      go(1);
    } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) {
      e.preventDefault();
      lb && closeLB();
      go(-1);
    } else if (k === 'f' || k === 'F') full();
    else if (k === 'm' || k === 'M') $('#mute').click();
    else if (k === 'e' || k === 'E') {
      e.preventDefault();
      setEdit(!editing);
    }
  });
  let sx = null,
    sy;
  const stg = $('#stage');
  stg.addEventListener(
    'touchstart',
    (e) => {
      sx = e.touches.length === 1 && !e.target.closest('.ba') && !editing ? e.touches[0].clientX : null;
      sy = e.touches[0].clientY;
    },
    { passive: true },
  );
  stg.addEventListener(
    'touchend',
    (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx,
        dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
      sx = null;
    },
    { passive: true },
  );
  function size() {
    document.body.classList.toggle('small', innerWidth <= 760 || innerHeight <= 480);
    if (editing) document.documentElement.style.setProperty('--panel', innerWidth > 760 ? '400px' : '0px');
    node && node._fit && node._fit();
  }
  new ResizeObserver(() => node && node._fit && node._fit()).observe(stg);
  addEventListener('resize', size);
  size();
  let wl;
  const lock = async () => {
    try {
      wl = await navigator.wakeLock.request('screen');
    } catch (e) {}
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && started) lock();
  });
  addEventListener(
    'pointerdown',
    () => {
      if (!wl) lock();
    },
    { once: true },
  );
  vol();
  show(cur);
  dbAll().then(() => {
    if (!AU.src) load(0);
  });
  window.__t = { S: () => S, show, DEF, AU, solve, tracks: () => tracks };
}
corage();
