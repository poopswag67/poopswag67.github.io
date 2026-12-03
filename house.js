/* Quest Log housing: a cosy cutaway room with furniture slots and decor that grows with real progress.
   Usage: const h = QuestHouse(canvas); h.update(model); h.pause(); h.resume();
   model = { style, slots: { slot: itemId }, growth: { books, dummy, plant, desk }, trophies: n, look, minion, minions: [ids] } */
(function () {
  const W = 200, H = 112, FLOOR = 76; // the furnished room is 200 wide; the canvas can be wider (CW) and the extra is plain wall and floor
  const STYLES = {
    cottage: { name: 'Cosy cottage', wall: '#d9c39a', wall2: '#cdb487', wains: '#8a5a2e', floor: '#9a6a3a', floor2: '#86592f', beam: '#5a3a20' },
    manor: { name: 'Eorzean manor', wall: '#c9ced9', wall2: '#bcc3d0', wains: '#2f3f6b', floor: '#6b5a4a', floor2: '#5d4e40', beam: '#d9b86a' },
    grove: { name: 'Moonlit grove', wall: '#3d3a6b', wall2: '#36335f', wains: '#2a6b6b', floor: '#4a4060', floor2: '#40375a', beam: '#9adbd0' },
    tavern: { name: 'Tavern', wall: '#7a4a2e', wall2: '#6e4229', wains: '#3b2416', floor: '#5a3a24', floor2: '#4e321f', beam: '#2a1a10' }
  };
  // Everything that can sit in a slot. price: Gil; ach: earned by an achievement instead; grow: decor that grows by itself.
  const SLOTS = { bed: 'Bed', table: 'Table', rug: 'Rug', light: 'Lighting', window: 'Window', wall: 'Wall art', corner: 'Corner', shelf: 'Shelf', desk: 'Desk', plant: 'Plant' };
  const CATALOG = {
    straw_bed: { slot: 'bed', name: 'Straw bed', price: 0 },
    quilt_bed: { slot: 'bed', name: 'Patchwork quilt bed', price: 300 },
    canopy_bed: { slot: 'bed', name: 'Canopy bed', price: 900 },
    rough_table: { slot: 'table', name: 'Rough-hewn table', price: 0 },
    round_table: { slot: 'table', name: 'Round oak table', price: 250 },
    feast_table: { slot: 'table', name: 'Feast table', price: 700 },
    woven_rug: { slot: 'rug', name: 'Woven rug', price: 150 },
    grand_rug: { slot: 'rug', name: 'Grand carpet', price: 400 },
    moon_rug: { slot: 'rug', name: 'Moon-silver rug', ach: 'fs25' },
    candle: { slot: 'light', name: 'Candle', price: 0 },
    lantern: { slot: 'light', name: 'Iron lantern', price: 200 },
    chandelier: { slot: 'light', name: 'Crystal chandelier', price: 800 },
    plain_window: { slot: 'window', name: 'Plain window', price: 0 },
    arched_window: { slot: 'window', name: 'Arched window', price: 300 },
    stained_window: { slot: 'window', name: 'Stained glass window', price: 900 },
    painting: { slot: 'wall', name: 'Landscape painting', price: 200 },
    tapestry: { slot: 'wall', name: 'Hunting tapestry', price: 450 },
    raid_banner: { slot: 'wall', name: 'Raid banner', ach: 'b10' },
    dummy: { slot: 'corner', name: 'Training dummy', price: 0, grow: 'dummy' },
    armour_stand: { slot: 'corner', name: 'Armour stand', price: 350 },
    bookshelf: { slot: 'shelf', name: 'Bookshelf', price: 0, grow: 'books' },
    writing_desk: { slot: 'desk', name: 'Writing desk', price: 0, grow: 'desk' },
    houseplant: { slot: 'plant', name: 'Houseplant', price: 0, grow: 'plant' }
  };
  const DEFAULT_SLOTS = { bed: 'straw_bed', table: 'rough_table', rug: '', light: 'candle', window: 'plain_window', wall: '', corner: 'dummy', shelf: 'bookshelf', desk: 'writing_desk', plant: 'houseplant' };

  const VISITORS = {
    bird: { name: 'Pip the postbird', rows: ['...bbbb...', '..bbbbbb..', '.bbwbbwbb.', '.bbkbbkbb.', 'bbbbyybbbb', 'bbbbbbbbbb', 'sbbbbbbbbs', 'ssbbbbbbss', '.ssbbbbss.', '..bbbbbb..', '...o..o...'], pal: { b: '#7fb2ff', w: '#ffffff', k: '#1d1530', y: '#ffb347', s: '#8a5a2b', o: '#ff9a3c' } },
    knight: { name: 'Sir Biscuit, a very small knight', rows: ['...gggg...', '..gggggg..', '..gkggkg..', '..gggggg..', '...ssss...', '.bbbbbbbb.', 'gbbyybbbbg', 'gbbyybbbbg', '.bbbbbbbb.', '..ll..ll..', '..kk..kk..'], pal: { g: '#a9b2c4', k: '#1d1530', s: '#f2c7a5', b: '#2f3f6b', y: '#e8b931', l: '#3b3f4f' } },
    cat: { name: 'Mochi, a wandering cat merchant', rows: ['.o......o.', '.oo....oo.', '.oooooooo.', '.okooookoo', '.oooppooo.', 'ggoooooo..', 'ggocccco..', 'ggocccco..', 'gg.oooo...', '...o..o...'], pal: { o: '#e0913f', k: '#1d1530', p: '#ff9aa8', c: '#f6e3c3', g: '#4f8f45' } },
    gardener: { name: 'Old Fennel the gardener', rows: ['.hhhhhhhh.', 'hhhhhhhhhh', '...ssss...', '...kssk...', '...ssss...', '..gggggg..', '.sggggggs.', '..gggggg..', '..gggggg..', '..bb..bb..', '..kk..kk..'], pal: { h: '#e8c35a', s: '#f2c7a5', k: '#1d1530', g: '#5f8f4a', b: '#6b4a2b' } }
  };
  window.QuestHouse = function (canvas) {
    const x = canvas.getContext('2d'); let CW = W, OX = 0; const K = 3, q = v => Math.round(v * K) / K; canvas.width = W * K; canvas.height = H * K; x.imageSmoothingEnabled = false;
    let lastInput = performance.now(); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { lastInput = performance.now(); }, { passive: true }));
    let M = { style: 'cottage', slots: DEFAULT_SLOTS, growth: {}, trophies: 0, look: {}, minion: '', minions: [] };
    let running = true, raf = 0, last = 0, t0 = performance.now(), heroX = 90, heroDir = 1, heroWait = 0, mnX = 140, mnDir = -1;
    let act = null, mnAct = null, ball = null, vis = null, fxp = [], nowT = 0, heroBox = null, minBox = null;
    let cow = { x: 140, dir: -1, state: 'graze', until: 3, moo: -9, box: null };
    const R = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(q(a), q(b), w, h); };
    const item = s => M.slots && M.slots[s];

    function room(st) {
      const L = -OX, w = CW;
      R(L, 0, w, FLOOR, st.wall);
      for (let i = L - ((L % 8) + 8) % 8; i < L + w; i += 8) R(i, 6, 4, FLOOR - 22, st.wall2);
      R(L, FLOOR - 16, w, 16, st.wains); R(L, FLOOR - 17, w, 1, 'rgba(255,255,255,.18)');
      R(L, 0, w, 6, st.beam); R(L, 6, w, 1, 'rgba(0,0,0,.25)');
      for (let i = L - ((L % 40) + 40) % 40; i < L + w; i += 40) R(i, 0, 3, 6, 'rgba(0,0,0,.18)');
      R(L, FLOOR, w, H - FLOOR, st.floor);
      for (let r = FLOOR + 6; r < H; r += 7) R(L, r, w, 1, st.floor2);
      for (let i = 0; i < 12 + Math.round(OX / 8); i++) R(L + (i * 37 + (i % 2) * 15) % w, FLOOR + 1 + (i % 5) * 7, 1, 6, st.floor2);
      R(L, FLOOR, w, 1, 'rgba(0,0,0,.3)');
    }
    function windowAt(t) {
      const id = item('window'), wx = 82, wy = 14, ww = 30, wh = 28;
      const sky = (() => { const h = new Date().getHours(); return h >= 20 || h < 6 ? ['#1e2550', '#2e3870'] : h >= 17 ? ['#e08a5a', '#f5c07a'] : ['#8fd0ff', '#c9ecff']; })();
      if (id === 'arched_window') { R(wx - 2, wy - 6, ww + 4, wh + 8, '#5a3a20'); R(wx, wy - 4, ww, wh + 4, sky[0]); R(wx + 4, wy - 6, ww - 8, 2, '#5a3a20'); R(wx, wy + wh / 2, ww, wh / 2, sky[1]); }
      else if (id === 'stained_window') { R(wx - 2, wy - 2, ww + 4, wh + 4, '#3b2a1a'); const c = ['#d94a4a', '#4a8fd0', '#e8b931', '#5fae6a', '#9a6ad0']; for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) R(wx + a * 6, wy + b * 7, 6, 7, c[(a + b * 2) % 5]); for (let a = 1; a < 5; a++) R(wx + a * 6, wy, 1, wh, '#3b2a1a'); for (let b = 1; b < 4; b++) R(wx, wy + b * 7, ww, 1, '#3b2a1a'); x.fillStyle = 'rgba(255,240,200,.08)'; x.fillRect(wx - 10, FLOOR, ww + 20, 20); return; }
      else { R(wx - 2, wy - 2, ww + 4, wh + 4, '#5a3a20'); R(wx, wy, ww, wh, sky[0]); R(wx, wy + wh / 2, ww, wh / 2, sky[1]); }
      R(wx + ww / 2, wy - (id === 'arched_window' ? 4 : 0), 1, wh + (id === 'arched_window' ? 4 : 0), '#5a3a20'); R(wx, wy + wh / 2, ww, 1, '#5a3a20');
      R(wx + 3, wy + 3, 6, 2, '#ffffff'); R(wx - 4, wy + wh + 2, ww + 8, 2, '#7a4a24');
      if (M.fx && M.fx.curtains) { const c = M.style === 'grove' ? '#2a6b6b' : M.style === 'manor' ? '#2f3f6b' : '#8e2a2a'; R(wx - 6, wy - 8, ww + 12, 2, '#5a3a20'); R(wx - 4, wy - 6, ww / 2 + 3, wh + 8, c); R(wx + ww / 2 + 1, wy - 6, ww / 2 + 3, wh + 8, c); for (let i = 0; i < 6; i++) R(wx - 2 + i * 6, wy - 6, 1, wh + 8, 'rgba(0,0,0,.18)'); return; }
      x.fillStyle = 'rgba(255,250,220,.07)'; x.fillRect(wx - 6, FLOOR, ww + 12, 24);
    }
    function wallArt(t) {
      const id = item('wall'), ax = 146;
      if (id === 'painting') { R(ax - 2, 14, 30, 22, '#b8862f'); R(ax, 16, 26, 18, '#8fd0ff'); R(ax, 26, 26, 8, '#62b04f'); R(ax + 4, 22, 8, 4, '#7ab566'); R(ax + 18, 18, 4, 4, '#fff3b0'); }
      else if (id === 'tapestry') { R(ax - 2, 10, 30, 2, '#5a3a20'); R(ax, 12, 26, 30, '#8e2a2a'); R(ax + 2, 14, 22, 26, '#a8432f'); R(ax + 9, 20, 8, 10, '#e8b931'); R(ax + 11, 18, 4, 14, '#e8b931'); for (let i = 0; i < 6; i++) R(ax + 1 + i * 4, 42, 2, 3, '#e8b931'); }
      else if (id === 'raid_banner') { R(ax + 12, 8, 2, 40, '#5a3a20'); R(ax + 2, 10, 22, 28, '#2f3f6b'); R(ax + 2, 38, 11, 6, '#2f3f6b'); R(ax + 13, 38, 11, 4, '#2f3f6b'); R(ax + 8, 16, 10, 12, '#d9b86a'); R(ax + 12, 14, 2, 18, '#d9b86a'); }
    }
    function light(t) {
      const id = item('light'), fl = Math.floor(t * 6) % 2; if (M.fx && M.fx.lightOff && id !== 'candle') { if (id === 'chandelier') { R(99, 6, 1, 6, '#3b3f4f'); R(88, 12, 24, 2, '#d9b86a'); } else if (id === 'lantern') { R(99, 6, 1, 8, '#3b3f4f'); R(95, 14, 9, 10, '#3b3f4f'); R(96, 15, 7, 8, '#4a4a5a'); } return; }
      if (id === 'chandelier') { R(99, 6, 1, 6, '#3b3f4f'); R(88, 12, 24, 2, '#d9b86a'); for (let i = 0; i < 5; i++) { R(89 + i * 5, 9, 1, 3, '#f3ede2'); R(89 + i * 5, 7 + fl, 1, 2, '#ffd27a'); R(89 + i * 5, 14, 1, 3, '#bfe8ff'); } x.fillStyle = 'rgba(255,220,150,.10)'; x.fillRect(60, 6, 80, 70); }
      else if (id === 'lantern') { R(99, 6, 1, 8, '#3b3f4f'); R(95, 14, 9, 10, '#3b3f4f'); R(96, 15, 7, 8, fl ? '#ffd27a' : '#ffbf4d'); x.fillStyle = 'rgba(255,200,120,.09)'; x.fillRect(70, 10, 60, 60); }
    }
    function candle(t, cx, cy) { if (M.fx && M.fx.lightOff) { R(cx, cy - 4, 2, 4, '#f3ede2'); R(cx, cy - 5, 1, 1, '#3b2a1a'); return; } const fl = Math.floor(t * 7) % 2; R(cx, cy - 4, 2, 4, '#f3ede2'); R(cx, cy - 6 - fl, 2, 2, '#ffd27a'); R(cx, cy - 7 - fl, 1, 1, '#fff3c4'); x.fillStyle = 'rgba(255,200,120,.12)'; x.fillRect(cx - 10, cy - 16, 22, 18); }
    function shelf() {
      const sx = 4, top = 26, books = Math.min(24, M.growth.books | 0);
      R(sx, top, 30, FLOOR - top + 4, '#6b4a2b'); R(sx + 2, top + 2, 26, FLOOR - top - 2, '#4a3220');
      const cols = ['#8e2a2a', '#2f3f6b', '#3f7f4a', '#b8862f', '#6a3f8e', '#2a6b6b'];
      for (let s = 0; s < 3; s++) {
        const by = top + 2 + s * 16; R(sx + 2, by + 14, 26, 2, '#6b4a2b');
        for (let b = 0; b < 8; b++) { const n = s * 8 + b; if (n >= books) break; const h = 9 + ((n * 7) % 4); R(sx + 3 + b * 3, by + 14 - h, 3, h, cols[(n * 5) % cols.length]); R(sx + 3 + b * 3, by + 16 - h, 3, 1, 'rgba(255,255,255,.25)'); }
      }
    }
    function corner(t) {
      const id = item('corner'), cx = 44;
      if (id === 'armour_stand') {
        const f = window.QuestScene && QuestScene.JOBS ? QuestScene.JOBS[(M.look && M.look.job) || 'drk'] : null, p = f ? f.pal : {}, main = p.a || p.c || '#8c96a8', hi = p.A || p.C || '#d3d9e4';
        R(cx + 5, 34, 2, FLOOR - 34, '#5a3a20'); R(cx, FLOOR - 2, 12, 3, '#5a3a20'); R(cx + 1, 38, 10, 14, main); R(cx + 2, 40, 2, 4, hi); R(cx + 8, 40, 2, 4, hi); R(cx - 1, 38, 2, 6, main); R(cx + 11, 38, 2, 6, main); R(cx + 3, 30, 6, 7, main);
        return;
      }
      const lvl = Math.min(4, M.growth.dummy | 0);
      R(cx + 5, 44, 2, FLOOR - 44, '#7a4a24'); R(cx, FLOOR - 2, 12, 3, '#5a3a20');
      R(cx + 1, 44, 10, 16, '#c9a46a'); R(cx - 3, 46, 18, 3, '#c9a46a'); R(cx + 3, 36, 6, 7, '#c9a46a');
      R(cx + 1, 50, 10, 1, '#8a6a3a'); R(cx + 1, 55, 10, 1, '#8a6a3a');
      const marks = [[cx + 3, 47, 3, 1], [cx + 6, 52, 1, 3], [cx + 2, 57, 4, 1], [cx + 4, 38, 2, 1], [cx + 8, 48, 1, 4], [cx - 2, 47, 2, 1], [cx + 9, 57, 2, 1], [cx + 5, 41, 1, 1]];
      for (let i = 0; i < lvl * 2; i++) { const [a, b, w, h] = marks[i]; R(a, b, w, h, '#6b4a2b'); }
      if (lvl >= 3) { R(cx + 4, 58, 4, 2, '#c9a46a'); R(cx + 5, 60, 2, 3, '#e8d8b0'); }
      if (lvl >= 4) { R(cx + 9, 36, 2, 2, '#d94a4a'); }
    }
    function desk(t) {
      const dx = 60, lvl = Math.min(4, M.growth.desk | 0);
      R(dx, FLOOR - 16, 22, 3, '#7a4a24'); R(dx + 1, FLOOR - 13, 2, 13, '#6b4a2b'); R(dx + 19, FLOOR - 13, 2, 13, '#6b4a2b'); R(dx + 1, FLOOR - 13, 20, 5, '#6b4a2b');
      R(dx + 23, FLOOR - 14, 2, 14, '#6b4a2b'); R(dx + 22, FLOOR - 8, 6, 2, '#7a4a24');
      R(dx + 3, FLOOR - 18, 6, 2, '#f3ede2'); R(dx + 16, FLOOR - 20, 1, 4, '#3b2a1a'); R(dx + 15, FLOOR - 17, 3, 1, '#2f3f6b');
      if (lvl >= 1) { R(dx + 3, FLOOR - 20, 6, 2, '#ece4cf'); }
      if (lvl >= 2) { R(dx + 3, FLOOR - 23, 6, 3, '#f3ede2'); R(dx + 10, FLOOR - 18, 4, 2, '#e8b931'); }
      if (lvl >= 3) { R(dx + 10, FLOOR - 21, 4, 3, '#e8b931'); R(dx + 18, FLOOR - 19, 3, 3, '#8e2a2a'); }
      if (lvl >= 4) { R(dx + 3, FLOOR - 27, 6, 4, '#ece4cf'); R(dx + 10, FLOOR - 24, 4, 3, '#ffd27a'); }
      if (item('light') === 'candle') candle(t, dx + 12, FLOOR - 16);
    }
    function table() {
      const id = item('table'), tx = 100;
      if (id === 'round_table') { R(tx, FLOOR - 12, 24, 3, '#9a6a3a'); R(tx + 2, FLOOR - 13, 20, 1, '#b07a44'); R(tx + 11, FLOOR - 9, 2, 9, '#7a4a24'); R(tx + 6, FLOOR - 1, 12, 2, '#7a4a24'); R(tx + 4, FLOOR - 15, 4, 3, '#f3ede2'); R(tx + 15, FLOOR - 16, 3, 4, '#d94a4a'); }
      else if (id === 'feast_table') { R(tx - 6, FLOOR - 12, 36, 3, '#7a4a24'); R(tx - 6, FLOOR - 9, 36, 2, '#8e2a2a'); R(tx - 4, FLOOR - 7, 2, 7, '#5a3a20'); R(tx + 26, FLOOR - 7, 2, 7, '#5a3a20'); R(tx, FLOOR - 16, 6, 4, '#c9773a'); R(tx + 10, FLOOR - 15, 5, 3, '#e8b931'); R(tx + 19, FLOOR - 17, 3, 5, '#5fae6a'); R(tx + 24, FLOOR - 15, 3, 3, '#ff7a2a'); }
      else { R(tx, FLOOR - 11, 22, 3, '#8a5a2b'); R(tx + 1, FLOOR - 8, 2, 8, '#6b4a2b'); R(tx + 19, FLOOR - 8, 2, 8, '#6b4a2b'); R(tx + 6, FLOOR - 14, 4, 3, '#c9a46a'); }
    }
    function rug() {
      const id = item('rug'), rx = 72, ry = FLOOR + 14;
      if (id === 'woven_rug') { R(rx, ry, 64, 10, '#b8862f'); for (let i = 0; i < 8; i++) R(rx + 2 + i * 8, ry + 2, 4, 6, '#8e2a2a'); R(rx, ry, 64, 1, '#d9b86a'); R(rx, ry + 9, 64, 1, '#d9b86a'); }
      else if (id === 'grand_rug') { R(rx - 6, ry - 2, 76, 14, '#2f3f6b'); R(rx - 3, ry, 70, 10, '#8e2a2a'); R(rx + 24, ry + 2, 16, 6, '#d9b86a'); R(rx + 28, ry + 3, 8, 4, '#2f3f6b'); }
      else if (id === 'moon_rug') { R(rx, ry, 64, 10, '#3d3a6b'); for (let i = 0; i < 10; i++) R(rx + 3 + i * 6, ry + 2 + (i % 3) * 2, 1, 1, '#dfe6ff'); R(rx + 28, ry + 2, 8, 6, '#c9d2ff'); R(rx + 31, ry + 2, 5, 5, '#3d3a6b'); }
    }
    function plant(t) {
      const lvl = Math.min(4, M.growth.plant | 0), px = 128, sway = Math.floor(t * 1.5) % 2;
      R(px, FLOOR - 8, 10, 8, '#a8543a'); R(px - 1, FLOOR - 9, 12, 2, '#c2664a');
      const leaves = [[4, 3], [2, 5], [7, 6], [3, 9], [6, 11], [4, 14], [1, 13], [8, 16], [5, 19]];
      R(px + 4, FLOOR - 10 - lvl * 4, 2, lvl * 4 + 2, '#3f8f3a');
      for (let i = 0; i < Math.min(leaves.length, 2 + lvl * 2); i++) { const [a, b] = leaves[i]; R(px + a - 2 + (b > 8 ? sway : 0), FLOOR - 9 - b, 4, 2, i % 2 ? '#62b34f' : '#4e9a3e'); }
      if (lvl >= 4) { R(px + 3, FLOOR - 31, 4, 3, '#ff7aa8'); R(px + 4, FLOOR - 30, 2, 1, '#ffe066'); }
    }
    function bed() {
      const id = item('bed'), bx = 150;
      if (id === 'canopy_bed') { R(bx - 2, FLOOR - 40, 2, 40, '#5a3a20'); R(bx + 44, FLOOR - 40, 2, 40, '#5a3a20'); R(bx - 2, FLOOR - 42, 48, 3, '#5a3a20'); R(bx, FLOOR - 39, 44, 6, '#8e2a2a'); R(bx, FLOOR - 33, 4, 20, '#a8432f'); R(bx + 40, FLOOR - 33, 4, 20, '#a8432f'); }
      R(bx, FLOOR - 12, 44, 8, '#6b4a2b'); R(bx, FLOOR - 4, 3, 4, '#5a3a20'); R(bx + 41, FLOOR - 4, 3, 4, '#5a3a20'); R(bx - 1, FLOOR - 22, 4, 18, '#6b4a2b');
      if (id === 'quilt_bed' || id === 'canopy_bed') { const c = ['#d94a4a', '#e8b931', '#4a8fd0', '#5fae6a']; for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) R(bx + 10 + i * 4, FLOOR - 17 + j * 3, 4, 3, c[(i + j) % 4]); R(bx + 3, FLOOR - 17, 8, 5, '#f3ede2'); }
      else { R(bx + 3, FLOOR - 16, 40, 4, '#d8c49c'); R(bx + 3, FLOOR - 17, 8, 4, '#f3ede2'); R(bx + 14, FLOOR - 15, 28, 3, '#a8836a'); }
    }
    function trophies() {
      const n = Math.min(8, M.trophies | 0); if (!n) return;
      for (let i = 0; i < n; i++) { const a = 40 + (i % 4) * 9, b = 12 + Math.floor(i / 4) * 10; R(a, b, 7, 8, '#6b4a2b'); R(a + 1, b + 1, 5, 6, i % 3 === 0 ? '#e8b931' : i % 3 === 1 ? '#c8cfdb' : '#c2774a'); R(a + 3, b + 2, 1, 3, '#6b4a2b'); }
    }
    function minionBeds() {
      const list = (M.minions || []).slice(0, 6);
      list.forEach((id, i) => { const a = 6 + i * 11, b = H - 7; R(a, b, 10, 4, ['#8e2a2a', '#2f3f6b', '#5fae6a', '#b8862f', '#6a3f8e', '#2a6b6b'][i % 6]); R(a + 1, b - 1, 8, 1, '#f3ede2'); });
    }
    // ---- interactions ----
    const EMO = { '!': ['..x..', '..x..', '..x..', '.....', '..x..'], note: ['..xx.', '..x.x', '..x..', 'xxx..', 'xx...'], dots: ['.....', '.....', '.....', '.....', 'x.x.x'], heart: ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'], z: ['xxxx.', '...x.', '..x..', '.x...', 'xxxx.'] };
    function bubble(cx, ty, g) {
      const m = EMO[g] || EMO['!'], bx = Math.round(cx - 5), by = Math.round(ty - 12);
      R(bx - 1, by - 1, 11, 11, '#1d1530'); R(bx, by, 9, 9, '#ffffff'); R(bx + 3, by + 9, 2, 2, '#ffffff');
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (m[r][c] === 'x') R(bx + 2 + c, by + 2 + r, 1, 1, g === 'heart' ? '#e0456a' : '#1d1530');
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spark = (px, py, cols, n, sp, g) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rnd(sp * .4, sp); fxp.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (g ? sp * .3 : 0), life: rnd(.4, .9), c: cols[i % cols.length], g: g || 0 }); } };
    const heartUp = (px, py) => { for (let i = 0; i < 3; i++) fxp.push({ x: px + rnd(-4, 4), y: py, vx: rnd(-3, 3), vy: rnd(-16, -9), life: rnd(.8, 1.2), heart: 1 }); };
    // where the hero walks to, how long they stay, and what they say
    const ACTS = { wave: [null, 1.8, 'note'], desk: [62, 4, 'dots'], bed: [150, 5, 'z'], dummy: [58, 3.2, '!'], read: [36, 4.5, 'dots'], cuppa: [104, 4, 'heart'], admire: [146, 2.6, '!'], water: [112, 3.2, 'note'], trophy: [46, 3, 'heart'], brush: [null, 3.2, 'heart'] };
    function startAct(kind) { const A = ACTS[kind] || ACTS.wave; act = { kind, x: kind === 'brush' ? Math.max(40, cow.x - 30) : A[0] == null ? heroX : A[0], dur: A[1], emo: A[2], at: null }; heroWait = 0; }
    function hero(t, dt) {
      if (!window.QuestScene || !QuestScene.frontPx) return;
      const f = QuestScene.frontPx(M.look || {}, false), ps = 2;
      let jump = 0, moving = false;
      if (act) {
        const dx = act.x - heroX;
        if (act.at == null) { if (Math.abs(dx) > 1) { heroX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 32); moving = true; } else act.at = t; }
        if (act.at != null) { const k = t - act.at; if (k > act.dur) { act = null; heroWait = 1.5; } else if (act.kind === 'wave' && k < .5) jump = -Math.round(Math.sin(k / .5 * Math.PI) * 7); }
      } else {
        const lo = M.area === 'back' ? 30 : 72, hi = M.area === 'back' ? 66 : 118;
        if (heroX > hi + 1 || heroX < lo - 1) { heroDir = heroX > hi ? -1 : 1; heroX += heroDir * dt * 18; moving = true; heroWait = 0; }
        else if (heroWait > 0) heroWait -= dt;
        else { heroX += heroDir * dt * 10; moving = true; if (heroX >= hi) { heroDir = -1; heroWait = 2 + Math.random() * 3; } else if (heroX <= lo) { heroDir = 1; heroWait = 2 + Math.random() * 3; } }
      }
      const doing = act && act.at != null ? act.kind : '', k = doing ? t - act.at : 0;
      const jit = doing === 'dummy' ? (Math.floor(t * 8) % 2 ? 1 : -1) : 0;
      // stepping walk: 4 poses (left foot up, pass, right foot up, pass) at the chosen pace, with a gentle bob
      const G = M.gait || { pace: .4, bounce: .5 }, wph = moving ? (t * (5 + G.pace * 5) / 4) % 1 : 0, wpose = moving ? Math.floor(wph * 4) % 4 : -1;
      const wbob = moving ? -q(Math.abs(Math.sin(wph * 2 * Math.PI)) * (.5 + G.bounce * 1.5)) : 0;
      const hy = FLOOR + 20 - f.rows * ps + wbob + jump, legTop = f.rows - f.legs;
      heroBox = [heroX - 2, hy - 4, heroX + 30, FLOOR + 22];
      if (doing === 'bed') {
        // tucked in: just the head on the pillow, with the quilt pulled up
        for (const [a, b, c] of f.px) if (b < 12) R(150 + a, FLOOR - 28 + b, 1, 1, c);
        R(149, FLOOR - 17, 22, 5, item('bed') === 'straw_bed' ? '#a8836a' : '#4a8fd0');
        if (Math.floor(t * 2) % 2) bubble(166, FLOOR - 26, 'z');
        heroBox = [146, FLOOR - 32, 196, FLOOR];
        return;
      }
      R(heroX - 2, FLOOR + 19, 30, 3, 'rgba(0,0,0,.18)');
      for (const [a, b, c] of f.px) {
        let dy = 0;
        if (b >= legTop && wpose >= 0) { const left = a <= 6; if ((wpose === 0 && left) || (wpose === 2 && !left)) dy = -1; }
        R(heroX + a * ps + jit, hy + (b + dy) * ps, ps, ps, c);
      }
      if (doing === 'read') { R(heroX + 8, hy + 20, 12, 7, '#8e2a2a'); R(heroX + 9, hy + 21, 5, 5, '#f3ede2'); R(heroX + 14, hy + 21, 5, 5, '#f3ede2'); }
      if (doing === 'cuppa') { R(heroX + 18, hy + 22, 5, 5, '#f3ede2'); R(heroX + 23, hy + 23, 2, 2, '#f3ede2'); if (Math.random() < .3 * dt * 14) fxp.push({ x: heroX + 20 + rnd(-1, 2), y: hy + 20, vx: rnd(-2, 2), vy: rnd(-10, -6), life: .8, c: 'rgba(255,255,255,.6)' }); }
      if (doing === 'desk' && Math.random() < .4 * dt * 14) fxp.push({ x: 72 + rnd(0, 8), y: FLOOR - 20, vx: rnd(-6, 6), vy: rnd(-8, -2), life: .5, c: '#2f3f6b' });
      if (doing === 'dummy' && Math.floor(t * 4) % 2 && Math.random() < .5 * dt * 14) spark(50, 48, ['#ffd166', '#ffffff'], 4, 18);
      if (doing === 'water' && Math.random() < .6 * dt * 14) fxp.push({ x: 132 + rnd(-2, 4), y: FLOOR - 34, vx: rnd(-2, 2), vy: rnd(10, 18), life: .6, c: '#8fd0ff', g: 30 });
      if (doing === 'trophy' && Math.random() < .3 * dt * 14) spark(rnd(42, 72), rnd(14, 28), ['#ffffff', '#ffd166'], 2, 6);
      if (doing === 'brush') { R(heroX + 24, hy + 18, 6, 3, '#8a5a2e'); R(heroX + 24, hy + 21, 6, 1, '#e8d8b0'); if (Math.random() < .35 * dt * 14) spark(cow.x + 20, 76, ['#ffffff', '#fff3b0'], 2, 10); if (Math.random() < .06 * dt * 14) heartUp(cow.x + 20, 66); }
      if (doing && k < (doing === 'wave' ? 1.6 : act.dur - .3) && (doing !== 'dummy' || k < 1.2)) bubble(heroX + 14, hy - 2, act.emo);
    }
    function visitor(t, dt) {
      if (!vis) return;
      const V = VISITORS[vis.k] || VISITORS.bird, ps = 2, edge = CW - OX + 4;
      if (vis.state === 'in') { vis.x -= dt * 16; if (vis.x <= 176) { vis.x = 176; vis.state = 'wait'; } }
      if (vis.state === 'out') { vis.x += dt * 20; if (vis.x > edge + 4) { vis = null; return; } }
      const by = FLOOR + 21 - V.rows.length * ps + (vis.state !== 'wait' ? Math.floor(t * 6) % 2 : 0);
      R(vis.x, FLOOR + 19, 20, 3, 'rgba(0,0,0,.18)');
      for (let r = 0; r < V.rows.length; r++) for (let c = 0; c < V.rows[r].length; c++) { const col = V.pal[V.rows[r][c]]; if (col) R(vis.x + c * ps, by + r * ps, ps, ps, col); }
      if (vis.state === 'wait' && !vis.talked && Math.floor(t * 2) % 2) bubble(vis.x + 10, by - 1, '!');
      vis.box = [vis.x - 4, by - 14, vis.x + 24, FLOOR + 22];
    }
    function letter(t) {
      if (!M.letter) return;
      const ly = FLOOR + 12 + (Math.floor(t * 2) % 2);
      R(18, ly, 12, 8, '#f3ede2'); R(18, ly, 12, 1, '#d8c49c'); for (let i = 0; i < 6; i++) { R(18 + i, ly + 1 + i * .6, 1, 1, '#d8c49c'); R(29 - i, ly + 1 + i * .6, 1, 1, '#d8c49c'); } R(23, ly + 4, 2, 2, '#d94a4a');
      if (Math.floor(t * 2) % 2) bubble(24, ly - 1, '!');
    }
    // ---- out back: the yard behind the cottage, with a cow ----
    function skyCols() { const h = new Date().getHours(); return h >= 20 || h < 6 ? ['#1e2550', '#2a3466', '#3a4680', 1] : h >= 17 ? ['#d9784e', '#ec9a66', '#f5c08a', 0] : ['#7ec8f0', '#a3d9f5', '#c9ecff', 0]; }
    function cowSprite(t, graze, walk) {
      // a very round, friendly farm cow facing right: ball body, ball head, tiny nub legs
      const out = new Map(), put = (a, b, c) => out.set(a + ',' + b, [a, b, c]);
      const C = { k: '#2a2a30', w: '#fbfbf7', s: '#e3e5ec', p: '#f7b6c0', n: '#cf7083', e: '#1d1530', h: '#f1e6c6', b: '#ffb6c6', r: '#d64545', y: '#f2c230', g: '#55555e' };
      const g = graze ? 2 : 0, blink = Math.floor(t * 1.3) % 9 === 0;
      const ell = (cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) fn(x, y); };
      // tiny nub legs peeking out under the body
      const lift = walk ? Math.floor(t * 6) % 2 : 0;
      [[3, lift], [5, 1 - lift], [9, 1 - lift], [11, lift]].forEach(([lx, up]) => { put(lx, 12, C.w); put(lx, 13 - up, C.g); });
      put(7, 13, C.p);
      // little tail
      const sw = Math.floor(t * 2) % 3 === 0 ? 1 : 0;
      put(0, 6, C.k); put(-1, 7, C.k); put(-1 - sw, 8, C.k); put(-1 - sw, 9, C.k); put(-2 - sw, 9, C.k);
      // round body with round patches and a soft shadow underneath
      ell(7, 8, 6.6, 4.6, (x, y) => { const spot = (x - 4) ** 2 + (y - 7) ** 2 <= 5.5 || (x - 10) ** 2 + (y - 10) ** 2 <= 3.2 || (x - 9) ** 2 + (y - 4.6) ** 2 <= 1.3; put(x, y, spot ? C.k : y >= 12 ? C.s : C.w); });
      // big round head
      ell(16, 5 + g, 4.7, 4.4, (x, y) => put(x, y, C.w));
      ell(13.6, 2.2 + g, 1.9, 1.6, (x, y) => put(x, y, C.k));
      put(11, 3 + g, C.k); put(11, 4 + g, C.p); put(21, 3 + g, C.w); put(21, 4 + g, C.p);
      put(14, 0 + g, C.h); put(18, 0 + g, C.h);
      if (blink) { put(14, 5 + g, C.e); put(18, 5 + g, C.e); } else { put(14, 4 + g, C.e); put(14, 5 + g, C.e); put(18, 4 + g, C.e); put(18, 5 + g, C.e); }
      put(13, 6 + g, C.b); put(19, 6 + g, C.b);
      ell(16, 7.6 + g, 2.9, 1.4, (x, y) => put(x, y, C.p)); put(15, 7 + g, C.n); put(17, 7 + g, C.n);
      for (let x = 14; x <= 18; x++) put(x, 10 + Math.min(g, 1), C.r); put(16, 11 + Math.min(g, 1), C.y);
      if (M.cow && M.cow.hearts >= 10) [[13, 0, '#ff7aa8'], [14, -1, '#ffe066'], [15, -1, '#ff7aa8'], [16, -1, '#8fd0ff'], [17, -1, '#ff7aa8'], [18, -1, '#ffe066'], [19, 0, '#ff7aa8']].forEach(([a, b, c]) => put(a, b + g, c));
      return [...out.values()];
    }
    const MOO = { M: ['x...x', 'xx.xx', 'x.x.x', 'x...x', 'x...x'], O: ['.xxx.', 'x...x', 'x...x', 'x...x', '.xxx.'] };
    function mooBubble(cx, ty) {
      const bx = Math.round(cx - 10), by = Math.round(ty - 12);
      R(bx - 1, by - 1, 21, 11, '#1d1530'); R(bx, by, 19, 9, '#ffffff'); R(bx + 4, by + 9, 2, 2, '#ffffff');
      ['M', 'O', 'O'].forEach((ch, i) => { const m = MOO[ch]; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (m[r][c] === 'x') R(bx + 2 + i * 5 + (i ? 0 : 0) + c - (i ? 1 : 0) * 0, by + 2 + r, 1, 1, '#1d1530'); });
    }
    function drawCow(t, dt) {
      const ps = 2, baseY = 92, busy = act && act.kind === 'brush';
      if (!busy && t > cow.until) {
        if (cow.state === 'walk' || Math.random() < .4) { cow.state = Math.random() < .5 ? 'graze' : 'look'; cow.until = t + rnd(3, 7); }
        else { cow.state = 'walk'; cow.until = t + rnd(2, 4); if (Math.random() < .5) cow.dir *= -1; }
      }
      if (t - cow.moo < 1.6) cow.state = 'look';
      if (cow.state === 'walk' && !busy) { cow.x += cow.dir * dt * 7; if (cow.x < 112) { cow.x = 112; cow.dir = 1; } if (cow.x > 150) { cow.x = 150; cow.dir = -1; } }
      const px = cowSprite(t, cow.state === 'graze' && !busy, cow.state === 'walk' && !busy), top = baseY - 14 * ps, flip = cow.dir < 0;
      R(cow.x + 2, baseY - 1, 36, 3, 'rgba(0,0,0,.16)');
      for (const [a, b, c] of px) R(cow.x + (flip ? 20 - a : a) * ps, top + b * ps, ps, ps, c);
      cow.box = [cow.x - 4, top - 8, cow.x + 46, baseY + 2];
      if (t - cow.moo < 1.4) mooBubble(cow.x + (flip ? 6 : 34), top - 2);
    }
    function backyard(t, dt) {
      const L = -OX, w = CW, sk = skyCols(), night = sk[3];
      R(L, 0, w, 18, sk[0]); R(L, 18, w, 16, sk[1]); R(L, 34, w, 26, sk[2]);
      if (night) { for (let i = 0; i < 26; i++) if ((i + Math.floor(t * 2)) % 7) R(L + (i * 53) % w, (i * 29) % 34, 1, 1, '#ffffff'); R(168, 8, 7, 7, '#f3e9ff'); R(170, 7, 6, 6, sk[0]); }
      else { const sx = 170, sy = 12; R(sx - 3, sy - 3, 7, 7, '#fff3b0'); R(sx - 4, sy - 2, 9, 5, '#fff3b0'); R(sx - 2, sy - 4, 5, 9, '#fff3b0'); for (let i = 0; i < 3; i++) { const c = ((i * 61 + t * 2) % (w + 30)) + L - 15; R(c, 8 + i * 7, 14, 2, 'rgba(255,255,255,.85)'); R(c + 3, 7 + i * 7, 8, 1, 'rgba(255,255,255,.85)'); } }
      for (let xp = L; xp < L + w; xp++) { const hy = Math.round(6 + 4 * Math.sin(xp * .045) + 2 * Math.sin(xp * .13)); R(xp, 58 - hy, 1, hy, night ? '#2f4a3a' : '#8cc46e'); }
      R(L, 58, w, H - 58, night ? '#2f5a34' : '#62b04f');
      for (let i = 0; i < 40 + OX; i++) { const gx = L + (i * 37 + (i % 3) * 11) % w, gy = 62 + (i * 13) % 46; R(gx, gy, 1, 2, night ? '#28502c' : '#4e9a3e'); R(gx + 2, gy + 1, 1, 1, night ? '#28502c' : '#4e9a3e'); }
      for (let i = 0; i < 10; i++) { const fx2 = 40 + (i * 29) % 150, fy2 = 74 + (i * 17) % 30; R(fx2, fy2, 1, 1, ['#ffe066', '#ffffff', '#ff9ab8'][i % 3]); }
      // fence
      for (let x2 = 38; x2 < L + w; x2 += 18) { R(x2, 50, 3, 18, '#8a5a2e'); R(x2, 50, 3, 1, '#a8743a'); }
      R(38, 54, L + w - 38, 2, '#a8743a'); R(38, 61, L + w - 38, 2, '#a8743a');
      // barn on the right
      R(166, 22, 48, 46, '#b8402f'); for (let i = 0; i < 6; i++) R(166, 26 + i * 7, 48, 1, '#9c3427');
      for (let r = 0; r < 12; r++) R(162 + r, 22 - r, 56 - r * 2, 1, '#7a2a20');
      R(174, 40, 20, 28, '#efe6cc'); R(176, 42, 16, 26, '#9c3427'); for (let i = 0; i < 16; i++) { R(176 + i, 42 + Math.round(i * 1.6), 1, 1, '#efe6cc'); R(191 - i, 42 + Math.round(i * 1.6), 1, 1, '#efe6cc'); }
      // hay bales and a water trough
      R(150, 60, 16, 10, '#e8c35a'); R(150, 60, 16, 1, '#f5d98a'); R(150, 64, 16, 1, '#c9a43e'); R(156, 60, 1, 10, '#c9a43e');
      R(52, 70, 24, 7, '#7a4a24'); R(54, 70, 20, 2, night ? '#3a5a8a' : '#4a8fd0'); R(54, 77, 3, 3, '#6b4a2b'); R(71, 77, 3, 3, '#6b4a2b');
      // back of the cottage, with the back door
      const st = STYLES[M.style] || STYLES.cottage;
      R(L, 14, 38 - L, 56, st.wall); for (let y = 18; y < 70; y += 6) R(L, y, 38 - L, 1, st.wall2);
      R(L, 8, 44 - L, 6, st.beam); R(36, 14, 2, 56, st.beam);
      R(12, 40, 16, 30, '#7a4a24'); R(13, 41, 14, 28, '#8a5a2e'); R(24, 55, 2, 2, '#e8b931');
      R(4, 24, 10, 10, '#5a3a20'); R(5, 25, 8, 8, night ? '#ffd27a' : sk[2]); R(9, 25, 1, 8, '#5a3a20');
      for (let i = 0; i < 4; i++) R(14 + i * 9, 72 + i * 6, 6, 3, '#b8b8bd');
      drawCow(t, dt);
    }
    function fx(t, dt) {
      fxp = fxp.filter(p => (p.life -= dt) > 0);
      for (const p of fxp) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.heart) { const a = Math.round(p.x), b = Math.round(p.y), c = 'rgba(255,110,150,' + Math.min(1, p.life * 1.5).toFixed(2) + ')'; R(a, b, 1, 1, c); R(a + 2, b, 1, 1, c); R(a, b + 1, 3, 1, c); R(a + 1, b + 2, 1, 1, c); }
        else R(p.x, p.y, 1, 1, p.c); }
    }
    function minion(t, dt) {
      const MN = window.QuestScene && QuestScene.MINIONS && QuestScene.MINIONS[M.minion]; if (!MN) return;
      const ps = 2, h = MN.rows.length, w = MN.rows[0].length;
      let hop = MN.float ? q(Math.sin(t * 2) * 2) - 6 : -q(Math.abs(Math.sin(t * 5)) * 2), sleep = false;
      if (mnAct && t - mnAct.t > mnAct.dur) mnAct = null;
      if (mnAct && mnAct.kind === 'ball' && ball) {
        ball.vy += 140 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; if (ball.y > FLOOR + 18) { ball.y = FLOOR + 18; ball.vy *= -.6; ball.vx *= .85; }
        if (ball.x < 4 || ball.x > 194) ball.vx *= -1;
        R(ball.x - 1, ball.y - 3, 4, 4, '#e05a4f'); R(ball.x, ball.y - 3, 1, 1, '#ffffff');
        const dx = ball.x - (mnX + w); mnX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 34);
        if (Math.abs(dx) < 3 && Math.abs(ball.vx) < 6 && Math.random() < .03 * dt * 14) { ball.vx = rnd(-60, 60); ball.vy = -60; heartUp(mnX + w, FLOOR + 6); }
      } else if (mnAct && (mnAct.kind === 'curl' || mnAct.kind === 'roll')) {
        const dx = mnAct.x - mnX; if (Math.abs(dx) > 1) mnX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 26);
        else if (mnAct.kind === 'curl') { sleep = true; hop = 0; if (Math.floor(t * 2) % 2) bubble(mnX + w, FLOOR + 6, 'z'); }
        else { hop = -q(Math.abs(Math.sin(t * 8)) * 4); if (Math.random() < .08 * dt * 14) heartUp(mnX + w, FLOOR + 8); }
      } else { ball = null; if (mnX < 130) mnDir = 1; else if (mnX > 170) mnDir = -1; mnX += mnDir * dt * 6; }
      const top = FLOOR + 22 - h * ps + hop + (sleep ? 4 : 0); minBox = [mnX - 4, top - 6, mnX + w * ps + 4, FLOOR + 24];
      for (let r = sleep ? 1 : 0; r < h; r++) for (let c = 0; c < MN.rows[r].length; c++) { const col = MN.pal[MN.rows[r][c]]; if (col) R(mnX + c * ps, top + r * ps, ps, ps, col); }
    }
    function draw(now) {
      const dt = Math.min(.2, Math.max(0, (now - last) / 1000)); last = now; const t = (now - t0) / 1000;
      const st = STYLES[M.style] || STYLES.cottage;
      x.setTransform(K, 0, 0, K, OX * K, 0);
      if (M.area === 'back') { backyard(t, dt); minBox = null; minion(t, dt); hero(t, dt); if (skyCols()[3]) { x.fillStyle = 'rgba(12,10,34,.28)'; x.fillRect(-OX, 0, CW, H); } fx(t, dt); nowT = t; return; }
      room(st); windowAt(t); wallArt(t); trophies(); light(t); shelf(); corner(t); desk(t); plant(t); bed(); table(); rug(); minionBeds();
      letter(t); minBox = null; minion(t, dt); hero(t, dt); visitor(t, dt);
      if (M.fx && M.fx.lightOff) { x.fillStyle = 'rgba(12,10,34,.45)'; x.fillRect(-OX, 0, CW, H); }
      fx(t, dt); nowT = t;
    }
    function loop(now) {
      if (!running) return;
      const gap = (window.questSaver || now - lastInput > 60000) ? 32 : 0;
      if (!gap || now - last >= gap - 2) { try { draw(now); } catch (e) { if (window.console) console.error('QuestHouse', e); } }
      raf = requestAnimationFrame(loop);
    }
    last = performance.now() - 200; raf = requestAnimationFrame(loop);
    // where each piece of furniture sits in the room, for tapping (room coordinates; smallest first)
    const HITS = [
      ['light', 90, 4, 20, 10], ['window', 78, 12, 38, 34], ['wall', 142, 6, 34, 44], ['trophies', 38, 10, 38, 22],
      ['plant', 124, 36, 18, 41], ['candle', 68, 48, 10, 14], ['desk', 58, 46, 32, 31], ['corner', 38, 32, 20, 45], ['table', 92, 58, 40, 19],
      ['shelf', 2, 24, 34, 57], ['bed', 146, 30, 52, 47], ['rug', 62, 84, 84, 22]
    ];
    return {
      // fit the canvas to a box: at least the 200-wide room, wider boxes get extra wall either side
      fit(bw, bh) {
        const nw = Math.max(W, Math.min(320, Math.round(H * bw / Math.max(1, bh))));
        if (nw !== CW || canvas.width !== nw * K) { CW = nw; OX = (CW - W) >> 1; canvas.width = CW * K; canvas.height = H * K; x.imageSmoothingEnabled = false; last = performance.now() - 200; }
        return CW / H;
      },
      // fx, fy: 0..1 across the canvas; returns the slot (or 'trophies') under that point
      hit(fx, fy) {
        if (M.area === 'back') return '';
        const px = fx * CW - OX, py = fy * H;
        for (const [id, a, b, w, h] of HITS) if (px >= a && px <= a + w && py >= b && py <= b + h) { if (id === 'light' && !(item('light') === 'chandelier' || item('light') === 'lantern')) continue; if (id === 'candle') { if (item('light') === 'candle') return 'light'; continue; } return id; }
        if (item('light') === 'candle' && px >= 68 && px <= 78 && py >= 48 && py <= 62) return 'light';
        if (px >= 58 && px <= 90 && py >= 40 && py <= 77) return 'desk';
        return '';
      },
      // tap: returns 'hero', 'minion', 'visitor', 'letter' or '' (then the page checks furniture)
      tap(fx, fy) {
        const px = fx * CW - OX, py = fy * H, inb = b => b && px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3];
        if (M.area === 'back') {
          if (inb(cow.box)) { cow.moo = nowT; heartUp(cow.x + 20, 64); return 'cow'; }
          if (M.minion && inb(minBox)) { this.minionPlay(Math.random() < .6 ? 'ball' : 'roll'); return 'minion'; }
          if (inb(heroBox)) { startAct('wave'); return 'hero'; }
          return '';
        }
        if (vis && vis.state === 'wait' && inb(vis.box)) return 'visitor';
        if (M.letter && px >= 12 && px <= 36 && py >= FLOOR + 2 && py <= FLOOR + 24) return 'letter';
        if (M.minion && inb(minBox)) { const opts = ['ball', 'ball', 'roll']; if ((M.minions || []).includes(M.minion)) opts.push('curl'); this.minionPlay(opts[Math.floor(Math.random() * opts.length)]); return 'minion'; }
        if (inb(heroBox)) { const opts = ['wave', 'desk', 'bed', 'wave']; opts.push(item('corner') === 'dummy' ? 'dummy' : 'admire'); startAct(opts[Math.floor(Math.random() * opts.length)]); return 'hero'; }
        return '';
      },
      minionPlay(kind) {
        if (!M.minion) return; const i = (M.minions || []).indexOf(M.minion);
        if (kind === 'ball') { ball = { x: mnX + 4, y: FLOOR + 10, vx: rnd(-70, 70) || 40, vy: -70 }; mnAct = { kind, t: nowT, dur: 5 }; }
        else if (kind === 'curl' && i >= 0) mnAct = { kind, t: nowT, dur: 6, x: 6 + i * 11 - 2 };
        else mnAct = { kind: 'roll', t: nowT, dur: 4, x: 96 };
        heartUp(mnX + 8, FLOOR + 8);
      },
      // furniture "Use" actions
      use(slot) {
        const map = { plant: 'water', shelf: 'read', corner: item('corner') === 'dummy' ? 'dummy' : 'admire', desk: 'desk', bed: 'bed', table: 'cuppa', wall: 'admire', trophies: 'trophy' };
        if (slot === 'rug') { if (M.minion) this.minionPlay('roll'); else startAct('wave'); return; }
        if (map[slot]) startAct(map[slot]);
      },
      brush() { startAct('brush'); cow.state = 'look'; cow.until = nowT + 4; },
      visitorLeave() { if (vis) { vis.talked = true; vis.state = 'out'; } },
      update(m) { M = Object.assign({}, M, m || {});
        if (m && m.visitor && !m.visitor.talked && !vis) vis = { k: m.visitor.k, x: CW - OX + 4, state: 'in' }; M.slots = Object.assign({}, DEFAULT_SLOTS, (m && m.slots) || {}); },
      pause() { running = false; cancelAnimationFrame(raf); },
      resume() { if (running) return; running = true; last = performance.now() - 200; raf = requestAnimationFrame(loop); }
    };
  };
  window.QuestHouse.STYLES = STYLES;
  window.QuestHouse.SLOTS = SLOTS;
  window.QuestHouse.CATALOG = CATALOG;
  window.QuestHouse.DEFAULT_SLOTS = DEFAULT_SLOTS;
  window.QuestHouse.VISITORS = VISITORS;
})();
