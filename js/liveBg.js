/*
 * 살아 움직이는 창밖 풍경 (한강·서울숲)
 *   Stage.paintBackground 가 배경을 칠한 뒤 LiveBg.attach(node, bgId) 로 캔버스를 한 장 덮어 그림.
 *   - 한강:  구름이 바람 따라 흘러가고, 다리 위 열차가 지나가고, 강물만 줄마다 일렁이며 반짝임이 깜빡임
 *   - 서울숲: 나뭇잎이 바람에 흔들리고(프레임 4장), 창 앞 단풍 가지에서 단풍잎이 팔랑이며 떨어짐
 *   - 두 배경 모두: 까치가 25초마다 한 번, 멀리서 날아와 창턱에 앉았다가 다시 날아감
 *   움직일 부분은 assets/images 의 층 그림으로 미리 잘라 둠 (창 안쪽 영역 기준)
 *   그림이 없거나 캔버스를 못 쓰면 원래 정지 배경 그대로
 */
window.LiveBg = (function () {
  const D = {"win": [349, 64, 1395, 704], "sky": [64, 440, 886], "water": [442, 704], "spark": [[631, 474], [490, 552], [476, 511], [533, 523], [421, 523], [453, 532], [641, 505], [435, 495], [725, 458], [488, 566], [489, 473], [620, 446], [384, 450], [493, 496], [563, 558], [446, 496], [484, 499], [365, 526], [629, 484], [495, 557], [597, 493], [636, 483], [703, 500], [645, 491], [581, 487], [643, 509], [397, 510], [614, 511], [534, 566], [558, 493], [476, 563], [630, 471], [621, 454], [417, 527], [419, 512], [512, 451], [719, 461], [591, 530], [557, 517], [364, 478], [685, 505], [662, 450], [398, 482], [586, 468], [535, 568], [358, 508], [551, 500], [466, 526], [597, 530], [511, 476], [697, 502], [353, 503], [411, 472], [763, 460], [579, 495], [510, 580], [444, 497], [761, 459], [544, 505], [568, 457], [402, 478], [411, 515], [536, 502], [665, 454], [640, 475], [556, 474], [488, 461], [539, 446], [526, 526], [703, 458], [623, 504], [511, 486], [630, 504], [356, 484], [688, 485], [506, 559], [717, 460], [472, 505], [614, 506], [429, 497], [473, 455], [570, 512], [356, 525], [539, 456], [497, 534], [395, 542], [421, 536], [465, 447], [643, 465], [632, 497], [471, 548], [584, 494], [400, 510], [432, 540], [392, 488], [498, 499], [429, 514], [466, 455], [487, 480], [563, 493], [494, 559], [467, 494], [476, 513], [386, 508], [653, 466], [673, 496], [586, 527], [466, 528], [553, 506], [495, 446], [649, 501], [561, 491], [592, 497], [737, 477], [396, 504], [765, 464], [444, 506], [377, 541], [596, 485], [520, 449], [506, 496], [359, 470], [497, 554], [630, 468], [380, 457], [533, 460], [463, 538], [522, 549], [399, 516], [537, 447], [458, 530], [574, 485], [489, 515], [496, 508], [559, 472], [421, 528], [411, 491], [355, 531], [409, 521], [510, 534], [515, 569], [354, 476], [452, 491], [712, 510], [424, 525], [365, 451], [389, 536], [505, 547], [362, 500], [506, 556], [648, 487], [408, 507], [560, 491], [710, 469], [481, 497], [387, 482], [447, 535], [664, 486], [490, 503], [736, 449]], "leafCols": ["#803519", "#d08443", "#d28944", "#c67e43", "#d08444", "#dc954f", "#cc8247", "#bf7642", "#ebad64", "#e8a559", "#f9ce88", "#eb812a", "#b85116", "#ac652f", "#682c12", "#f7c480", "#7c3416", "#ee8834", "#fad292", "#b6040b", "#e68129", "#a95218", "#fcd493", "#620204", "#f48f35", "#f7862a", "#f9d394", "#cc180c", "#e7150c", "#981b1b", "#b92d0f", "#f83c12", "#90020f", "#af070d", "#bd090f", "#b81209", "#9c030f", "#e8220e", "#f57203", "#7b020e"], "train": [649, 397, 523, 8, 1300]};
  // 폰(터치 화면)에서는 가볍게: 덜 자주 그리고, 흐리게 깔리는 배경은 움직이지 않음 (흐림을 매번 다시 계산하면 무거움)
  const LITE = document.documentElement.classList.contains('lite');
  const FPS = LITE ? 10 : 15;
  const [X0, Y0, X1, Y1] = D.win;
  const WW = X1 - X0;
  const cache = {};

  function load(src) {
    if (!cache[src]) {
      cache[src] = new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }
    return cache[src];
  }

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // ---------- 한강 ----------
  function hangang(imgs) {
    const [base, tile, skyMask, waterTex, waterMask, train, trainPlate] = imgs;
    const [SY0, SY1, TW] = D.sky;
    const [WY0, WY1] = D.water;
    const [TX, TY, TRW, TRH, TEND] = D.train;
    const sky = makeCanvas(WW, SY1 - SY0);
    const sc = sky.getContext('2d');
    const water = makeCanvas(WW, WY1 - WY0);
    const wc = water.getContext('2d');
    return function draw(ctx, t) {
      ctx.drawImage(base, 0, 0);
      // 구름: 바람 따라 빨라졌다 느려졌다 하며 오른쪽으로 흘러감 (이음매 없이 반복)
      const drift = t * 24 + 60 * Math.sin(t * 0.33) + 18 * Math.sin(t * 0.9);
      const off = Math.floor(((drift % TW) + TW) % TW);
      sc.globalCompositeOperation = 'source-over';
      sc.clearRect(0, 0, WW, sky.height);
      for (let x = off - TW; x < WW; x += TW) sc.drawImage(tile, x, 0);
      sc.globalCompositeOperation = 'destination-in';
      sc.drawImage(skyMask, 0, 0);
      ctx.drawImage(sky, X0, SY0);
      // 열차: 다리 위를 왼쪽에서 오른쪽으로 지나감 (원래 자리는 뒤 건물로 메움)
      ctx.drawImage(trainPlate, TX, TY);
      const span = TEND - X0 + TRW;
      const tx = X0 - TRW + ((t * 55) % (span + 260)); // 다 지나가면 잠깐 쉬었다 다시
      ctx.save();
      ctx.beginPath();
      ctx.rect(X0, TY, TEND - X0, TRH);
      ctx.clip();
      ctx.drawImage(train, Math.round(tx), TY);
      ctx.restore();
      // 강물: 물만 줄마다 좌우로 일렁임 (다리·교각·배는 그대로)
      wc.globalCompositeOperation = 'source-over';
      wc.clearRect(0, 0, WW, water.height);
      for (let y = 0; y < water.height; y++) {
        // 잔물결(빠름) + 큰 물결(느림) + 강이 흐르는 쪽으로 밀려가는 너울. 아래(가까운 물)일수록 크게
        const near = 0.7 + 0.6 * (y / water.height);
        const dx = Math.round(near * (2.4 * Math.sin(y * 0.42 + t * 3.6) + 1.6 * Math.sin(y * 0.11 - t * 1.7) + 1.2 * Math.sin(y * 0.03 + t * 0.8)));
        wc.drawImage(waterTex, 0, y, WW, 1, dx, y, WW, 1);
        if (dx > 0) wc.drawImage(waterTex, 0, y, 1, 1, 0, y, dx, 1);
        if (dx < 0) wc.drawImage(waterTex, WW - 1, y, 1, 1, WW + dx, y, -dx, 1);
      }
      wc.globalCompositeOperation = 'destination-in';
      wc.drawImage(waterMask, 0, 0);
      ctx.drawImage(water, X0, WY0);
      // 물 위 반짝임
      D.spark.forEach(([x, y], i) => {
        const v = Math.sin(t * 3.1 + i * 1.73);
        if (v < 0.5) return;
        const a = (v - 0.5) / 0.5;
        const sx = x + Math.round(((t * 8 + i * 13) % 12) - 6); // 물결 따라 옆으로 미끄러짐
        ctx.fillStyle = `rgba(236, 232, 255, ${0.85 * a})`;
        ctx.fillRect(sx - 2, y, 5, 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        ctx.fillRect(sx, y, 1, 1);
      });
    };
  }

  // ---------- 서울숲 ----------
  // 나뭇잎만 바뀐 프레임 그림(GPT로 만든 것, 고정 부분은 원본으로 덮음)을 1→2→3→4 로 돌려 바람에 흔들리게.
  // 창 앞 단풍 가지·은행나무에서 단풍잎이 팔랑팔랑 돌며 떨어짐 (falling_leaves_sheet.png, 4칸×3줄)
  function seoulforest(imgs) {
    const [base, f2, f3, f4, sheet] = imgs;
    const frames = [null, f2, f3, f4];
    const FRAME_MS = 420;
    // 떨어지는 잎이 시작되는 곳: [x 범위, y 범위, 줄(0 빨강·1 주황·2 은행), 비율]
    const SOURCES = [
      { x: [360, 560], y: [170, 290], rows: [0, 1], w: 4 },   // 왼쪽 위 단풍 가지 (창 바로 앞)
      { x: [980, 1380], y: [170, 480], rows: [0, 1], w: 5 },  // 오른쪽 단풍 가지 (창 바로 앞)
      { x: [850, 1040], y: [340, 520], rows: [2], w: 2 },     // 가운데 큰 은행나무
    ];
    const pickSource = () => {
      const total = SOURCES.reduce((n, s) => n + s.w, 0);
      let r = Math.random() * total;
      for (const s of SOURCES) { r -= s.w; if (r <= 0) return s; }
      return SOURCES[0];
    };
    const rnd = (a, b) => a + Math.random() * (b - a);
    function spawn() {
      const src = pickSource();
      const near = src.rows[0] !== 2; // 창 앞 단풍 가지는 가까워서 크게
      return {
        x: rnd(src.x[0], src.x[1]),
        y: rnd(src.y[0], src.y[1]),
        row: src.rows[Math.floor(Math.random() * src.rows.length)],
        size: near ? rnd(62, 96) : rnd(30, 44),
        vy: near ? rnd(55, 85) : rnd(30, 45),
        sway: rnd(25, 55),
        ph: rnd(0, 6.28),
        spin: rnd(4, 7),
        flip: Math.random() < 0.5 ? -1 : 1,
        age: 0,
      };
    }
    const leaves = [];
    let nextSpawn = 0.4;
    let last = 0;
    const TUMBLE = [0, 1, 2, 3, 2, 1]; // 앞면 → 기울어짐 → 옆면 → 다시
    return function draw(ctx, t) {
      const dt = last ? Math.min(0.2, t - last) : 0;
      last = t;
      ctx.drawImage(base, 0, 0);
      const fi = Math.floor((t * 1000) / FRAME_MS) % 4;
      if (frames[fi]) ctx.drawImage(frames[fi], X0, Y0);

      // 낙엽
      nextSpawn -= dt;
      if (nextSpawn <= 0 && leaves.length < 6) { // 동시에 최대 6장
        leaves.push(spawn());
        nextSpawn = rnd(0.7, 1.8); // 새 잎이 떨어지는 간격 (초)
      }
      const wind = 18 + 14 * Math.sin(t * 0.4);
      ctx.save();
      ctx.beginPath();
      ctx.rect(X0, Y0, WW, Y1 - Y0);
      ctx.clip();
      for (let i = leaves.length - 1; i >= 0; i--) {
        const L = leaves[i];
        L.age += dt;
        L.y += L.vy * dt;
        L.x += (wind + Math.cos(L.age * 2.2 + L.ph) * L.sway) * dt;
        if (L.y > Y1 + 40 || L.x > X1 + 60) { leaves.splice(i, 1); continue; }
        const col = TUMBLE[Math.floor(L.age * L.spin + L.ph) % TUMBLE.length];
        ctx.save();
        ctx.translate(Math.round(L.x), Math.round(L.y));
        ctx.rotate(Math.sin(L.age * 1.6 + L.ph) * 0.6);
        ctx.scale(L.flip, 1);
        ctx.drawImage(sheet, col * 256, L.row * 256, 256, 256, -L.size / 2, -L.size / 2, L.size, L.size);
        ctx.restore();
      }
      ctx.restore();
    };
  }

  const KINDS = {
    hangang: { layers: ['sky', 'skyMask', 'water', 'waterMask', 'train', 'trainPlate'], make: hangang },
    seoulforest: { layers: ['f2', 'f3', 'f4', 'leafSheet'], make: seoulforest },
  };

  // ---------- 까치 ----------
  // 25초마다 한 번(그 안의 아무 때나): 멀리서 작게 날아와 점점 커지며 창턱에 내려앉고,
  // 잠깐 두리번거리다가 다시 멀리 날아감 (원근감: 멀수록 작고 높게)
  function magpie(sheet) {
    const CYCLE = 25;
    const T_IN = 3.6, T_SIT = 5.5, T_OUT = 2.8;
    const DUR = T_IN + T_SIT + T_OUT;
    const SILL = Y1 + 5;          // 창턱 윗면 (발이 닿는 높이)
    const FAR = 34, NEAR = 170;   // 멀 때·창턱에 앉았을 때 크기
    let cycle = -1;
    let f = null;
    let song = null;      // 새소리 (창가에 와 있는 동안만)
    let songCycle = -1;
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const lerp = (a, b, k) => a + (b - a) * k;
    function plan(c) {
      const fromLeft = Math.random() < 0.5;
      // '차 한 잔 하기' 버튼(가운데 아래)을 피해 창턱 왼쪽·오른쪽 중 한 곳에 앉음
      const landX = Math.random() < 0.5 ? 470 + Math.random() * 220 : 1060 + Math.random() * 230;
      return {
        start: c * CYCLE + 1.5 + Math.random() * (CYCLE - DUR - 2),
        dir: fromLeft ? 1 : -1,
        // 창틀 바깥(보이지 않는 곳)에서 출발해 창틀 뒤에서 나타나고, 떠날 때도 창틀 밖으로 나감
        sx: fromLeft ? X0 - FAR : X1 + FAR,
        sy: Y0 + 230 + Math.random() * 90,
        lx: landX,
        ex: Math.random() < 0.5 ? X0 - NEAR * 0.6 : X1 + NEAR * 0.6,
        ey: Y0 + 200 + Math.random() * 80,
        look: 1.6 + Math.random() * 2.5, // 앉아서 반대쪽을 돌아보는 때
      };
    }
    function sprite(ctx, frame, x, feetY, size, dir) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(feetY));
      if (dir < 0) ctx.scale(-1, 1);
      // 그림 칸(96) 안에서 발이 아래쪽 약 88px 지점
      ctx.drawImage(sheet, frame * 96, 0, 96, 96, -size / 2, -size * 0.92, size, size);
      ctx.restore();
    }
    drawBird.stop = () => { if (song) { song.stop(800); song = null; } };
    return drawBird;
    function drawBird(ctx, t) {
      const c = Math.floor(t / CYCLE);
      if (c !== cycle) { cycle = c; f = plan(c); }
      const lt = t - f.start;
      if (window.Sfx) {
        if (lt >= 0 && lt <= DUR && songCycle !== cycle) { songCycle = cycle; song = window.Sfx.play('birds'); }
        if (song && (lt > DUR - 1 || !ctx.canvas.isConnected)) { song.stop(1500); song = null; }
      }
      if (lt < 0 || lt > DUR) return;
      const flap = 4 + (Math.floor(t * 9) % 2);
      ctx.save();
      ctx.beginPath();
      ctx.rect(X0, Y0, WW, SILL + 4 - Y0); // 창 안쪽 + 창턱 위까지만 보임
      ctx.clip();
      if (lt < T_IN) {
        // 날아옴: 멀리(작게·높게) → 창턱(크게). 가까워질수록 빨라지고, 끝에 살짝 떠올랐다 내려앉음
        const k = ease(lt / T_IN);
        const size = FAR * Math.pow(NEAR / FAR, k);
        const x = lerp(f.sx, f.lx, k);
        const y = lerp(f.sy, SILL, k) - Math.sin(k * Math.PI) * 60 + Math.sin(t * 6) * 6 * (1 - k);
        sprite(ctx, flap, x, y, size, f.dir);
      } else if (lt < T_IN + T_SIT) {
        // 창턱에 앉아 있음: 그림자 + 톡톡 뛰며 두리번
        const st = lt - T_IN;
        const step = Math.floor(st / 0.7);
        const frame = [0, 0, 1, 0, 2, 0, 3, 0, 1, 0][step % 10];
        const hop = (st % 0.7) < 0.12 && step % 3 === 1 ? 6 : 0;
        const dir = st > f.look && st < f.look + 1.8 ? -f.dir : f.dir;
        ctx.fillStyle = 'rgba(40, 20, 8, 0.35)';
        ctx.beginPath();
        ctx.ellipse(f.lx, SILL, NEAR * 0.3, NEAR * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();
        sprite(ctx, frame, f.lx, SILL - hop, NEAR, dir);
      } else {
        // 다시 날아감: 위로 솟았다가 멀어지며 작아짐
        const k = ease((lt - T_IN - T_SIT) / T_OUT);
        const size = NEAR * Math.pow(FAR / NEAR, k);
        const x = lerp(f.lx, f.ex, k);
        const y = lerp(SILL, f.ey, Math.sqrt(k));
        sprite(ctx, flap, x, y, size, f.ex > f.lx ? 1 : -1);
      }
      ctx.restore();
    };
  }

  async function attach(node, bgId) {
    const kind = KINDS[bgId] || { layers: [], make: ([base]) => (ctx) => ctx.drawImage(base, 0, 0) };
    const L = (window.GAME.assets.live && window.GAME.assets.live[bgId]) || {};
    node.querySelectorAll(':scope > canvas.live-bg').forEach((c) => c.remove());
    // 폰: 흐리게 깔리는 배경은 정지 그림 그대로 (움직이면 흐림을 매 프레임 다시 계산해서 버벅임)
    if (LITE && (node.classList.contains('scene-blur-bg') || node.classList.contains('wardrobe-outro') || node.dataset.blurred)) return;
    if (!window.GAME.assets.bg[bgId]) return;
    const imgs = await Promise.all([window.GAME.assets.bg[bgId], ...kind.layers.map((k) => L[k])].map(load));
    if (imgs.some((i) => !i)) return; // 층 그림이 없으면 정지 배경 그대로
    const sheet = await load(window.GAME.assets.birdSheet);
    const canvas = makeCanvas(imgs[0].naturalWidth, imgs[0].naturalHeight);
    canvas.className = 'live-bg';
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const drawScene = kind.make(imgs);
    const drawBird = sheet && !node.dataset.noBird ? magpie(sheet) : () => {}; // data-no-bird 이면 까치 없음
    const draw = (c, t) => { drawScene(c, t); drawBird(c, t); };
    node.prepend(canvas);
    const t0 = performance.now();
    let prev = 0;
    let seen = false;
    function loop(now) {
      if (!canvas.isConnected) {
        if (seen || now - t0 > 5000) { if (drawBird.stop) drawBird.stop(); return; } // 화면에서 사라지면 멈춤
        requestAnimationFrame(loop);
        return;
      }
      if (!seen) {
        seen = true;
        if (getComputedStyle(node).position === 'static') node.style.position = 'relative';
      }
      if (now - prev >= 1000 / FPS) {
        prev = now;
        draw(ctx, (now - t0) / 1000);
      }
      requestAnimationFrame(loop);
    }
    draw(ctx, 0);
    requestAnimationFrame(loop);
  }

  return { attach };
})();
