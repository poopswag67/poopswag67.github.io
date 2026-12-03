/* Quest Log hero scene: a tiny chibi tank jogging away from the camera through level-based zones.
   Usage: const scene = QuestScene(canvas); scene.setZone('forest'); scene.ZONES; scene.zoneForLevel(lv) */
(function () {
  let H = 90, HZ = 44, CH = 90, K = 1, KM = 1; // H: the ground line the hero stands on; CH: canvas height; HZ: horizon; K: how tall the sky is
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
  const LEG = { A: ['...lll..lll...', '...kkk..lll...', '........kkk...'], B: ['...lll..lll...', '...lll..kkk...', '...kkk........'], N: ['...lll..lll...', '...kkk..kkk...', '..............'],
    Ak: ['...kkk..lll...', '........lll...', '........kkk...'], Bk: ['...lll..kkk...', '...lll........', '...kkk........'],
    S: ['...lll..lll...', '...lll..lll...', '...kkk..kkk...'] };
  const LEGFILL = { Ak: '........lll...', Bk: '...lll........' };
  const HC = { h: '#f4a9c8', H: '#d987ab', r: '#ff5d73', s: '#f2c7a5', a: '#3a3f5c', A: '#7a83a6', b: '#8a5a2b', l: '#2c2f45', k: '#1d1530' };
  // ---- appearance: race (hair, ears, tail, height) and job (outfit, weapon) ----
  const RACES = {
    lala: { name: 'Lalafell', hair: ['#f4a9c8', '#d987ab'], style: 'twintails', tall: 0 },
    miqo: { name: "Miqo'te", hair: ['#f3f3f8', '#c3c6d6'], style: 'cat', tall: 1 },
    high: { name: 'Highlander', hair: ['#d0482f', '#8c2717'], style: 'ponytail', tall: 2 },
    nelf: { name: 'Night Elf', hair: ['#e2ded8', '#a8a29b'], skin: '#cbbbea', skinTip: '#b3a0de', eye: '#2f5f86', style: 'long', ears: 'long', tall: 3 }
  };
  const ROBE_LEGS = { A: '...kkk........', B: '........kkk...', N: '...kkk..kkk...' };
  const robeLegs = (leg, tall) => { const s = leg[0], sh = s === 'A' ? -1 : s === 'B' ? 1 : 0, mv = r => sh < 0 ? r.slice(1) + '.' : sh > 0 ? '.' + r.slice(0, -1) : r;
    return ['...cccccccc...'].concat(Array(tall).fill('...cccccccc...'), [mv('..cccccccccc..'), mv('..tttttttttt..'), ROBE_LEGS[s] || ROBE_LEGS.N]); };
  const JOBS = {
    drk: { name: 'Dark Knight', main: 'a', pal: { a: '#3a3f5c', A: '#7a83a6', b: '#8a5a2b', l: '#2c2f45', k: '#1d1530' },
      torso: ['...aaaaaaaa...', '..aaAaaaaAaa..', '..aaaaaaaaaa..', '...bbbbbbbb...'],
      legs: (leg, tall) => { const L = LEG[leg]; return [L[0]].concat(Array(tall).fill(LEGFILL[leg] || '...lll..lll...'), L.slice(1)); } },
    whm: { name: 'White Mage', main: 'c', hood: 1, staff: { wood: '#c9a46a', kind: 'leaf' }, pal: { c: '#f4f1ea', C: '#d6cfbf', t: '#5fae6a', k: '#7a5a3a' },
      torso: ['...cccccccc...', '..ccCccccCcc..', '..cccccccccc..', '...cttttttc...'],
      legs: (leg, tall) => robeLegs(leg, tall) },
    blm: { name: 'Black Mage', main: 'c', hat: 1, staff: { wood: '#3a2a1e', kind: 'fire' }, pal: { c: '#2c2f6b', C: '#474c94', t: '#d9b86a', k: '#1d1530' },
      torso: ['...cccccccc...', '..ccCccccCcc..', '..cccccccccc..', '...cttttttc...'],
      legs: (leg, tall) => robeLegs(leg, tall) },
    war: { name: 'Warrior', main: 'a', tabard: 1, shield: 1, pal: { a: '#8c96a8', A: '#d3d9e4', R: '#8e2a2a', b: '#5a3a20', l: '#4a4f5e', k: '#2c2f3d' },
      torso: ['...aaaaaaaa...', '..aaARRRRAaa..', '..aaaRRRRaaa..', '...bbbbbbbb...'],
      legs: (leg, tall) => { const L = LEG[leg]; return [L[0]].concat(Array(tall).fill(LEGFILL[leg] || '...lll..lll...'), L.slice(1)); } }
  };
  const HEAD_PLAIN = ['.....HHHH.....', '...HHhhhhHH...', '..HhhhhhhhhH..', '.HhhhhhhhhhhH.', '.HhhhhhhhhhhH.', '.HhhhhhhhhhhH.', '..HhhhhhhhhH..', '...HHHHHHHH...'];
  const HAT = ['.........zz...', '.......zzz....', '......zZzz....', '.....zZzzz....', '....zZzzzz....', '....zzzzzzz...', '...yyyyyyyy...', '.zzzzzzzzzzzz.', 'zzzzzzzzzzzzzz'];
  const HAT_PAL = { z: '#2d2550', Z: '#40366f', y: '#d9b86a' };
  const SHIELD = (() => { const o = []; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.sqrt(x * x + y * y); if (d > 4.4) continue; o.push([x, y, d > 3.4 ? '#c8cfdb' : d < 1.2 ? '#e8b931' : (x + y) % 3 === 0 ? '#8a5a2e' : '#7a4a24']); } return o; })();
  const LONG_EARS = [[0, 5], [-1, 4], [-2, 3]];
  function backRows(R, J, leg) {
    const rows = (R.style === 'twintails' ? HEAD.slice(0, 8) : HEAD_PLAIN.slice());
    rows.push(R.style === 'cat' || R.style === 'long' ? '....HhhhhH....' : J.hood ? '....cCCCCc....' : '.....ssss.....');
    rows.push(J.torso[0], J.torso[1], J.torso[2]);
    for (let i = 0; i < R.tall; i++) rows.push(J.torso[2]);
    rows.push(J.torso[3]);
    const upper = rows.length;
    return { rows: rows.concat(J.legs(leg, R.tall)), upper };
  }
  // Front-facing chibi for the cheer pop-up, matching the chosen race and job.
  function frontPx(look, thumb) {
    const R = RACES[look && look.race] || RACES.lala, J = JOBS[look && look.job] || JOBS.drk;
    const pal = Object.assign({ H: R.hair[1], h: R.hair[0], s: R.skin || '#f2c7a5', e: R.eye || '#1d1530', p: '#f3a0a0', m: '#b0505a', r: '#ff5d73' }, J.pal, HAT_PAL);
    // face: eyes two pixels tall, blush either side, mouth centred; every row mirrors left to right
    const head = ['....HHHHHH....', '..HHhhhhhhHH..', '.HhhhhhhhhhhH.', '.HhhhhhhhhhhH.', '.HhhsssssshhH.', '.HhsesssseshH.', '.HhpessssephH.', '..HhssmmsshH..'];
    // same height as the back view: race height adds torso and leg rows, legs are three rows like the back
    const t = R.tall | 0, rep = (r, n) => Array(n).fill(r);
    const neck = J.hood ? '....cCCCCc....' : '.....ssss.....';
    const body = [neck].concat(J.main === 'a'
      ? (J.tabard ? ['...aaaaaaaa...', '..aaARRRRAaa..', '..aaaRRRRaaa..'].concat(rep('..aaaRRRRaaa..', t)) : ['...aaaaaaaa...', '..aaAaaaaAaa..', '..aaaaaaaaaa..'].concat(rep('..aaaaaaaaaa..', t)))
          .concat(['...bbbbbbbb...', '...lll..lll...'], rep('...lll..lll...', t), ['...kkk..kkk...'])
      : ['...cccccccc...', '..ccCccccCcc..', '..cccccccccc..'].concat(rep('..cccccccccc..', t), ['...cttttttc...', '...cccccccc...'], rep('...cccccccc...', t), ['..cccccccccc..', '..tttttttttt..', '...kkk..kkk...']));
    const out = [], px = (x, y, c) => { if (c) out.push([x, y, c]); };
    if (R.style === 'twintails') { for (let i = 0; i < 6; i++) { px(-1, 3 + i, i > 4 ? pal.H : pal.h); px(0, 3 + i, pal.H); px(14, 3 + i, i > 4 ? pal.H : pal.h); px(13, 3 + i, pal.H); } }
    if (R.style === 'long') { for (let i = 0; i < 7; i++) { px(1, 4 + i, pal.H); px(12, 4 + i, pal.H); px(2, 4 + i, pal.h); px(11, 4 + i, pal.h); } }
    if (R.style === 'ponytail') { for (let i = 0; i < 6 + R.tall; i++) { px(1, 4 + i, pal.H); px(12, 4 + i, pal.H); } }
    head.concat(body).forEach((r, y) => { for (let x = 0; x < 14; x++) { const c = r[x]; if (c && c !== '.') px(x, y, pal[c]); } });
    if (R.style === 'twintails') { px(0, 2, pal.r); px(1, 2, pal.r); px(12, 2, pal.r); px(13, 2, pal.r); }
    if (J.hat) HAT.forEach((r, i) => { for (let x = 0; x < 14; x++) { const c = r[x]; if (c !== '.') px(x, i - 5, HAT_PAL[c]); } });
    if (R.ears === 'long') LONG_EARS.forEach(([a, b], i) => { px(a, b, i > 1 ? R.skinTip : pal.s); px(13 - a, b, i > 1 ? R.skinTip : pal.s); });
    if (R.style === 'cat') { [[3, -2, 'H'], [3, -1, 'H'], [4, -1, 'p'], [3, 0, 'H'], [4, 0, 'h'], [10, -2, 'H'], [10, -1, 'H'], [9, -1, 'p'], [10, 0, 'H'], [9, 0, 'h']].forEach(([x, y, c]) => px(x, y, pal[c])); }
    const sl = pal[J.main], sk = pal.s;
    px(1, 10, sl); px(1, 11, sl); px(1, 12, sk);
    if (thumb) { px(12, 10, sl); px(13, 9, sl); px(14, 8, sk); px(15, 8, sk); px(14, 7, sk); px(14, 6, sk); }
    else { px(12, 10, sl); px(12, 11, sl); px(12, 12, sk); }
    return { px: out, rows: head.length + body.length, legs: J.main === 'a' ? 2 + t : 1, pal };
  }
  function cheerSVG(look) {
    const f = frontPx(look, true);
    return { viewBox: '-4 -7 21 ' + (f.rows + 8), svg: f.px.map(([x, y, c]) => '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + c + '"/>').join('') };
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

  // little speech-bubble glyphs and things to find on the road (all original pixel art)
  const EMO = {
    '!': ['..x..', '..x..', '..x..', '.....', '..x..'], '?': ['.xxx.', 'x...x', '...x.', '.....', '..x..'],
    'note': ['..xx.', '..x.x', '..x..', 'xxx..', 'xx...'], 'dots': ['.....', '.....', '.....', '.....', 'x.x.x'],
    'heart': ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], 'z': ['xxxx.', '...x.', '..x..', '.x...', 'xxxx.']
  };
  const RACE_EMO = { lala: ['!', 'note'], miqo: ['note', 'heart'], high: ['dots', '?'], nelf: ['heart', 'dots'] };
  const FINDS = {
    chest: { name: 'a treasure chest', rows: ['.bbbbb.', 'bgggggb', 'bbbybbb', 'bgggggb', 'bbbbbbb'], pal: { b: '#6b4a2b', g: '#a8743a', y: '#ffd166' } },
    coin: { name: 'a shiny coin', rows: ['.yy.', 'yYyy', 'yyyy', '.yy.'], pal: { y: '#e8b931', Y: '#fff3b0' } },
    gem: { name: 'a sparkling gem', rows: ['.cc.', 'cCcc', 'cccc', '.cc.', '..c.'], pal: { c: '#6fc3d9', C: '#e6fbff' } },
    flower: { name: 'a rare flower', rows: ['.p.p.', 'ppypp', '.p.p.', '..s..', '..s..'], pal: { p: '#ff7aa8', y: '#ffe066', s: '#3f8f3a' } }
  };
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
    // drawn on a grid 3x finer than the art, so moving things glide between pixels while the art stays chunky
    const GK = 3, q = v => Math.round(v * GK) / GK;
    let dtR = .033; // last frame's time step, for the rest-mode helpers
    // Fill the whole box: pick a pixel size from the box, then a taller sky on phones and a wider view on PCs.
    function fit() {
      const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
      const s = Math.max(2, Math.min(3.6, r.width / 160, r.height / 170));
      const nw = Math.max(110, Math.min(420, Math.round(r.width / s))), nh = Math.max(90, Math.min(420, Math.round(r.height / s)));
      if (nw === W && nh === CH && canvas.width === nw * GK && canvas.height === nh * GK) return;
      W = nw; CX = W >> 1; CH = nh;
      H = CH - Math.max(3, Math.round(CH * .15)); HZ = Math.round(CH * .5); if (H - HZ < 44) HZ = H - 44; HZ = Math.max(30, HZ); HZ0 = HZ;
      K = HZ / 44; KM = Math.max(1, Math.min(2.2, K * .85));
      canvas.width = W * GK; canvas.height = CH * GK; x.imageSmoothingEnabled = false;
      flakes = Array.from({ length: Math.round(40 * CH / 90) }, () => ({ x: rnd(0, W), y: rnd(0, CH), v: rnd(6, 14) }));
      sky = Array.from({ length: Math.round(3 * K) }, (_, i) => ({ y: 5 + Math.round(i * HZ * .62 / Math.max(1, 3 * K)) + (i % 2) * 2, o: i * 47, v: 1.4 + (i % 3) * .5, w: 10 + (i * 7) % 9 }));
    }
    let sky = [], flakes = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    let resting = false, restCfg = { act: 'auto', spot: 'auto' }, rAct = 'campfire', rSpot = 'meadow', rLastAct = 0, rLastSpot = 0, preRestZone = 'meadow', onRestInfo = null, rParts = [], lastRestDraw = 0;
    let gait = { pace: .4, bounce: .5 };
    // steering and gestures: drag to steer, swipe up to jump, hold to sprint, swipe down to stop
    let steer = 0, steerT = 0, held = false, sprint = false, stopped = false, hopT = -9, dist = 0, HZ0 = 44, onFind = null, nextLook = 0;
    let Zn = ZONES[0], mount = MOUNTS[0], minion = '', look = { race: 'lala', job: 'drk' }, embers = [], flying = false, running = true, props = [], dets = [], dust = [], lastLeg = '', last = performance.now(), t0 = last, raf = 0;
    fit();
    try { new ResizeObserver(fit).observe(canvas); } catch (e) { addEventListener('resize', fit); }
    // after a minute without a tap the animation drops to a lower frame rate to save battery
    let lastInput = performance.now();
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { lastInput = performance.now(); }, { passive: true }));
    const reduce = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const spawn = far => ({ X: (Math.random() < .5 ? -1 : 1) * rnd(36, 90 + Math.max(0, W - 128)), z: far ? rnd(10, 14) : rnd(1, 14), k: Zn.props[Math.floor(Math.random() * Zn.props.length)] });
    const spawnD = far => { const on = Math.random() < .45; return { X: on ? rnd(-26, 26) : (Math.random() < .5 ? -1 : 1) * rnd(34, 70), z: far ? rnd(8, 12) : rnd(.6, 12), path: on }; };
    function setZone(id) {
      Zn = ZONES.find(z => z.id === id) || ZONES[0];
      props = Array.from({ length: 26 }, () => spawn(false));
      dets = Array.from({ length: 70 }, () => spawnD(false));
      flakes = Array.from({ length: Math.round(40 * CH / 90) }, () => ({ x: rnd(0, W), y: rnd(0, CH), v: rnd(6, 14) }));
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
        const x0 = q(cx + (c - w / 2) * ps), y0 = q(by - (h - r) * ps), x1 = q(cx + (c + 1 - w / 2) * ps), y1 = q(by - (h - r - 1) * ps);
        x.fillStyle = pal[ch]; x.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      }
    }
    // ---- sky: bands, sun or moon, clouds, stars, and extras that only show when there is a tall sky ----
    function drawSky(t, still) {
      const b1 = Math.round(HZ * .27), b2 = Math.round(HZ * .59);
      x.fillStyle = Zn.sky[0]; x.fillRect(0, 0, W, b1); x.fillStyle = Zn.sky[1]; x.fillRect(0, b1, W, b2 - b1); x.fillStyle = Zn.sky[2]; x.fillRect(0, b2, W, HZ - b2);
      if (K > 1.5) { x.fillStyle = Zn.sky[1]; for (let xp = 0; xp < W; xp += 2) { x.fillRect(xp, b1 - 1, 1, 1); } x.fillStyle = Zn.sky[2]; for (let xp = 1; xp < W; xp += 2) x.fillRect(xp, b2 - 1, 1, 1); }
      const tall = K > 1.6, sy = Math.round(HZ * (tall ? .5 : .14)), sx = Math.round(W * (tall ? .2 : .16));
      if (Zn.id === 'snow' && tall) {
        for (let b = 0; b < 2; b++) for (let xp = 0; xp < W; xp++) {
          const y0 = Math.round(HZ * (.34 + b * .12) + Math.sin(xp * .045 + t * (still ? 0 : .35) + b * 2) * 6 + Math.sin(xp * .13 + b) * 2);
          x.fillStyle = b ? 'rgba(150,120,255,.28)' : 'rgba(110,240,190,.38)'; x.fillRect(xp, y0, 1, 7 + (xp + b) % 3);
        }
      }
      if (Zn.stars) { const n = Math.round(22 * K * K * .7) + 8, top = Math.round(HZ * .7); x.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) if ((i + Math.floor(t * 2)) % 7) x.fillRect((i * 53 + (i * i) % 17) % W, (i * 29) % top, 1, 1);
        if (tall && !still) { const ph = t % 11; if (ph < .7) { const k = ph / .7, ax = W * .2 + k * W * .35, ay = HZ * .1 + k * HZ * .18; x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(Math.round(ax), Math.round(ay), 2, 1); x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(Math.round(ax) - 4, Math.round(ay) - 1, 4, 1); } } }
      if (Zn.sun) { const r = tall ? 6 : 4; if (tall) { x.fillStyle = 'rgba(255,255,255,.18)'; circ(sx, sy, r + 4); } x.fillStyle = Zn.sun; circ(sx, sy, r); }
      if (Zn.moon) { const r = tall ? 7 : 3; if (tall) { x.fillStyle = 'rgba(243,233,255,.12)'; circ(sx, sy, r + 5); } x.fillStyle = Zn.moon; circ(sx, sy, r); x.fillStyle = Zn.sky[0]; circ(sx + Math.round(r * .55), sy - Math.round(r * .35), Math.round(r * .8)); }
      if (Zn.clouds) for (const c of sky) {
        const cx = ((c.o + t * (still ? 0 : c.v)) % (W + 40)) - 20, w = c.w + (tall ? 6 : 0);
        x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(q(cx), c.y, w, 2); x.fillRect(q(cx) + 3, c.y - 1, w - 6, 1); if (tall) { x.fillRect(q(cx) + 5, c.y - 2, w - 12, 1); x.fillStyle = 'rgba(200,215,235,.6)'; x.fillRect(q(cx) + 2, c.y + 2, w - 4, 1); }
      }
      if (tall && (Zn.id === 'meadow' || Zn.id === 'forest' || Zn.id === 'desert') && !still) {
        x.fillStyle = Zn.id === 'desert' ? '#6b4430' : '#2e3550';
        for (let i = 0; i < 3; i++) { const bx = q(((t * 6 + i * 9 + (Math.floor(t / 40) % 3) * 30) % (W + 60)) - 30), by = q(HZ * .38 + i * 4 + Math.sin(t + i) * 1.5), f = Math.floor(t * 4 + i) % 2;
          x.fillRect(bx, by, 1, 1); x.fillRect(bx - 1, by - f, 1, 1); x.fillRect(bx + 1, by - f, 1, 1); x.fillRect(bx - 2, by - 1, 1, 1 - f || 1); x.fillRect(bx + 2, by - 1, 1, 1 - f || 1); }
      }
    }
    function circ(cx, cy, r) { for (let yy = -r; yy <= r; yy++) { const h = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy + r * .6))); x.fillRect(cx - h, cy + yy, h * 2 + 1, 1); } }
    function draw(now) {
      x.setTransform(GK, 0, 0, GK, 0, 0);
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; dtR = dt;
      const t = Math.max(0, (now - t0) / 1000), still = reduce(), pace = Math.min(1.4, gait.pace + (sprint ? .6 : 0));
      // rolling road: the horizon rises as you climb and drops as you go downhill; a little slower uphill
      const elev = (still || resting) ? 0 : .7 * Math.sin(dist * .14) + .3 * Math.sin(dist * .37 + 1);
      const sp = (still || resting || stopped) ? 0 : mount.sp * (flying ? 1.3 : 1) * (mount.id === 'foot' && !flying ? .75 + pace * .7 : 1) * (sprint ? 1.5 : 1) * (1 - .15 * elev);
      dist += sp * dt; HZ = HZ0 - q(elev * Math.max(2, (H - HZ0) * .14));
      steer += (steerT - steer) * Math.min(1, dt * (held ? 7 : 1.6)); if (resting) { steer = 0; steerT = 0; }
      drawSky(t, still);
      const seed = ZONES.indexOf(Zn) * 1.7;
      for (let xp = 0; xp < W; xp++) {
        const f0 = farY(xp / KM, Zn.mt, seed), fy = Math.round(f0 * KM); x.fillStyle = Zn.far; x.fillRect(xp, HZ - fy, 1, fy);
        if (Zn.mt === 'peak' && f0 > 11) { x.fillStyle = '#ffffff'; x.fillRect(xp, HZ - fy, 1, Math.round(Math.min(3, f0 - 10) * KM)); }
      }
      if (Zn.castle) {
        const k = Math.round(KM), cf = (a, b, w, h) => x.fillRect(CX + a * k, HZ - b * k, w * k, h * k);
        x.fillStyle = Zn.far; [[-12, 4, 18], [-8, 16, 13], [9, 4, 18], [-3, 6, 20]].forEach(([a, w, h]) => cf(a, h, w, h));
        for (let i = 0; i < 4; i++) cf(-8 + i * 4, 15, 2, 2);
        x.fillStyle = '#ffd27a'; [[-11, 14], [10, 14], [-1, 16], [-5, 9], [5, 9]].forEach(([a, b]) => cf(a, b, 1, 1));
      }
      for (let xp = 0; xp < W; xp++) { const hy = Math.round((3 + 2 * Math.sin(xp * .13 / KM + seed * 2)) * KM); x.fillStyle = Zn.hill; x.fillRect(xp, HZ - hy, 1, hy); }
      x.fillStyle = Zn.g; x.fillRect(0, HZ, W, CH - HZ);
      for (let y = HZ; y < CH; y++) {
        const d = (y - HZ + 1) / (H - HZ), hw = 1 + 30 * d;
        x.fillStyle = Zn.p; x.fillRect(Math.round(CX - hw), y, Math.round(hw * 2), 1);
        x.fillStyle = Zn.edge; x.fillRect(Math.round(CX - hw) - 1, y, 1, 1); x.fillRect(Math.round(CX + hw), y, 1, 1);
      }
      for (const p of dets) {
        p.z -= sp * dt; if (p.z < .5) Object.assign(p, spawnD(true));
        const d = 1 / p.z, y = q(HZ + (H - HZ) * d), sx = q(CX + p.X * d); if (y <= HZ + 1 || y > CH + 8) continue;
        const s = Math.max(1, Math.round(d * 1.6)); x.fillStyle = p.path ? Zn.pd : Zn.gd;
        if (p.path) x.fillRect(sx, y - s, s + 1, s); else { x.fillRect(sx, y - s * 2, 1, s * 2); x.fillRect(sx + s, y - s * 2 + 1, 1, s * 2 - 1); x.fillRect(sx - s, y - s, 1, s); }
      }
      for (const p of props) { p.z -= sp * dt; if (p.z < .45) Object.assign(p, spawn(true)); }
      const flick = Math.floor(t * 6) % 2;
      props.slice().sort((a, b) => b.z - a.z).forEach(p => {
        const d = 1 / p.z, y = HZ + (H - HZ) * d, sx = CX + p.X * d; if (y <= HZ + 1) return;
        sprite(SP[p.k], sx, y, d * SH[p.k], p.k === 'torch' && flick ? PC_FLICK : PC);
      });
      drawFinds(t, dt, sp);
      if (Zn.flakes) { x.fillStyle = '#ffffff'; for (const f of flakes) { f.y += f.v * dt * (still ? 0 : 1); f.x += Math.sin(t + f.v) * dt * 3; if (f.y > CH) { f.y = 0; f.x = rnd(0, W); } x.fillRect(q(f.x), q(f.y), 1, 1); } }
      if (!minion) minBox = null;
      if (resting) { drawRest(t, dt, still, now); drawFx(t, dt); return; }
      // hero (on foot or mounted, grounded or flying), built from race + job
      const M = mount, ps = 2, fly = flying, fi = (still || stopped) ? 1 : Math.abs(Math.floor(t * M.fps)) % 4, ST = q(steer);
      // on foot: a 6-pose jog (contact, push-off with the back foot kicked up, float) at the chosen pace and bounce
      const jog = M.id === 'foot' && !fly && !still && !stopped, amp = 1.5 + gait.bounce * 4.5, gfps = 7 + pace * 9;
      const ph = jog ? (t * gfps / 6) % 1 : 0, bodyB = p => -Math.abs(Math.sin(p * 2 * Math.PI)) * amp;
      const leg = jog ? ['B', 'Bk', 'N', 'A', 'Ak', 'N'][Math.floor(ph * 6) % 6] : (M.id === 'foot' && !fly && stopped) ? 'S' : fly ? 'N' : ['A', 'N', 'B', 'N'][fi];
      const bob = jog ? q(bodyB(ph)) : (still || fly || stopped) ? 0 : M.bob[fi], up = bob < -.5;
      if (stopped && !react && t > nextLook) { react = { t: nowT(), emo: '', kind: 'none', turn: true }; nextLook = t + 4 + Math.random() * 3; }
      // hair and tails trail the body slightly: where the body was a moment ago, relative to where it is now
      const trailY = jog ? (bodyB(ph - .1) - bodyB(ph)) * .9 : 0, trailX = jog ? Math.sin((ph - .14) * 2 * Math.PI) * (.6 + gait.bounce * .9) : 0;
      const lift = fly ? q(10 + (still ? 0 : Math.sin(t * 2.2) * 1.5)) : 0;
      const R = RACES[look.race] || RACES.lala, J = JOBS[look.job] || JOBS.drk;
      const pal = Object.assign({ h: R.hair[0], H: R.hair[1], s: R.skin || HC.s, r: HC.r }, J.pal);
      const body = backRows(R, J, leg), onFoot = M.id === 'foot';
      if (!fly && leg !== lastLeg && (leg === 'A' || leg === 'B') && !still && M.dust) {
        const fx = (leg === 'A' ? CX + 3 : CX - 5) + ST;
        for (let i = 0; i < 3 * M.dust; i++) dust.push({ x: fx + rnd(-3, 3), y: H - 3, vx: rnd(-8, 8), vy: rnd(-9, -3), life: .5 });
      }
      lastLeg = leg;
      dust = dust.filter(p => (p.life -= dt) > 0);
      for (const p of dust) { p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = 'rgba(230,225,240,' + (p.life * 1.6).toFixed(2) + ')'; x.fillRect(q(p.x), q(p.y), 2, 2); }
      const mw = M.w || 14, mh = M.h || 0, mx = CX + ST - mw, my = H - 3 - mh * ps - lift;
      const shw = fly ? Math.round((mw * 2 - 8) * .6) : mw * 2 - 8;
      x.fillStyle = fly ? 'rgba(20,10,40,.16)' : 'rgba(20,10,40,.25)'; x.fillRect(CX + ST - (shw >> 1), H - 3, shw, 2); x.fillRect(CX + ST - (shw >> 1) + 2, H - 4, Math.max(2, shw - 4), 1);
      if (M.trail && !fly) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(CX + ST - 6, H - 3, 12, 3); }
      const wob = onFoot && !fly ? (leg[0] === 'A' ? -1 : leg[0] === 'B' ? 1 : 0) : 0;
      const hx = CX + ST - 14 + wob, hy = (onFoot ? H - 3 - body.rows.length * ps - lift : my - (body.upper - 2) * ps) + bob + jumpY(t);
      heroBox = [hx - 4, hy - (J.hat ? 12 : 4), hx + 32, H]; heroTop = [hx + 14, hy + (J.hat ? -5 : R.style === 'cat' ? -2 : 0) * ps];
      const P = (a, b, c) => { x.fillStyle = c; x.fillRect(hx + q(a * ps), hy + q(b * ps), ps, ps); };
      // hair that trails sits between pixel rows, so its blocks overlap slightly to stay solid
      const PH = (a, b, c) => { x.fillStyle = c; x.fillRect(hx + q(a * ps), hy + q(b * ps), ps + 1 / 3, ps + 2 / 3); };
      const Q = (a, b, c) => { x.fillStyle = c; x.fillRect(mx + Math.round(a) * ps, my + Math.round(b) * ps + (onFoot ? 0 : Math.round(bob / 2)), ps, ps); };
      const map = (rows, mp, oy) => { for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) { const ch = rows[r][c]; if (mp[ch]) Q(c, r + (oy || 0), mp[ch]); } };
      const wings = (D, lc, rc, row) => {
        const w = WING[(still ? 0 : Math.floor(t * 6) % 2) ? 'up' : 'down'], wp = { W: '#ffffff', w: '#d6e0ef' };
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const ch = w[r][c]; if (!wp[ch]) continue; D(lc - 4 + c, row + r, wp[ch]); D(rc + 4 - c, row + r, wp[ch]); }
      };
      if (M.id === 'snail') { const wig = fi % 2 ? .5 : -.5; for (let i = 1; i <= 4; i++) { Q(3 + (i === 4 ? wig : 0), -i, '#a9b98a'); Q(10 - (i === 4 ? wig : 0), -i, '#a9b98a'); } Q(3 + wig, -5, '#1d1530'); Q(10 - wig, -5, '#1d1530'); }
      if (minion) {
        const MN = MINIONS[minion], mrw = MN.rows[0].length, mrh = MN.rows.length, mp = 2;
        const pk = pet ? (t - pet.t) / .6 : 1; if (pet && pk >= 1.5) pet = null;
        const hop = (pk < 1 ? -q(Math.sin(pk * Math.PI) * 9) : 0) + (still ? 0 : (MN.float || fly) ? q(Math.sin(t * 3 + 1) * 2) : -q(Math.abs(Math.sin(t * Math.PI * M.fps / 4)) * 3));
        const air = fly ? lift + 6 : MN.float ? 6 : 0;
        const bx = (onFoot ? hx : mx) - mrw * mp - 6, by = H - 3 - mrh * mp - air + hop;
        x.fillStyle = 'rgba(20,10,40,.2)'; x.fillRect(bx + 1, H - 3, mrw * mp - 2, 2); minBox = [bx - 5, by - 6, bx + mrw * mp + 5, H];
        const fl = Math.floor(t * 6) % 2;
        for (let r = 0; r < mrh; r++) for (let c = 0; c < mrw; c++) {
          let ch = MN.rows[r][c]; if (MN.flap && ch === 'w' && fl) continue;
          const col = MN.pal[ch]; if (col) { x.fillStyle = col; x.fillRect(bx + c * mp, by + r * mp, mp, mp); }
        }
        if (MN.flap && fl) { x.fillStyle = MN.pal.w; x.fillRect(bx - mp, by + mp, mp, mp); x.fillRect(bx + mrw * mp, by + mp, mp, mp); }
        if (MN.tail) { x.fillStyle = MN.tail; const tw = fl ? 1 : 0; x.fillRect(bx + (mrw - 1) * mp + tw * mp, by + (mrh - 2) * mp, mp, mp); x.fillRect(bx + mrw * mp + tw * mp, by + (mrh - 3) * mp, mp, mp); }
        if (fly && !MN.float) { x.fillStyle = '#ffffff'; x.fillRect(bx - mp, by + (fl ? 0 : mp), mp, mp); x.fillRect(bx + mrw * mp, by + (fl ? 0 : mp), mp, mp); }
      }
      const turned = !!(react && react.turn && t - react.t < 1.8);
      const sleeve = pal[J.main], armL = leg[0] === 'A' ? 1 : 2;
      if (fly && onFoot) wings(P, -2, 15, 8);
      if (!turned) {
      const tailY = jog ? 0 : up ? 1 : 0, sway = fly ? (Math.floor(t * 3) % 2 ? -1 : 0) : jog ? 0 : (leg === 'A' ? -1 : leg === 'B' ? 1 : 0);
      const tr = k => [trailX * k, trailY * k]; // follow-through, stronger towards the tips
      if (R.style === 'twintails') {
        [[-1, -1], [14, 1]].forEach(([col, dir]) => {
          for (let i = 0; i < 7; i++) {
            const [fx2, fy2] = tr(i / 6), cx = col + (i > 2 ? sway : 0) + (i > 5 ? dir : 0) + fx2 * .8, cy = 3 + i + tailY + fy2;
            PH(cx, cy, i > 5 ? pal.H : pal.h); PH(cx - dir, cy, i < 6 ? pal.H : pal.h);
          }
          if (!J.hat) { P(col === -1 ? 0 : 13, 2, pal.r); P(col === -1 ? 1 : 12, 2, pal.r); P(col === -1 ? 0 : 13, 3, pal.r); }
        });
      }
      const rows = onFoot ? body.rows : body.rows.slice(0, body.upper);
      for (let ry = 0; ry < rows.length; ry++) for (let rx = 0; rx < rows[ry].length; rx++) { const ch = rows[ry][rx]; if (pal[ch]) P(rx, ry, pal[ch]); }
      if (R.style === 'ponytail') {
        const n = 6 + R.tall;
        for (let i = 0; i < n; i++) { const [fx2, fy2] = tr(i / (n - 1) * 1.6), w = i < 3 ? 3 : i < n - 2 ? 2 : 1, x0 = (w === 3 ? 5 : 6) + (i > 2 ? sway : 0) + fx2, py = 6 + i + tailY + fy2 * .7; for (let k = 0; k < w; k++) PH(x0 + k, py, k === w - 1 && w > 1 ? pal.H : pal.h); }
        if (!J.hat) { P(6, 5, '#3a2a20'); P(7, 5, '#3a2a20'); }
      }
      if (R.style === 'cat') {
        const base = body.upper;
        [[8, 0], [9, 1], [10, 1], [11, 0], [12, -1], [12, -2], [11, -3]].forEach(([a, b], i) => { const [fx2, fy2] = tr(i / 6 * 1.4); PH(a + (i > 2 ? sway : 0) + fx2, base + b + tailY + fy2, i === 6 ? pal.H : pal.h); });
      }
      if (R.style === 'long') {
        for (let i = 0; i < 7; i++) { const [fx2, fy2] = tr(i / 6 * .9), w = i < 4 ? 6 : i < 6 ? 4 : 2, x0 = 7 - w / 2 + (i > 3 ? sway : 0) + fx2 * .7; for (let k = 0; k < w; k++) PH(x0 + k, 6 + i + tailY + fy2 * .6, k === 0 || k === w - 1 ? pal.H : pal.h); }
      }
      if (J.shield) for (const [a, b, c] of SHIELD) P(7 + a, 12 + b + (up ? 1 : 0), c);
      if (J.hat) HAT.forEach((r, i) => { for (let c = 0; c < 14; c++) { const ch = r[c]; if (ch !== '.') P(c, i - 5, HAT_PAL[ch]); } });
      if (R.ears === 'long') LONG_EARS.forEach(([a, b], i) => { const e = trailY * .25 * i; P(a, b + e, i > 1 ? R.skinTip : pal.s); P(13 - a, b + e, i > 1 ? R.skinTip : pal.s); });
      if (R.style === 'cat') [[3, 0], [4, 0], [3, -1], [4, -1], [3, -2], [9, 0], [10, 0], [9, -1], [10, -1], [10, -2]].forEach(([a, b], i) => P(a, b, i === 2 || i === 4 || i === 6 || i === 9 ? pal.H : pal.h));
      for (let i = 0; i <= armL; i++) P(1, 10 + i, i === armL ? pal.s : sleeve);
      }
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
      } else if (J.shield) {
        P(10, 10, sleeve); P(11, 11, sleeve); P(12, 12, pal.s);
        for (let k = -1; k <= 1; k++) P(12 + k, 13 + lag, '#e8b931');
        for (let r = 14; r <= 19; r++) { P(12, r + lag, '#d3d9e4'); P(13, r + lag, '#8c96a8'); }
        P(12, 20 + lag, '#d3d9e4');
      } else {
        for (const [a, b, c] of SWORD) P(a, b + lag, c === HC.s ? pal.s : c);
      }
      if (turned) {
        // the hero turns round to face you for a moment, weapon still in hand behind them
        const f = frontPx(look, false), keep = onFoot ? f.rows : f.rows - f.legs;
        const fy = onFoot ? H - 3 - f.rows * ps - lift + bob + jumpY(t) : hy + (body.upper - keep) * ps;
        for (const [a, b, c] of f.px) if (b < keep) P(a, b + Math.round((fy - hy) / ps), c);
      }
      if (onAnchor) {
        // steady position: ignores the jog bob, the side wobble and the flying float
        const top = J.hat ? -5 : R.style === 'cat' ? -2 : 0, liftB = fly ? 10 : 0;
        const baseY = onFoot ? H - 3 - body.rows.length * ps - liftB : (H - 3 - mh * ps - liftB) - (body.upper - 2) * ps;
        const ax = (CX + q(steer) - 14 + 7 * ps) / W, ay = (baseY + top * ps - 5) / CH;
        if (Math.abs(ax - lastA[0]) > .001 || Math.abs(ay - lastA[1]) > .001) { lastA = [ax, ay]; onAnchor(ax, ay); } }
      embers = embers.filter(p => (p.life -= dt) > 0);
      for (const p of embers) { p.y += p.vy * dt; x.fillStyle = p.life > .5 ? '#ffd166' : '#ff7a2a'; x.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      drawFx(t, dt);
    }

    // ---------------- rest mode: the hero takes a break somewhere nice ----------------
    const ACTS = ['campfire', 'fish', 'nap', 'read', 'cook', 'garden'];
    const ACT_NAMES = { campfire: 'Campfire', fish: 'Fishing', nap: 'Napping', read: 'Reading', cook: 'Cooking', garden: 'Gardening' };
    const GLYPH = { z: ['zzz', '..z', '.z.', 'z..', 'zzz'], bang: ['x', 'x', 'x', '.', 'x'] };
    const FLAME = [['..y..', '.yoy.', '.ooo.', 'oorro', 'orrro', '.rrr.'], ['.y...', '.oy..', '.ooo.', 'oroor', 'orrro', '.rrr.'], ['...y.', '..yo.', '.ooo.', 'orroo', 'orrro', '.rrr.']];
    const FPAL = { y: '#ffe08a', o: '#ffb347', r: '#ff5d3a' };
    const R_ = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
    const glyph = (g, a, b, c, sc) => { const m = GLYPH[g]; for (let r = 0; r < m.length; r++) for (let q = 0; q < m[r].length; q++) if (m[r][q] !== '.') R_(a + q * sc, b + r * sc, sc, sc, c); };
    const pick = (list, not) => { const o = list.filter(v => v !== not); return o[Math.floor(Math.random() * o.length)] || list[0]; };
    const SPOTS = () => ZONES.map(z => z.id).concat('home');
    const spotZone = id => id === 'home' ? 'meadow' : id;
    function restInfo() { if (onRestInfo) { const z = ZONES.find(v => v.id === rSpot) || ZONES[0]; onRestInfo({ act: rAct, actName: ACT_NAMES[rAct], spot: rSpot, spotName: rSpot === 'home' ? 'Home' : z.name }); } }
    function setRest(on, cfg) {
      if (cfg) restCfg = Object.assign({ act: 'auto', spot: 'auto' }, cfg);
      const was = resting, now = performance.now(); resting = !!on; rParts = [];
      if (resting) {
        if (!was) { preRestZone = Zn.id; rSpot = restCfg.spot === 'auto' ? pick(SPOTS(), '') : restCfg.spot; rAct = restCfg.act === 'auto' ? pick(ACTS, '') : restCfg.act; rLastAct = rLastSpot = now; }
        else { if (restCfg.spot !== 'auto') rSpot = restCfg.spot; if (restCfg.act !== 'auto') rAct = restCfg.act; rLastAct = rLastSpot = now; }
        setZone(spotZone(rSpot)); lastA = [-1, -1]; restInfo();
      } else if (was) { setZone(preRestZone); lastA = [-1, -1]; }
    }
    function waterCol() { return { home: '#4a8fd0', meadow: '#4a8fd0', forest: '#3f7fae', desert: '#3fa0b8', snow: '#8fc3e0', castle: '#3a4a78' }[rSpot] || '#4a8fd0'; }
    function pond(cx, cy, rx, ry) { for (let yy = -ry; yy <= ry; yy++) { const half = Math.round(Math.sqrt(Math.max(0, 1 - (yy / (ry + .5)) ** 2)) * rx); R_(cx - half, cy + yy, half * 2, 1, waterCol()); } R_(cx - rx * .4, cy - 1, rx * .5, 1, 'rgba(255,255,255,.45)'); R_(cx + rx * .1, cy + 1, rx * .3, 1, 'rgba(255,255,255,.3)'); }
    function fire(fx, fy, t) {
      R_(fx - 6, fy - 1, 12, 2, '#6b4a2b'); R_(fx - 4, fy - 2, 8, 1, '#8a5a2b');
      x.fillStyle = 'rgba(255,170,60,.12)'; x.fillRect(fx - 12, fy - 14, 24, 14);
      const f = FLAME[Math.floor(t * 8) % 3]; for (let r = 0; r < 6; r++) for (let q = 0; q < 5; q++) { const c = FPAL[f[r][q]]; if (c) R_(fx - 5 + q * 2, fy - 14 + r * 2, 2, 2, c); }
      if (Math.random() < .3 * dtR * 9) rParts.push({ x: fx + rnd(-3, 3), y: fy - 14, vx: rnd(-3, 3), vy: rnd(-14, -8), life: rnd(.4, .8), c: '#ffd166', s: 1 });
    }
    function bigTree(tx, gy) { R_(tx - 2, gy - 26, 5, 26, '#6b4a2b'); x.fillStyle = '#3f8f3a'; for (let yy = -12; yy <= 12; yy++) { const half = Math.round(Math.sqrt(1 - (yy / 12.5) ** 2) * 15); x.fillRect(tx - half, gy - 38 + yy, half * 2, 1); } R_(tx - 8, gy - 44, 6, 3, '#62b34f'); }
    function decor(t, gy) {
      if (rSpot === 'home') {
        const hx0 = CX - 84, hw = 40, top = gy - 30;
        R_(hx0, top, hw, 30, '#efe2c4'); R_(hx0, top, hw, 2, '#d8c49c'); for (let i = 0; i < 4; i++) R_(hx0 + 2 + i * 10, top + 2, 1, 28, '#d8c49c');
        for (let r = 0; r < 14; r++) R_(hx0 - 4 + r, top - r, hw + 8 - r * 2, 1, r % 3 ? '#a8432f' : '#8c3524');
        R_(hx0 + 28, top - 16, 5, 9, '#7a6a5a'); if (Math.random() < .2 * dtR * 9) rParts.push({ x: hx0 + 30, y: top - 18, vx: rnd(1, 3), vy: rnd(-6, -3), life: rnd(1, 1.6), c: 'rgba(230,230,240,.55)', s: 2 });
        R_(hx0 + 16, gy - 14, 9, 14, '#7a4a24'); R_(hx0 + 22, gy - 8, 1, 2, '#e8b931');
        R_(hx0 + 4, top + 8, 9, 8, '#5a3a20'); R_(hx0 + 5, top + 9, 7, 6, Math.floor(t * 2) % 7 ? '#ffd27a' : '#ffbf4d'); R_(hx0 + 8, top + 9, 1, 6, '#5a3a20');
        R_(hx0 + 28, top + 8, 9, 8, '#5a3a20'); R_(hx0 + 29, top + 9, 7, 6, '#ffd27a');
        R_(hx0 + 2, gy - 3, 10, 3, '#3f8f3a'); R_(hx0 + 3, gy - 5, 2, 2, '#ff7aa8'); R_(hx0 + 8, gy - 5, 2, 2, '#ffe066');
        for (let i = 0; i < 6; i++) R_(hx0 + hw + 2 + i * 5, gy - 9, 2, 9, '#c9a46a'); R_(hx0 + hw + 2, gy - 7, 27, 1, '#c9a46a'); R_(hx0 + hw + 2, gy - 4, 27, 1, '#c9a46a');
      }
      else if (rSpot === 'meadow') bigTree(CX - 52, gy);
      else if (rSpot === 'forest') { R_(CX + 38, gy - 6, 26, 6, '#6b4a2b'); R_(CX + 38, gy - 6, 26, 1, '#8a5a2b'); R_(CX + 62, gy - 6, 2, 6, '#c9a46a'); sprite(SP.pine, CX - 52, gy, 4.5, PC); }
      else if (rSpot === 'desert') { for (let i = 0; i < 24; i++) R_(CX - 50 + Math.round(Math.sin(i / 8) * 3), gy - i, 3, 1, '#8a5a2b'); [[-1, -1], [1, -1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { for (let i = 0; i < 9; i++) R_(CX - 49 + dx * i, gy - 24 + dy * 2 + Math.round(i * i / 14), 2, 2, '#4f8f45'); }); }
      else if (rSpot === 'snow') { pond(CX + 50, gy - 4, 16, 3); if (Math.random() < .25 * dtR * 9) rParts.push({ x: CX + 50 + rnd(-12, 12), y: gy - 6, vx: rnd(-2, 2), vy: rnd(-8, -4), life: rnd(.8, 1.4), c: 'rgba(255,255,255,.55)', s: 2 }); sprite(SP.spine, CX - 52, gy, 4.5, PC); }
      else if (rSpot === 'castle') { R_(CX - 50, gy - 30, 2, 30, '#3b3550'); R_(CX - 53, gy - 34, 8, 5, '#3b3550'); R_(CX - 52, gy - 33, 6, 3, Math.floor(t * 3) % 2 ? '#ffd27a' : '#ffbf4d'); x.fillStyle = 'rgba(255,210,122,.10)'; x.fillRect(CX - 62, gy - 44, 26, 26); R_(CX + 44, gy - 10, 10, 10, '#6b4a2b'); R_(CX + 44, gy - 7, 10, 1, '#3b3550'); R_(CX + 44, gy - 3, 10, 1, '#3b3550'); }
    }
    function drawRest(t, dt, still, now) {
      if (!still) {
        if (restCfg.act === 'auto' && now - rLastAct > 30000) { rAct = pick(ACTS, rAct); rLastAct = now; restInfo(); }
        if (restCfg.spot === 'auto' && now - rLastSpot > 120000) { rSpot = pick(SPOTS(), rSpot); rLastSpot = now; setZone(spotZone(rSpot)); restInfo(); }
      }
      const R = RACES[look.race] || RACES.lala, J = JOBS[look.job] || JOBS.drk, ps = 2, gy = H - 4;
      const pal = Object.assign({ h: R.hair[0], H: R.hair[1], s: R.skin || HC.s, r: HC.r }, J.pal);
      const act = rAct, hx = CX - 26, breathe = still ? 0 : (Math.floor(t * 1.2) % 2);
      decor(t, gy);
      // mount grazes on the right, minion relaxes on the left
      if (mount.id !== 'foot') {
        const mw = mount.w || 14, mh = mount.h || 0, mx = CX + 44, my = gy - mh * ps + ((Math.floor(t) % 2) ? 1 : 0);
        R_(mx + 4, gy, mw * 2 - 8, 2, 'rgba(20,10,40,.22)');
        const Q = (a, b, c) => R_(mx + Math.round(a) * ps, my + Math.round(b) * ps, ps, ps, c);
        const mp = (rows, m, oy) => { for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) { const ch = rows[r][c]; if (m[ch]) Q(c, r + (oy || 0), m[ch]); } };
        drawMount(mount, 'N', 0, mp, Q);
      }
      if (minion) {
        const MN = MINIONS[minion], mrh = MN.rows.length, bx = hx - 30, by = gy - mrh * ps - (MN.float ? 6 + Math.round(Math.sin(t * 2) * 2) : (act === 'nap' ? 0 : breathe));
        R_(bx + 1, gy, MN.rows[0].length * ps - 2, 2, 'rgba(20,10,40,.2)'); minBox = [bx - 5, by - 6, bx + MN.rows[0].length * ps + 5, gy + 2];
        for (let r = 0; r < mrh; r++) for (let c = 0; c < MN.rows[r].length; c++) { const col = MN.pal[MN.rows[r][c]]; if (col) R_(bx + c * ps, by + r * ps, ps, ps, col); }
        if (act === 'nap' && !MN.float) glyph('z', bx + 10, by - 8 - (t * 3 % 6), 'rgba(255,255,255,.8)', 1);
      }
      // weapon set down beside the hero
      if (act !== 'cook' && act !== 'garden') {
        if (J.shield) { const sx = hx - 12; for (const [a, b, c] of SHIELD) R_(sx + a * 2, gy - 10 + b * 2, 2, 2, c); R_(sx + 10, gy - 22, 2, 18, '#d3d9e4'); R_(sx + 12, gy - 22, 1, 18, '#8c96a8'); R_(sx + 7, gy - 24, 8, 2, '#e8b931'); R_(sx + 10, gy - 28, 2, 4, '#5a3a20'); }
        else if (J.staff) { const sx = hx - 8; R_(sx, gy - 34, 2, 34, J.staff.wood); if (J.staff.kind === 'leaf') { R_(sx - 2, gy - 38, 6, 2, '#7fd18b'); R_(sx, gy - 40, 2, 6, '#7fd18b'); R_(sx, gy - 38, 2, 2, '#ffffff'); } else { R_(sx - 2, gy - 40, 6, 6, Math.floor(t * 8) % 2 ? '#ff7a2a' : '#ffd166'); R_(sx, gy - 38, 2, 2, '#fff3c4'); } }
        else { const sx = hx - 12; R_(sx, gy - 44, 8, 40, '#c3cbd9'); R_(sx + 6, gy - 44, 2, 40, '#f4f7fb'); R_(sx, gy - 44, 2, 40, '#6f7890'); R_(sx + 2, gy - 48, 4, 4, '#c3cbd9'); R_(sx + 3, gy - 50, 2, 2, '#d7dde8'); R_(sx - 4, gy - 4, 16, 2, '#3b3f4f'); R_(sx + 2, gy - 2, 4, 2, '#5a3a20'); }
      }
      const back = (sit) => {
        const body = backRows(R, J, 'N'), rows = body.rows.slice(0, body.upper), up = body.upper;
        const hy = gy - up * ps + 2 - breathe, P = (a, b, c) => R_(hx + Math.round(a) * ps, hy + Math.round(b) * ps, ps, ps, c);
        if (R.style === 'twintails') [[-1, -1], [14, 1]].forEach(([col, dir]) => { for (let i = 0; i < 7; i++) { const cx = col + (i > 5 ? dir : 0); P(cx, 3 + i, i > 5 ? pal.H : pal.h); P(cx - dir, 3 + i, i < 6 ? pal.H : pal.h); } if (!J.hat) { P(col === -1 ? 0 : 13, 2, pal.r); P(col === -1 ? 1 : 12, 2, pal.r); } });
        for (let ry = 0; ry < rows.length; ry++) for (let rx = 0; rx < 14; rx++) { const ch = rows[ry][rx]; if (pal[ch]) P(rx, ry, pal[ch]); }
        if (R.style === 'ponytail') for (let i = 0; i < 6 + R.tall; i++) { const w = i < 3 ? 3 : 2, x0 = w === 3 ? 5 : 6; for (let k = 0; k < w; k++) P(x0 + k, 6 + i, k === w - 1 ? pal.H : pal.h); }
        if (R.style === 'long') for (let i = 0; i < 7; i++) { const w = i < 4 ? 6 : i < 6 ? 4 : 2, x0 = 7 - w / 2; for (let k = 0; k < w; k++) P(x0 + k, 6 + i, k === 0 || k === w - 1 ? pal.H : pal.h); }
        if (R.ears === 'long') LONG_EARS.forEach(([a, b], i) => { P(a, b, i > 1 ? R.skinTip : pal.s); P(13 - a, b, i > 1 ? R.skinTip : pal.s); });
        if (R.style === 'cat') [[8, 0], [9, 1], [10, 1], [11, 0], [12, -1], [12, -2], [11, -3]].forEach(([a, b], i) => P(a + (i > 2 && breathe ? 1 : 0), up - 1 + b, i === 6 ? pal.H : pal.h));
        if (J.hat) HAT.forEach((r, i) => { for (let c = 0; c < 14; c++) if (r[c] !== '.') P(c, i - 5, HAT_PAL[r[c]]); });
        if (R.style === 'cat') [[3, 0], [4, 0], [3, -1], [4, -1], [3, -2], [9, 0], [10, 0], [9, -1], [10, -1], [10, -2]].forEach(([a, b]) => P(a, b, pal.h));
        P(1, up - 1, pal.k); P(0, up - 1, pal.k); P(12, up - 1, pal.k); P(13, up - 1, pal.k);
        return { hy, top: J.hat ? -5 : R.style === 'cat' ? -2 : 0, hand: [hx + 12 * ps, hy + 10 * ps] };
      };
      const frontPose = (sit) => {
        const f = frontPx(look, false), keep = sit ? f.rows - f.legs : f.rows, hy = gy - keep * ps + (sit ? 2 : 0) - breathe;
        for (const [a, b, c] of f.px) if (b < keep) R_(hx + a * ps, hy + b * ps, ps, ps, c);
        if (sit) { R_(hx + 1 * ps, hy + (keep - 1) * ps, ps * 2, ps, f.pal.k); R_(hx + 11 * ps, hy + (keep - 1) * ps, ps * 2, ps, f.pal.k); }
        return { hy, top: J.hat ? -5 : R.style === 'cat' ? -2 : 0, hand: [hx + 12 * ps, hy + 11 * ps] };
      };
      let pose;
      if (act === 'campfire') { fire(CX + 10, gy, t); pose = back(true); }
      else if (act === 'fish') {
        const pcx = CX + 14, pcy = gy - 14; pond(pcx, pcy, 24, 4); pose = back(true);
        const [hx2, hy2] = pose.hand, tipx = hx2 + 16, tipy = hy2 - 22; for (let i = 0; i <= 16; i++) R_(hx2 + i, hy2 - Math.round(i * 22 / 16), 1, 1, '#6b4a2b');
        const ph = t % 9, bite = ph > 7.4, bob = still ? 0 : bite ? 2 : Math.round(Math.sin(t * 2.5)), bx = pcx + 8, by = pcy - 1 + bob;
        for (let i = 0; i <= 20; i++) { const k = i / 20; R_(Math.round(tipx + (bx - tipx) * k), Math.round(tipy + (by - tipy) * k + Math.sin(k * Math.PI) * 4), 1, 1, 'rgba(240,244,250,.8)'); }
        R_(bx, by, 2, 1, '#ff5d3a'); R_(bx, by + 1, 2, 1, '#ffffff');
        if (bite && !still) { glyph('bang', hx + 13 * ps, pose.hy + (pose.top - 8) * ps, '#ffd166', 2); const k = (ph - 7.4) / 1.6, fx = pcx - 6 + k * 14, fy = pcy - 2 - Math.sin(k * Math.PI) * 10; R_(fx, fy, 4, 2, '#c3cbd9'); R_(fx + 4, fy, 1, 2, '#9aa6bd'); }
      }
      else if (act === 'nap') {
        R_(hx - 6, gy - 8, 44, 8, '#d94a4a'); for (let i = 0; i < 22; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) R_(hx - 6 + i * 2, gy - 8 + j * 2, 2, 2, '#f3ede2');
        const body = backRows(R, J, 'N'), rows = body.rows.slice(0, body.upper), hy = gy - 30;
        for (let r = 0; r < rows.length; r++) for (let c = 0; c < 14; c++) { const ch = rows[r][c]; if (pal[ch]) R_(hx + r * ps, hy + (13 - c) * ps + 2 - (breathe && r > 9 ? 1 : 0), ps, ps, pal[ch]); }
        if (R.style === 'twintails') { R_(hx - 4, hy + 4, 4, 8, pal.h); R_(hx - 4, hy + 20, 4, 8, pal.h); }
        if (R.style === 'cat') { R_(hx - 2, hy + 4, 2, 4, pal.h); R_(hx - 2, hy + 22, 2, 4, pal.h); }
        if (!still) for (let i = 0; i < 3; i++) { const k = ((t * .5 + i / 3) % 1); glyph('z', hx + 4 + k * 14, hy - 4 - k * 18, 'rgba(255,255,255,' + (1 - k).toFixed(2) + ')', 1 + (k > .5 ? 1 : 0)); }
        pose = { hy: hy + 4, top: 0 };
      }
      else if (act === 'read') {
        bigTree(hx + 14, gy - 2); pose = frontPose(true);
        const bx = hx + 4 * ps, by = pose.hy + 9 * ps; R_(bx - 1, by - 1, 6 * ps + 2, 3 * ps + 2, '#7a3e1a'); R_(bx, by, 3 * ps - 1, 3 * ps, '#f3ede2'); R_(bx + 3 * ps + 1, by, 3 * ps - 1, 3 * ps, '#f3ede2');
        if (!still && Math.floor(t / 3) % 2 && (t % 3) < .6) R_(bx + 3 * ps - 2, by - 3, 3, 3 * ps, '#ffffff');
        R_(bx + 1, by + 2, 4, 1, '#b9b0a0'); R_(bx + 3 * ps + 2, by + 2, 4, 1, '#b9b0a0');
      }
      else if (act === 'cook') {
        pose = frontPose(false); const px0 = hx + 15 * ps, py0 = gy - 10;
        fire(px0 + 8, gy, t); R_(px0, py0 - 2, 16, 10, '#3b3f4f'); R_(px0 - 2, py0 - 2, 20, 2, '#5a5f73'); R_(px0 + 2, py0, 12, 2, '#c9773a');
        const sw = Math.sin(t * 4) * 3; for (let i = 0; i < 9; i++) R_(Math.round(pose.hand[0] + (px0 + 8 + sw - pose.hand[0]) * i / 8), Math.round(pose.hand[1] + (py0 - pose.hand[1]) * i / 8), 1, 1, '#c9a46a');
        if (!still && Math.random() < .4 * dtR * 9) rParts.push({ x: px0 + rnd(2, 14), y: py0 - 3, vx: rnd(-2, 2), vy: rnd(-10, -5), life: rnd(.6, 1.1), c: 'rgba(255,255,255,.6)', s: 2 });
      }
      else if (act === 'garden') {
        pose = frontPose(false); const bx = hx + 17 * ps, grow = still ? 4 : 1 + Math.floor(((t % 20) / 20) * 5);
        R_(bx, gy - 3, 30, 3, '#6b4a2b');
        [['#ff7aa8', 2], ['#ffe066', 10], ['#8fb8ff', 18], ['#ff9a5a', 26]].forEach(([c, ox], i) => { const h = Math.max(1, grow - (i % 2)); R_(bx + ox, gy - 3 - h * 2, 1, h * 2, '#3f8f3a'); if (h >= 3) { R_(bx + ox - 1, gy - 5 - h * 2, 3, 2, c); R_(bx + ox, gy - 6 - h * 2, 1, 1, '#ffffff'); } });
        const [cx0, cy0] = pose.hand; R_(cx0, cy0 - 4, 8, 6, '#6f9f8a'); R_(cx0 + 8, cy0 - 6, 4, 2, '#6f9f8a'); R_(cx0 + 2, cy0 - 6, 4, 2, '#4f7f6a');
        if (!still && Math.random() < .6 * dtR * 9) rParts.push({ x: cx0 + 12, y: cy0 - 5, vx: rnd(4, 10), vy: rnd(4, 10), life: .7, c: '#8fd0ff', s: 1, g: 1 });
      }
      rParts = rParts.filter(p => (p.life -= dt) > 0);
      for (const p of rParts) { if (p.g) p.vy += 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.fillStyle = p.c; x.fillRect(q(p.x), q(p.y), p.s, p.s); }
      if (pose) { heroBox = [hx - 4, pose.hy + (pose.top || 0) * ps - 6, hx + 32, gy + 2]; heroTop = [hx + 14, pose.hy + (pose.top || 0) * ps]; }
      if (onAnchor && pose) { const ax = (hx + 7 * ps) / W, ay = (pose.hy + (pose.top || 0) * ps + breathe - 5) / CH; if (Math.abs(ax - lastA[0]) > .001 || Math.abs(ay - lastA[1]) > .001) { lastA = [ax, ay]; onAnchor(ax, ay); } }
    }
    function loop(now) {
      if (!running) return;
      // 60 frames a second while you're using it; 30 when resting, after a minute without a tap, or with Battery saver on
      const gap = (resting || window.questSaver || now - lastInput > 60000) ? 32 : 0;
      if (gap && now - lastRestDraw < gap - 2) { raf = requestAnimationFrame(loop); return; }
      lastRestDraw = now;
      try { draw(now); } catch (e) { if (window.console) console.error('QuestScene', e); }
      raf = requestAnimationFrame(loop);
    }
    // ---------------- interactions: tap the hero, the minion, finds on the road, or the sky ----------------
    const nowT = () => Math.max(0, (performance.now() - t0) / 1000);
    let fxp = [], react = null, pet = null, shoot = null, finds = [], nextFind = 18, heroBox = null, minBox = null, heroTop = null;
    function bubble(cx, ty, g, t) {
      const m = EMO[g] || EMO['!'], bx = Math.round(cx - 5), by = Math.round(ty - 12);
      x.fillStyle = '#1d1530'; x.fillRect(bx - 1, by - 1, 11, 11); x.fillStyle = '#ffffff'; x.fillRect(bx, by, 9, 9); x.fillRect(bx + 3, by + 9, 2, 2); x.fillStyle = '#1d1530'; x.fillRect(bx + 3, by + 11, 1, 1);
      x.fillStyle = g === 'heart' ? '#e0456a' : '#1d1530';
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (m[r][c] === 'x') x.fillRect(bx + 2 + c, by + 2 + r, 1, 1);
    }
    const burst = (px, py, cols, n, sp, grav) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rnd(sp * .4, sp); fxp.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (grav ? sp * .4 : 0), life: rnd(.4, .9), c: cols[i % cols.length], s: Math.random() < .3 ? 2 : 1, g: grav ? 40 : 0 }); } };
    const hearts = (px, py) => { for (let i = 0; i < 3; i++) fxp.push({ x: px + rnd(-4, 4), y: py, vx: rnd(-3, 3), vy: rnd(-18, -10), life: rnd(.8, 1.2), heart: 1 }); };
    function heroReact(big) {
      const J = JOBS[look.job] || JOBS.drk, list = RACE_EMO[look.race] || ['!'];
      react = { t: nowT(), emo: big ? '!' : list[Math.floor(Math.random() * list.length)], kind: J.staff ? J.staff.kind : 'slash', big: !!big, turn: !big && Math.random() < .4 };
    }
    function drawFx(t, dt) {
      // hero reaction effects
      if (react && t - react.t > 1.6) react = null;
      if (react && heroTop) {
        const k = t - react.t, [hcx, hty] = heroTop;
        if (k < 1.4 && react.emo) bubble(hcx, hty - (k < .5 ? jumpY(t) : 0), react.emo, t);
      }
      if (shoot) { shoot.life -= dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt; if (shoot.life <= 0) shoot = null; else { x.fillStyle = '#ffffff'; x.fillRect(q(shoot.x), q(shoot.y), 2, 2); for (let i = 1; i < 8; i++) { x.fillStyle = 'rgba(255,255,255,' + (.6 - i * .07).toFixed(2) + ')'; x.fillRect(q(shoot.x - shoot.vx * i * .012), q(shoot.y - shoot.vy * i * .012), 1, 1); } } }
      fxp = fxp.filter(p => (p.life -= dt) > 0);
      for (const p of fxp) {
        p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.heart) { x.fillStyle = 'rgba(255,110,150,' + Math.min(1, p.life * 1.5).toFixed(2) + ')'; const a = q(p.x), b = q(p.y); x.fillRect(a, b, 1, 1); x.fillRect(a + 2, b, 1, 1); x.fillRect(a, b + 1, 3, 1); x.fillRect(a + 1, b + 2, 1, 1); }
        else { x.fillStyle = p.c; x.fillRect(q(p.x), q(p.y), p.s, p.s); }
      }
    }
    function jumpY(t) {
      if (resting) return 0; let y = 0;
      if (react && react.emo !== '') { const k = (t - react.t) / .5; if (k >= 0 && k < 1) y = -q(Math.sin(k * Math.PI) * (react.big ? 10 : 7)); }
      const hk = (t - hopT) / .62; if (hk >= 0 && hk < 1) y = Math.min(y, -q(Math.sin(hk * Math.PI) * (10 + gait.bounce * 8)));
      return y;
    }
    function drawFinds(t, dt, sp) {
      if (!resting && !reduce() && t > nextFind && !finds.length) { const ks = Object.keys(FINDS); finds.push({ X: (Math.random() < .5 ? -1 : 1) * rnd(20, 34), z: 13, k: ks[Math.floor(Math.random() * ks.length)] }); nextFind = t + rnd(25, 55); }
      for (const f of finds) f.z -= sp * dt;
      finds = finds.filter(f => f.z > .55 && !f.got);
      for (const f of finds) {
        const d = 1 / f.z, y = HZ + (H - HZ) * d, sx = CX + f.X * d, F = FINDS[f.k], ps = Math.max(1, d * 3.4), w = F.rows[0].length * ps, h = F.rows.length * ps;
        if (y <= HZ + 2) continue;
        const pulse = .22 + .18 * Math.sin(t * 6); x.fillStyle = 'rgba(255,240,150,' + pulse.toFixed(2) + ')'; x.fillRect(q(sx - w / 2 - 2), q(y - h - 2), q(w + 4), q(h + 3));
        sprite(F.rows, sx, y, ps, F.pal);
        const tw = Math.floor(t * 5) % 4, sp4 = (a, b) => { x.fillStyle = '#ffffff'; x.fillRect(a, b - 1, 1, 3); x.fillRect(a - 1, b, 3, 1); };
        if (tw === 0) sp4(q(sx + w / 2 + 1), q(y - h - 2)); else if (tw === 2) sp4(q(sx - w / 2 - 2), q(y - h / 2));
        f.box = [sx - w / 2 - 6, y - h - 6, sx + w / 2 + 6, y + 4];
        if (!resting && heroBox && f.z < 1.3 && f.z > .6 && Math.abs(sx - (heroBox[0] + heroBox[2]) / 2) < 13) {
          f.got = 1; burst(sx, y - h / 2, ['#ffd166', '#ffffff', '#fff3b0'], 18, 30);
          if (onFind) try { onFind({ what: FINDS[f.k].name, fx: sx / W, fy: (y - h) / CH }); } catch (e) { }
        }
      }
    }
    // fx, fy: where the tap landed across the canvas (0..1). Returns what was tapped.
    function tap(fx, fy) {
      const px = fx * W, py = fy * CH, t = nowT(), inBox = b => b && px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3];
      for (const f of finds) if (!f.got && inBox(f.box)) { finds = finds.filter(v => v !== f); burst(px, py, ['#ffd166', '#ffffff', '#fff3b0'], 18, 30); return { kind: 'find', what: FINDS[f.k].name }; }
      if (inBox(minBox)) { pet = { t }; hearts((minBox[0] + minBox[2]) / 2, minBox[1]); return { kind: 'pet' }; }
      if (inBox(heroBox)) { heroReact(false); return { kind: 'hero' }; }
      if (stopped) { stopped = false; return { kind: 'go' }; }
      if (py < HZ) {
        if (Zn.stars) { shoot = { x: px, y: py, vx: -70, vy: 30, life: .9 }; return { kind: 'star' }; }
        burst(px, py, ['#ffffff', 'rgba(255,255,255,.7)'], 12, 14); return { kind: 'sky' };
      }
      return { kind: '' };
    }
    const celebrate = () => heroReact(true);
    let pd = null, holdTimer = 0, suppress = false;
    canvas.addEventListener('pointerdown', e => {
      if (resting) return; pd = { x: e.clientX, y: e.clientY, t: performance.now(), mode: '' };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
      clearTimeout(holdTimer); holdTimer = setTimeout(() => { if (pd && !pd.mode) { pd.mode = 'hold'; sprint = true; stopped = false; } }, 320);
    });
    canvas.addEventListener('pointermove', e => {
      if (!pd) return; const dx = e.clientX - pd.x, dy = e.clientY - pd.y, r = canvas.getBoundingClientRect();
      if (!pd.mode && Math.abs(dy) > 26 && Math.abs(dy) > Math.abs(dx) * 1.3 && performance.now() - pd.t < 450) {
        clearTimeout(holdTimer); pd.mode = dy < 0 ? 'up' : 'down';
        if (dy < 0) { stopped = false; hopT = nowT(); } else { stopped = true; steerT = 0; nextLook = nowT() + 1.5; }
        return;
      }
      if (pd.mode === 'up' || pd.mode === 'down') return;
      if (pd.mode || Math.abs(dx) > 10) { clearTimeout(holdTimer); if (pd.mode !== 'hold') pd.mode = 'steer'; held = true; steerT = Math.max(-26, Math.min(26, (e.clientX - r.left) / r.width * W - CX)); }
    });
    const endPtr = () => { clearTimeout(holdTimer); if (!pd) return; if (pd.mode) suppress = true; sprint = false; held = false; steerT = 0; pd = null; };
    canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
    // a drag, swipe or hold is not a tap: swallow the click that follows it
    canvas.addEventListener('click', e => { if (suppress) { suppress = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    // keyboard on a PC: arrows steer, up jumps, down stops, shift sprints
    addEventListener('keydown', e => {
      if (!running || resting || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return;
      if (e.key === 'ArrowLeft') { held = true; steerT = -26; } else if (e.key === 'ArrowRight') { held = true; steerT = 26; }
      else if (e.key === 'ArrowUp') { stopped = false; hopT = nowT(); } else if (e.key === 'ArrowDown') { stopped = !stopped; if (stopped) nextLook = nowT() + 1.5; } else if (e.key === 'Shift') sprint = true; else return;
      e.preventDefault();
    });
    addEventListener('keyup', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { held = false; steerT = 0; } else if (e.key === 'Shift') sprint = false; });
    const setGait = g => { if (g) { if (g.pace != null) gait.pace = Math.max(0, Math.min(1, +g.pace)); if (g.bounce != null) gait.bounce = Math.max(0, Math.min(1, +g.bounce)); } };
    const setMount = id => { mount = MOUNTS.find(m => m.id === id) || MOUNTS[0]; dust = []; };
    const setFly = on => { flying = !!on; dust = []; };
    let onAnchor = null, lastA = [-1, -1];
    const setAnchor = fn => { onAnchor = fn; lastA = [-1, -1]; };
    const setMinion = id => { minion = MINIONS[id] ? id : ''; };
    const setRestInfo = fn => { onRestInfo = fn; if (resting) restInfo(); };
    const setLook = l => { look = Object.assign({ race: 'lala', job: 'drk' }, l || {}); embers = []; };
    const pause = () => { running = false; cancelAnimationFrame(raf); };
    const resume = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
    setZone('meadow');
    raf = requestAnimationFrame(loop);
    return { tap, celebrate, setGait, setOnFind: fn => { onFind = fn; }, isStopped: () => stopped, setZone, setMount, setFly, setLook, setMinion, setAnchor, setRest, setRestInfo, isResting: () => resting, pause, resume, ZONES, MOUNTS, zoneForLevel };
  };
  window.QuestScene.ZONES = ZONES;
  window.QuestScene.MOUNTS = MOUNTS;
  window.QuestScene.RACES = RACES;
  window.QuestScene.JOBS = JOBS;
  window.QuestScene.cheerSVG = cheerSVG;
  window.QuestScene.frontPx = frontPx;
  window.QuestScene.MINIONS = MINIONS;
  window.QuestScene.REST_ACTS = { campfire: 'Campfire', fish: 'Fishing', nap: 'Napping', read: 'Reading', cook: 'Cooking', garden: 'Gardening' };
  window.QuestScene.minionSVG = minionSVG;
  window.QuestScene.zoneForLevel = zoneForLevel;
})();
