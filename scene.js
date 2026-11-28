/* Quest Log hero scene: a tiny chibi tank jogging away from the camera through level-based zones.
   Usage: const scene = QuestScene(canvas); scene.setZone('forest'); scene.ZONES; scene.zoneForLevel(lv) */
(function () {
  const H = 90, HZ = 44;
  let W = 128, CX = 64; // width adapts to the box the canvas sits in (see fit)
  const ZONES = [
    { id: 'meadow', name: 'Greenwood meadow', from: 1, sky: ['#7ec8f0', '#9ed6f3', '#c4eaf8'], far: '#a3cf8f', hill: '#7ab566', g: '#62b04f', gd: '#4e9a3e', p: '#d2ad72', pd: '#a8854f', edge: '#9b7b4c', props: ['tree', 'tree', 'flower', 'rock', 'flower'], sun: '#fff3b0', clouds: 1, mt: 'hill' },
    { id: 'forest', name: 'Whispering forest', from: 5, sky: ['#5d9cbd', '#7fb3c9', '#a3cad5'], far: '#4f7f69', hill: '#36624d', g: '#3f803b', gd: '#2f6a2c', p: '#8d6b45', pd: '#6a4f32', edge: '#5e4630', props: ['pine', 'pine', 'pine', 'shroom', 'pine'], clouds: 1, mt: 'hill' },
    { id: 'desert', name: 'Amber dunes', from: 10, sky: ['#f0a96e', '#f5c88c', '#fae2ad'], far: '#cf8a55', hill: '#e2ad6c', g: '#e9c582', gd: '#cfa766', p: '#caa063', pd: '#a47a45', edge: '#a87a45', props: ['cactus', 'rock', 'cactus', 'rock'], sun: '#fff7d6', mt: 'mesa' },
    { id: 'snow', name: 'Frostpeak pass', from: 15, sky: ['#8fa9cc', '#b4c8e0', '#d9e5f1'], far: '#8e9fba', hill: '#d3deea', g: '#eef3f9', gd: '#cfdae8', p: '#b6c2d4', pd: '#8f9db3', edge: '#8996ab', props: ['spine', 'spine', 'rock', 'spine'], flakes: 1, clouds: 1, mt: 'peak' },
    { id: 'castle', name: 'The citadel road', from: 20, sky: ['#2e2350', '#5a3769', '#b55a74'], far: '#221838', hill: '#33284f', g: '#4b4a60', gd: '#3b3a50', p: '#8b84a0', pd: '#6a6482', edge: '#5e5874', props: ['torch', 'pillar', 'torch', 'banner'], stars: 1, moon: '#f3e9ff', castle: 1, mt: 'hill' }
  ];
  const SP = {
    tree: ['..ggg..', '.gGggg.', 'gGggggg', 'ggggGgg', '.ggggg.', '...t...', '...t...', '...t...'],
    pine: ['..p..', '.ppp.', '..p..', '.ppp.', 'ppppp', '.ppp.', 'ppppp', '..t..', '..t..'],
    spine: ['..w..', '.wpw.', '..p..', '.wpw.', 'wpppw', '.ppp.', 'pwppp', '..t..', '..t..'],
    cactus: ['..c..', 'c.c..', 'c.c.c', 'ccc.c', '..ccc', '..c..', '..c..'],
    rock: ['.rr.', 'rRrr', 'rrrr'], flower: ['.f.', 'fyf', '.s.'], shroom: ['mmm', 'mWm', '.s.'],
    torch: ['.F.', 'FOF', '.F.', '.t.', '.t.', '.t.', '.t.', '.t.'],
    pillar: ['pppp', '.pp.', '.pp.', '.pp.', '.pp.', '.pp.', '.pp.', '.pp.', '.pp.', 'pppp'],
    banner: ['t....', 'tbbb.', 'tbbb.', 'tbbb.', 'tb.b.', 't....', 't....', 't....', 't....', 't....']
  };
  const SH = { tree: 2.6, pine: 2.8, spine: 2.8, cactus: 2.2, rock: 1.4, flower: 0.9, shroom: 1, torch: 2.4, pillar: 3, banner: 3 };
  const PC = { g: '#3f8f3a', G: '#62b34f', t: '#6b4a2b', p: '#2c5e3a', w: '#ffffff', c: '#4f8f45', r: '#8b8a94', R: '#a6a5ae', f: '#ff7aa8', y: '#ffe066', s: '#3f8f3a', m: '#e05a4f', W: '#ffffff', F: '#ffb347', O: '#ff5d3a', b: '#c0405a' };
  const PC_FLICK = Object.assign({}, PC, { F: '#ff5d3a', O: '#ffb347' });
  const HEAD = ['.....HHHH.....', '...HHhhHhhHH..', '..HhhhhHhhhH..', '.HhhhhhHhhhhH.', '.HhhhhhHhhhhH.', '.HhhhhhhhhhhH.', '..HhhhhhhhhH..', '...HHHHHHHH...', '......ss......', '....aaaaaa....', '...aAaaaaAa...', '....aaaaaa....', '....bbbbbb....'];
  const LEG = { A: ['....ll..ll....', '....kk..ll....', '........kk....'], B: ['....ll..ll....', '....ll..kk....', '....kk........'], N: ['....ll..ll....', '....kk..kk....', '..............'] };
  const HC = { h: '#f4a9c8', H: '#d987ab', r: '#ff5d73', s: '#f2c7a5', a: '#3a3f5c', A: '#7a83a6', b: '#8a5a2b', l: '#2c2f45', k: '#1d1530' };
  // ---- appearance: race (hair, ears, tail, height) and job (outfit, weapon) ----
  const RACES = {
    lala: { name: 'Lalafell', hair: ['#f4a9c8', '#d987ab'], style: 'twintails', tall: 0 },
    miqo: { name: "Miqo'te", hair: ['#f3f3f8', '#c3c6d6'], style: 'cat', tall: 1 },
    high: { name: 'Highlander', hair: ['#d0482f', '#8c2717'], style: 'ponytail', tall: 2 }
  };
  const ROBE_LEGS = { A: '....kk........', B: '........kk....', N: '....kk..kk....' };
  const JOBS = {
    drk: { name: 'Dark Knight', main: 'a', pal: { a: '#3a3f5c', A: '#7a83a6', b: '#8a5a2b', l: '#2c2f45', k: '#1d1530' },
      torso: ['....aaaaaa....', '...aAaaaaAa...', '....aaaaaa....', '....bbbbbb....'],
      legs: (leg, tall) => { const L = LEG[leg]; return [L[0]].concat(Array(tall).fill('....ll..ll....'), L.slice(1)); } },
    whm: { name: 'White Mage', main: 'c', hood: 1, staff: { wood: '#c9a46a', kind: 'leaf' }, pal: { c: '#f4f1ea', C: '#d6cfbf', t: '#5fae6a', k: '#7a5a3a' },
      torso: ['....cccccc....', '...cCccccCc...', '....cccccc....', '....cttttc....'],
      legs: (leg, tall) => ['...cccccccc...'].concat(Array(tall).fill('...cccccccc...'), ['..cccccccccc..', '..tttttttttt..', ROBE_LEGS[leg]]) },
    blm: { name: 'Black Mage', main: 'c', hat: 1, staff: { wood: '#3a2a1e', kind: 'fire' }, pal: { c: '#2c2f6b', C: '#474c94', t: '#d9b86a', k: '#1d1530' },
      torso: ['....cccccc....', '...cCccccCc...', '....cccccc....', '....cttttc....'],
      legs: (leg, tall) => ['...cccccccc...'].concat(Array(tall).fill('...cccccccc...'), ['..cccccccccc..', '..tttttttttt..', ROBE_LEGS[leg]]) }
  };
  const HEAD_PLAIN = ['.....HHHH.....', '...HHhhhhHH...', '..HhhhhhhhhH..', '.HhhhhhhhhhhH.', '.HhhhhhhhhhhH.', '.HhhhhhhhhhhH.', '..HhhhhhhhhH..', '...HHHHHHHH...'];
  const HAT = ['.........zz...', '.......zzz....', '......zZzz....', '.....zZzzz....', '....zZzzzz....', '....zzzzzzz...', '...yyyyyyyy...', '.zzzzzzzzzzzz.', 'zzzzzzzzzzzzzz'];
  const HAT_PAL = { z: '#2d2550', Z: '#40366f', y: '#d9b86a' };
  function backRows(R, J, leg) {
    const rows = (R.style === 'twintails' ? HEAD.slice(0, 8) : HEAD_PLAIN.slice());
    rows.push(R.style === 'cat' ? '.....HhhH.....' : J.hood ? '.....cCCc.....' : '......ss......');
    rows.push(J.torso[0], J.torso[1], J.torso[2]);
    for (let i = 0; i < R.tall; i++) rows.push(J.torso[2]);
    rows.push(J.torso[3]);
    const upper = rows.length;
    return { rows: rows.concat(J.legs(leg, R.tall)), upper };
  }
  // Front-facing chibi for the cheer pop-up, matching the chosen race and job.
  function cheerSVG(look) {
    const R = RACES[look && look.race] || RACES.lala, J = JOBS[look && look.job] || JOBS.drk;
    const pal = Object.assign({ H: R.hair[1], h: R.hair[0], s: '#f2c7a5', e: '#1d1530', p: '#f3a0a0', m: '#b0505a', r: '#ff5d73' }, J.pal, HAT_PAL);
    const head = ['....HHHHHH....', '..HHhhhhhhHH..', '.HhhhhhhhhhhH.', '.HhhhhhhhhhhH.', '.HhhsssssshhH.', '.HhsesssseshH.', '.HhspssssmpshH', '..HhsssssshH..'];
    const body = J.main === 'a' ? ['...aaaaaaaa...', '..aaAaaaaAaa..', '..aaaaaaaaaa..', '...bbbbbbbb...', '...ll....ll...', '...kk....kk...']
      : ['...cccccccc...', '..ccCccccCcc..', '..cccccccccc..', '...cttttttc...', '..cccccccccc..', '..tttttttttt..', '...kk....kk...'];
    let o = ''; const px = (x, y, c) => { if (c) o += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + c + '"/>'; };
    if (R.style === 'twintails') { for (let i = 0; i < 6; i++) { px(-1, 3 + i, i > 4 ? pal.H : pal.h); px(0, 3 + i, pal.H); px(14, 3 + i, i > 4 ? pal.H : pal.h); px(13, 3 + i, pal.H); } }
    if (R.style === 'ponytail') { for (let i = 0; i < 6 + R.tall; i++) { px(1, 4 + i, pal.H); px(12, 4 + i, pal.H); } }
    head.concat(body).forEach((r, y) => { for (let x = 0; x < 14; x++) { const c = r[x]; if (c && c !== '.') px(x, y, pal[c]); } });
    if (R.style === 'twintails') { px(0, 2, pal.r); px(1, 2, pal.r); px(12, 2, pal.r); px(13, 2, pal.r); }
    if (J.hat) HAT.forEach((r, i) => { for (let x = 0; x < 14; x++) { const c = r[x]; if (c !== '.') px(x, i - 5, HAT_PAL[c]); } });
    if (R.style === 'cat') { [[3, -2, 'H'], [3, -1, 'H'], [4, -1, 'p'], [3, 0, 'H'], [4, 0, 'h'], [10, -2, 'H'], [10, -1, 'H'], [9, -1, 'p'], [10, 0, 'H'], [9, 0, 'h']].forEach(([x, y, c]) => px(x, y, pal[c])); }
    const sl = pal[J.main], sk = pal.s;
    px(1, 9, sl); px(1, 10, sl); px(1, 11, sk);
    px(12, 9, sl); px(13, 8, sl); px(14, 7, sk); px(15, 7, sk); px(14, 6, sk); px(14, 5, sk);
    return { viewBox: '-2 -7 18 22', svg: o };
  }

  // ---- minions: tiny companions that tag along beside the hero ----
  const MINIONS = {
    slime: { name: 'Blue slime', rows: ['..bb..', '.bbbb.', 'bbBbbb', 'bbbbbb', '.bbbb.'], pal: { b: '#4fa3ff', B: '#cfe8ff' } },
    chick: { name: 'Tiny chick', rows: ['..yy..', '.yyyy.', 'yyyyyy', '.yyyy.', '..oo..'], pal: { y: '#ffd95e', o: '#ff9a3c' } },
    cactus: { name: 'Walking cactus', rows: ['..g..', 'g.g.g', 'ggggg', '..g..', '.k.k.'], pal: { g: '#4f8f45', k: '#6b4a2b' } },
    shroom: { name: 'Mushroom buddy', rows: ['.mmmm.', 'mmWmmm', 'mmmmmm', '..ss..', '..ss..'], pal: { m: '#e05a4f', W: '#ffffff', s: '#f2e6c8' } },
    wisp: { name: 'Friendly wisp', float: 1, rows: ['.www.', 'wwwww', 'wWwWw', 'wwwww', 'w.w.w'], pal: { w: '#e9ecff', W: '#9aa6ff' } },
    cat: { name: 'Black cat', rows: ['e....e', 'ee..ee', 'eeeeee', 'eeeeee', '.eeee.'], pal: { e: '#2a2238' }, tail: '#2a2238' },
    dragon: { name: 'Baby dragon', rows: ['..rr..', '.rrrr.', 'wrrrrw', '.rrrr.', '..rr..'], pal: { r: '#e0503a', w: '#ff9a7a' }, flap: 1 },
    golem: { name: 'Pebble golem', rows: ['.gggg.', 'gGggGg', 'gggggg', '.g..g.', '.g..g.'], pal: { g: '#8b8a94', G: '#b9b8c2' } }
  };
  function minionSVG(id, locked) {
    const m = MINIONS[id]; if (!m) return { viewBox: '0 0 6 6', svg: '' };
    let o = ''; m.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = m.pal[r[x]]; if (c) o += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + (locked ? '#6d6880' : c) + '"/>'; } });
    return { viewBox: '-0.5 -0.5 ' + (m.rows[0].length + 1) + ' ' + (m.rows.length + 1), svg: o };
  }

  const zoneForLevel = lv => { let z = ZONES[0]; for (const k of ZONES) if (lv >= k.from) z = k; return z; };

  // The sword never changes shape, so work out its pixels once.
  const SWORD = (() => {
    const out = new Map(), put = (a, b, c) => out.set(Math.round(a) + ',' + Math.round(b), c);
    const ax = 11.6, ay = 8, L = 31, HW = 4, ux = .77, uy = -.64, vx = .64, vy = .77;
    for (let s = -6; s <= -0.5; s += .5) put(ax + ux * s, ay + uy * s, s < -5.5 ? '#3b3f4f' : (Math.round(s * 2) % 2 ? '#5a3a20' : '#704a2a'));
    for (let w = -5.5; w <= 5.5; w += .5) { put(ax + vx * w, ay + vy * w, '#3b3f4f'); put(ax + ux * .5 + vx * w, ay + uy * .5 + vy * w, '#2c2f3d'); }
    for (let s = 1; s <= L; s += .5) {
      const hw = Math.min(HW, (L - s) * .45);
      for (let w = -hw; w <= hw + 1e-9; w += .5) {
        const c = w > hw - 1 ? '#f4f7fb' : w < -hw + 1 ? '#6f7890' : (Math.abs(w) < .4 && s < L - 6) ? '#a9b2c4' : s > L - 5 ? '#d7dde8' : '#c3cbd9';
        put(ax + ux * s + vx * w, ay + uy * s + vy * w, c);
      }
    }
    put(10, 10, HC.a); put(11, 9, HC.a); put(ax - ux * 2, ay - uy * 2, HC.s);
    return [...out].map(([k, c]) => { const [a, b] = k.split(',').map(Number); return [a, b, c]; });
  })();

  const MOUNTS = [
    { id: 'foot', name: 'On foot', sp: 1.8, fps: 10, bob: [0, -3, 0, -3], dust: 1 },
    { id: 'bird', name: 'Fluffy runner bird', sp: 3.2, fps: 12, bob: [0, -2, 0, -2], dust: 1, w: 16, h: 13 },
    { id: 'capy', name: 'Capybara', sp: 1.1, fps: 4, bob: [0, -1, 0, -1], w: 18, h: 9 },
    { id: 'boar', name: 'War boar', sp: 3.6, fps: 12, bob: [0, -3, -1, -3], dust: 2, w: 16, h: 10 },
    { id: 'snail', name: 'Giant snail', sp: .3, fps: 2, bob: [0, 0, 0, 0], w: 14, h: 14, trail: 1 },
    { id: 'shiba', name: 'Shiba inu', sp: 2.4, fps: 10, bob: [0, -2, 0, -2], dust: 1, w: 16, h: 11 }
  ];
  const BIRD = ['....bbbbbbbb....', '..bbbbbbbbbbbb..', '.bbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbb.', '.bbbbbbbBbbbbbb.', '..bbbbbBBBbbbb..', '...bbbBBBBBbb...', '.....bbbbbb.....'];
  const BIRD_LEG = { A: ['......o..o......', '......o.........', '.....oo.........'], B: ['......o..o......', '.........o......', '.........oo.....'], N: ['......o..o......', '......o..o......', '.....oo..oo.....'] };
  const BIRD_PAL = { b: '#ffd95e', B: '#fff0b8', W: '#eab53a', o: '#ff9a3c' };
  const CAPY = ['...e..........e...', '..cccccccccccccc..', '.cccccccccccccccc.', 'cccccccccccccccccc', 'cccccccccccccccccc', 'ccccccccCCcccccccc', '.cccccccccccccccc.', '..cccccccccccccc..'];
  const CAPY_LEG = { A: ['...ll........ll...'], B: ['.....ll....ll.....'], N: ['....ll......ll....'] };
  const CAPY_PAL = { c: '#a0703f', C: '#7d552e', e: '#7d552e', l: '#6b4a2b' };
  const BOAR = ['.bbbbbbbbbbbbbb.', 'bbbbbbBBBBbbbbbb', 'bbbbbbbBBbbbbbbb', 'bbbbbbbBBbbbbbbb', 'bbbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbb.', '..bbbbbbtbbbbb..'];
  const BOAR_EAR = { A: '..e..........e..', B: '.e............e.', N: '..e..........e..' };
  const BOAR_LEG = { A: ['..ll........ll..', '..kk........kk..'], B: ['....ll....ll....', '....kk....kk....'], N: ['...ll......ll...', '...kk......kk...'] };
  const BOAR_PAL = { b: '#6b4430', B: '#3a2418', t: '#e79a8f', e: '#4a2c1c', l: '#4a2c1c', k: '#1d1530' };
  const SHIBA = ['..e..........e..', '.eEe........eEe.', '.oooooooooooooo.', 'oooooooooooooooo', 'oooooooooooooooo', 'oooooooooooooooo', 'oooooocccooooooo', '.oooocccccooooo.', '..oooccocccooo..'];
  const SHIBA_TAIL = ['.........TTT....', '........TocT....', '........ToTT....', '.........T......'];
  const SHIBA_LEG = { A: ['..ll........ll..', '..ww........ww..'], B: ['....ll....ll....', '....ww....ww....'], N: ['...ll......ll...', '...ww......ww...'] };
  const SHIBA_PAL = { o: '#e0913f', c: '#f6e3c3', e: '#c9772c', E: '#f6e3c3', T: '#c9772c', l: '#e0913f', w: '#f6e3c3' };
  const WING = { up: ['W....', 'WWW..', '.WWWw'], down: ['.WWWw', 'WWW..', 'W....'] };
  function drawMount(M, leg, fi, map, Q) {
    if (M.id === 'bird') {
      map(BIRD, BIRD_PAL); map(BIRD_LEG[leg], BIRD_PAL, 10);
      const wy = fi % 2 ? 2 : 3;
      Q(0, wy, BIRD_PAL.W); Q(0, wy + 1, BIRD_PAL.W); Q(1, wy + 1, BIRD_PAL.W); Q(1, wy + 2, BIRD_PAL.W);
      Q(15, wy, BIRD_PAL.W); Q(15, wy + 1, BIRD_PAL.W); Q(14, wy + 1, BIRD_PAL.W); Q(14, wy + 2, BIRD_PAL.W);
    } else if (M.id === 'capy') {
      map(CAPY, CAPY_PAL); map(CAPY_LEG[leg], CAPY_PAL, 8);
    } else if (M.id === 'boar') {
      map([BOAR_EAR[leg]], BOAR_PAL); map(BOAR, BOAR_PAL, 1); map(BOAR_LEG[leg], BOAR_PAL, 8);
    } else if (M.id === 'snail') {
      for (let r = 0; r < 11; r++) for (let c = 0; c < 14; c++) {
        const dx = c - 6.5, dy = r - 5.5, rad = Math.sqrt(dx * dx + dy * dy); if (rad > 6.6) continue;
        const th = Math.atan2(dy, dx) + Math.PI, d = rad - th / (2 * Math.PI) * 2.3;
        const col = ((d % 2.3) + 2.3) % 2.3 < .8 ? '#8e5a2e' : (dx < -2 && dy < -2 ? '#f0b878' : '#d0904f');
        Q(c, r, col);
      }
      map(['..ffffffffff..', '.ffffffffffff.', '..FFFFFFFFFF..'], { f: '#a9b98a', F: '#8d9e70' }, 11);
    } else if (M.id === 'shiba') {
      map(SHIBA, SHIBA_PAL); map(SHIBA_LEG[leg], SHIBA_PAL, 9); map(SHIBA_TAIL, SHIBA_PAL, 1);
    }
  }

  window.QuestScene = function (canvas) {
    const x = canvas.getContext('2d');
    x.imageSmoothingEnabled = false;
    // Keep 90 pixels of height and give the scene as much width as the box has room for, so nothing is cropped or stretched.
    function fit() {
      const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
      const nw = Math.max(110, Math.min(360, Math.round(H * r.width / r.height)));
      if (nw !== W || canvas.width !== nw || canvas.height !== H) { W = nw; CX = W >> 1; canvas.width = W; canvas.height = H; x.imageSmoothingEnabled = false; }
    }
    fit();
    try { new ResizeObserver(fit).observe(canvas); } catch (e) { addEventListener('resize', fit); }
    const rnd = (a, b) => a + Math.random() * (b - a);
    let Zn = ZONES[0], mount = MOUNTS[0], minion = '', look = { race: 'lala', job: 'drk' }, embers = [], flying = false, running = true, props = [], dets = [], flakes = [], dust = [], lastLeg = '', last = performance.now(), t0 = last, raf = 0;
    const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const spawn = far => ({ X: (Math.random() < .5 ? -1 : 1) * rnd(36, 90 + Math.max(0, W - 128)), z: far ? rnd(10, 14) : rnd(1, 14), k: Zn.props[Math.floor(Math.random() * Zn.props.length)] });
    const spawnD = far => { const on = Math.random() < .45; return { X: on ? rnd(-26, 26) : (Math.random() < .5 ? -1 : 1) * rnd(34, 70), z: far ? rnd(8, 12) : rnd(.6, 12), path: on }; };
    function setZone(id) {
      Zn = ZONES.find(z => z.id === id) || ZONES[0];
      props = Array.from({ length: 26 }, () => spawn(false));
      dets = Array.from({ length: 70 }, () => spawnD(false));
      flakes = Array.from({ length: 40 }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(6, 14) }));
    }
    function farY(xp, mt, seed) {
      if (mt === 'mesa') { const s = Math.sin(xp * .07 + seed); return s > .3 ? 12 : s > -.2 ? 5 : 3; }
      if (mt === 'peak') { const p = (xp * .11 + seed) % 2; return 18 - Math.abs(p - 1) * 14; }
      return 5 + 4 * Math.sin(xp * .08 + seed) + 2 * Math.sin(xp * .21);
    }
    function sprite(map, cx, by, ps, pal) {
      const h = map.length, w = map[0].length;
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
        const ch = map[r][c]; if (ch === '.' || !pal[ch]) continue;
        const x0 = Math.round(cx + (c - w / 2) * ps), y0 = Math.round(by - (h - r) * ps), x1 = Math.round(cx + (c + 1 - w / 2) * ps), y1 = Math.round(by - (h - r - 1) * ps);
        x.fillStyle = pal[ch]; x.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      }
    }
    function draw(now) {
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
      const t = Math.max(0, (now - t0) / 1000), still = reduce(), sp = still ? 0 : mount.sp * (flying ? 1.3 : 1);
      x.fillStyle = Zn.sky[0]; x.fillRect(0, 0, W, 12); x.fillStyle = Zn.sky[1]; x.fillRect(0, 12, W, 14); x.fillStyle = Zn.sky[2]; x.fillRect(0, 26, W, HZ - 26);
      if (Zn.stars) { x.fillStyle = '#ffffff'; for (let i = 0; i < 22; i++) if ((i + Math.floor(t * 2)) % 7) x.fillRect((i * 53) % W, (i * 29) % 22, 1, 1); }
      if (Zn.sun) { x.fillStyle = Zn.sun; x.fillRect(20, 6, 6, 6); x.fillRect(19, 7, 8, 4); x.fillRect(21, 5, 4, 8); }
      if (Zn.moon) { x.fillStyle = Zn.moon; x.fillRect(22, 5, 5, 5); x.fillRect(21, 6, 7, 3); x.fillStyle = Zn.sky[0]; x.fillRect(24, 5, 3, 3); }
      if (Zn.clouds) { x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { const c = ((i * 47 + t * 2.2) % (W + 30)) - 15; x.fillRect(c, 6 + i * 5, 12, 2); x.fillRect(c + 3, 5 + i * 5, 6, 1); } }
      const seed = ZONES.indexOf(Zn) * 1.7;
      for (let xp = 0; xp < W; xp++) {
        const fy = farY(xp, Zn.mt, seed); x.fillStyle = Zn.far; x.fillRect(xp, HZ - fy, 1, fy);
        if (Zn.mt === 'peak' && fy > 11) { x.fillStyle = '#ffffff'; x.fillRect(xp, HZ - fy, 1, Math.min(3, fy - 10)); }
      }
      if (Zn.castle) {
        x.fillStyle = Zn.far; [[-12, 4, 18], [-8, 16, 13], [9, 4, 18], [-3, 6, 20]].forEach(([a, w, h]) => x.fillRect(CX + a, HZ - h, w, h));
        for (let i = 0; i < 4; i++) x.fillRect(CX - 8 + i * 4, HZ - 15, 2, 2);
        x.fillStyle = '#ffd27a'; [[-11, HZ - 14], [10, HZ - 14], [-1, HZ - 16], [-5, HZ - 9], [5, HZ - 9]].forEach(([a, b]) => x.fillRect(CX + a, b, 1, 1));
      }
      for (let xp = 0; xp < W; xp++) { const hy = 3 + 2 * Math.sin(xp * .13 + seed * 2); x.fillStyle = Zn.hill; x.fillRect(xp, HZ - hy, 1, hy); }
      x.fillStyle = Zn.g; x.fillRect(0, HZ, W, H - HZ);
      for (let y = HZ; y < H; y++) {
        const d = (y - HZ + 1) / (H - HZ), hw = 1 + 30 * d;
        x.fillStyle = Zn.p; x.fillRect(Math.round(CX - hw), y, Math.round(hw * 2), 1);
        x.fillStyle = Zn.edge; x.fillRect(Math.round(CX - hw) - 1, y, 1, 1); x.fillRect(Math.round(CX + hw), y, 1, 1);
      }
      for (const p of dets) {
        p.z -= sp * dt; if (p.z < .5) Object.assign(p, spawnD(true));
        const d = 1 / p.z, y = Math.round(HZ + (H - HZ) * d), sx = Math.round(CX + p.X * d); if (y <= HZ + 1) continue;
        const s = Math.max(1, Math.round(d * 1.6)); x.fillStyle = p.path ? Zn.pd : Zn.gd;
        if (p.path) x.fillRect(sx, y - s, s + 1, s); else { x.fillRect(sx, y - s * 2, 1, s * 2); x.fillRect(sx + s, y - s * 2 + 1, 1, s * 2 - 1); x.fillRect(sx - s, y - s, 1, s); }
      }
      for (const p of props) { p.z -= sp * dt; if (p.z < .45) Object.assign(p, spawn(true)); }
      const flick = Math.floor(t * 6) % 2;
      props.slice().sort((a, b) => b.z - a.z).forEach(p => {
        const d = 1 / p.z, y = HZ + (H - HZ) * d, sx = CX + p.X * d; if (y <= HZ + 1) return;
        sprite(SP[p.k], sx, y, d * SH[p.k], p.k === 'torch' && flick ? PC_FLICK : PC);
      });
      if (Zn.flakes) { x.fillStyle = '#ffffff'; for (const f of flakes) { f.y += f.v * dt * (still ? 0 : 1); f.x += Math.sin(t + f.v) * dt * 3; if (f.y > H) { f.y = 0; f.x = rnd(0, W); } x.fillRect(Math.round(f.x), Math.round(f.y), 1, 1); } }
      // hero (on foot or mounted, grounded or flying), built from race + job
      const M = mount, ps = 2, fly = flying, fi = still ? 1 : Math.abs(Math.floor(t * M.fps)) % 4;
      const leg = fly ? 'N' : ['A', 'N', 'B', 'N'][fi];
      const bob = (still || fly) ? 0 : M.bob[fi], up = bob < 0;
      const lift = fly ? Math.round(10 + (still ? 0 : Math.sin(t * 2.2) * 1.5)) : 0;
      const R = RACES[look.race] || RACES.lala, J = JOBS[look.job] || JOBS.drk;
      const pal = Object.assign({ h: R.hair[0], H: R.hair[1], s: HC.s, r: HC.r }, J.pal);
      const body = backRows(R, J, leg), onFoot = M.id === 'foot';
      if (!fly && leg !== lastLeg && leg !== 'N' && !still && M.dust) {
        const fx = leg === 'A' ? CX + 3 : CX - 5;
        for (let i = 0; i < 3 * M.dust; i++) dust.push({ x: fx + rnd(-3, 3), y: H - 3, vx: rnd(-8, 8), vy: rnd(-9, -3), life: .5 });
      }
      lastLeg = leg;
      dust = dust.filter(p => (p.life -= dt) > 0);
      for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = 'rgba(230,225,240,' + (p.life * 1.6).toFixed(2) + ')'; x.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
      const mw = M.w || 14, mh = M.h || 0, mx = CX - mw, my = H - 3 - mh * ps - lift;
      const shw = fly ? Math.round((mw * 2 - 8) * .6) : mw * 2 - 8;
      x.fillStyle = fly ? 'rgba(20,10,40,.16)' : 'rgba(20,10,40,.25)'; x.fillRect(CX - (shw >> 1), H - 3, shw, 2); x.fillRect(CX - (shw >> 1) + 2, H - 4, Math.max(2, shw - 4), 1);
      if (M.trail && !fly) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(CX - 6, H - 3, 12, 3); }
      const wob = onFoot && !fly ? (leg === 'A' ? -1 : leg === 'B' ? 1 : 0) : 0;
      const hx = CX - 14 + wob, hy = (onFoot ? H - 3 - body.rows.length * ps - lift : my - (body.upper - 2) * ps) + bob;
      const P = (a, b, c) => { x.fillStyle = c; x.fillRect(hx + Math.round(a) * ps, hy + Math.round(b) * ps, ps, ps); };
      const Q = (a, b, c) => { x.fillStyle = c; x.fillRect(mx + Math.round(a) * ps, my + Math.round(b) * ps + (onFoot ? 0 : Math.round(bob / 2)), ps, ps); };
      const map = (rows, mp, oy) => { for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) { const ch = rows[r][c]; if (mp[ch]) Q(c, r + (oy || 0), mp[ch]); } };
      const wings = (D, lc, rc, row) => {
        const w = WING[(still ? 0 : Math.floor(t * 6) % 2) ? 'up' : 'down'], wp = { W: '#ffffff', w: '#d6e0ef' };
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const ch = w[r][c]; if (!wp[ch]) continue; D(lc - 4 + c, row + r, wp[ch]); D(rc + 4 - c, row + r, wp[ch]); }
      };
      if (M.id === 'snail') { const wig = fi % 2 ? .5 : -.5; for (let i = 1; i <= 4; i++) { Q(3 + (i === 4 ? wig : 0), -i, '#a9b98a'); Q(10 - (i === 4 ? wig : 0), -i, '#a9b98a'); } Q(3 + wig, -5, '#1d1530'); Q(10 - wig, -5, '#1d1530'); }
      if (minion) {
        const MN = MINIONS[minion], mrw = MN.rows[0].length, mrh = MN.rows.length, mp = 2;
        const hop = still ? 0 : (MN.float || fly) ? Math.round(Math.sin(t * 3 + 1) * 2) : -Math.round(Math.abs(Math.sin(t * Math.PI * M.fps / 4)) * 3);
        const air = fly ? lift + 6 : MN.float ? 6 : 0;
        const bx = (onFoot ? hx : mx) - mrw * mp - 6, by = H - 3 - mrh * mp - air + hop;
        x.fillStyle = 'rgba(20,10,40,.2)'; x.fillRect(bx + 1, H - 3, mrw * mp - 2, 2);
        const fl = Math.floor(t * 6) % 2;
        for (let r = 0; r < mrh; r++) for (let c = 0; c < mrw; c++) {
          let ch = MN.rows[r][c]; if (MN.flap && ch === 'w' && fl) continue;
          const col = MN.pal[ch]; if (col) { x.fillStyle = col; x.fillRect(bx + c * mp, by + r * mp, mp, mp); }
        }
        if (MN.flap && fl) { x.fillStyle = MN.pal.w; x.fillRect(bx - mp, by + mp, mp, mp); x.fillRect(bx + mrw * mp, by + mp, mp, mp); }
        if (MN.tail) { x.fillStyle = MN.tail; const tw = fl ? 1 : 0; x.fillRect(bx + (mrw - 1) * mp + tw * mp, by + (mrh - 2) * mp, mp, mp); x.fillRect(bx + mrw * mp + tw * mp, by + (mrh - 3) * mp, mp, mp); }
        if (fly && !MN.float) { x.fillStyle = '#ffffff'; x.fillRect(bx - mp, by + (fl ? 0 : mp), mp, mp); x.fillRect(bx + mrw * mp, by + (fl ? 0 : mp), mp, mp); }
      }
      if (fly && onFoot) wings(P, -2, 15, 8);
      const tailY = up ? 1 : 0, sway = fly ? (Math.floor(t * 3) % 2 ? -1 : 0) : (leg === 'A' ? -1 : leg === 'B' ? 1 : 0);
      if (R.style === 'twintails') {
        [[-1, -1], [14, 1]].forEach(([col, dir]) => {
          for (let i = 0; i < 7; i++) {
            const cx = col + (i > 2 ? sway : 0) + (i > 5 ? dir : 0), cy = 3 + i + tailY;
            P(cx, cy, i > 5 ? pal.H : pal.h); P(cx - dir, cy, i < 6 ? pal.H : pal.h);
          }
          if (!J.hat) { P(col === -1 ? 0 : 13, 2, pal.r); P(col === -1 ? 1 : 12, 2, pal.r); P(col === -1 ? 0 : 13, 3, pal.r); }
        });
      }
      const rows = onFoot ? body.rows : body.rows.slice(0, body.upper);
      for (let ry = 0; ry < rows.length; ry++) for (let rx = 0; rx < rows[ry].length; rx++) { const ch = rows[ry][rx]; if (pal[ch]) P(rx, ry, pal[ch]); }
      if (R.style === 'ponytail') {
        const n = 6 + R.tall;
        for (let i = 0; i < n; i++) { const w = i < 3 ? 3 : i < n - 2 ? 2 : 1, x0 = (w === 3 ? 5 : 6) + (i > 2 ? sway : 0), py = 6 + i + tailY; for (let k = 0; k < w; k++) P(x0 + k, py, k === w - 1 && w > 1 ? pal.H : pal.h); }
        if (!J.hat) { P(6, 5, '#3a2a20'); P(7, 5, '#3a2a20'); }
      }
      if (R.style === 'cat') {
        const base = body.upper;
        [[8, 0], [9, 1], [10, 1], [11, 0], [12, -1], [12, -2], [11, -3]].forEach(([a, b], i) => P(a + (i > 2 ? sway : 0), base + b + tailY, i === 6 ? pal.H : pal.h));
      }
      if (J.hat) HAT.forEach((r, i) => { for (let c = 0; c < 14; c++) { const ch = r[c]; if (ch !== '.') P(c, i - 5, HAT_PAL[ch]); } });
      if (R.style === 'cat') [[3, 0], [4, 0], [3, -1], [4, -1], [3, -2], [9, 0], [10, 0], [9, -1], [10, -1], [10, -2]].forEach(([a, b], i) => P(a, b, i === 2 || i === 4 || i === 6 || i === 9 ? pal.H : pal.h));
      const sleeve = pal[J.main], armL = leg === 'A' ? 1 : 2;
      for (let i = 0; i < armL; i++) P(3, 11 + i, i === armL - 1 ? pal.s : sleeve);
      if (!onFoot) {
        drawMount(M, leg, fi, map, Q);
        const lc = pal.l || pal.c;
        Q(0, 2, lc); Q(0, 3, pal.k); Q(-1, 3, pal.k); Q(mw - 1, 2, lc); Q(mw - 1, 3, pal.k); Q(mw, 3, pal.k);
        if (fly) wings(Q, -2, mw + 1, 1);
      }
      const lag = up ? 1 : 0;
      if (J.staff) {
        P(10, 10, sleeve); P(11, 10, sleeve); P(12, 10, pal.s);
        const bottom = onFoot ? body.rows.length - 1 : body.upper + 1;
        for (let r = -6; r <= bottom; r++) P(13, r + lag, J.staff.wood);
        if (J.staff.kind === 'leaf') {
          [[13, -8, '#ffffff'], [12, -8, '#7fd18b'], [14, -8, '#7fd18b'], [13, -9, '#7fd18b'], [13, -7, '#7fd18b'], [11, -9, '#bfe8c4'], [15, -9, '#bfe8c4'], [13, -10, '#bfe8c4']].forEach(([a, b, c]) => P(a, b + lag, c));
        } else {
          const fl = Math.floor(t * 8) % 2;
          [[12, -9], [13, -9], [14, -9], [12, -8], [14, -8], [12, -7], [13, -7], [14, -7], [13, -10]].forEach(([a, b], i) => P(a, b + lag, (i + fl) % 3 ? '#ff7a2a' : '#ffd166'));
          P(13, -8 + lag, '#fff3c4');
          if (!still && Math.random() < dt * 9) embers.push({ x: hx + 13 * ps + rnd(-2, 3), y: hy + (-10 + lag) * ps, vy: rnd(-14, -7), life: rnd(.4, .9) });
        }
      } else {
        for (const [a, b, c] of SWORD) P(a, b + lag, c);
      }
      if (onAnchor) {
        // steady position: ignores the jog bob, the side wobble and the flying float
        const top = J.hat ? -5 : R.style === 'cat' ? -2 : 0, liftB = fly ? 10 : 0;
        const baseY = onFoot ? H - 3 - body.rows.length * ps - liftB : (H - 3 - mh * ps - liftB) - (body.upper - 2) * ps;
        const ax = (CX - 14 + 7 * ps) / W, ay = (baseY + top * ps - 5) / H;
        if (Math.abs(ax - lastA[0]) > .001 || Math.abs(ay - lastA[1]) > .001) { lastA = [ax, ay]; onAnchor(ax, ay); } }
      embers = embers.filter(p => (p.life -= dt) > 0);
      for (const p of embers) { p.y += p.vy * dt; x.fillStyle = p.life > .5 ? '#ffd166' : '#ff7a2a'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
    }
    function loop(now) {
      if (!running) return;
      try { draw(now); } catch (e) { if (window.console) console.error('QuestScene', e); }
      raf = requestAnimationFrame(loop);
    }
    const setMount = id => { mount = MOUNTS.find(m => m.id === id) || MOUNTS[0]; dust = []; };
    const setFly = on => { flying = !!on; dust = []; };
    let onAnchor = null, lastA = [-1, -1];
    const setAnchor = fn => { onAnchor = fn; lastA = [-1, -1]; };
    const setMinion = id => { minion = MINIONS[id] ? id : ''; };
    const setLook = l => { look = Object.assign({ race: 'lala', job: 'drk' }, l || {}); embers = []; };
    const pause = () => { running = false; cancelAnimationFrame(raf); };
    const resume = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
    setZone('meadow');
    raf = requestAnimationFrame(loop);
    return { setZone, setMount, setFly, setLook, setMinion, setAnchor, pause, resume, ZONES, MOUNTS, zoneForLevel };
  };
  window.QuestScene.ZONES = ZONES;
  window.QuestScene.MOUNTS = MOUNTS;
  window.QuestScene.RACES = RACES;
  window.QuestScene.JOBS = JOBS;
  window.QuestScene.cheerSVG = cheerSVG;
  window.QuestScene.MINIONS = MINIONS;
  window.QuestScene.minionSVG = minionSVG;
  window.QuestScene.zoneForLevel = zoneForLevel;
})();
