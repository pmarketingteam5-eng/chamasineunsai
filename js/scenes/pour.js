/*
 * S5 따르기
 *   - 주전자를 꾹 누르고 있으면 기울어지며 찻잔에 차가 흘러 들어감
 *   - 손을 떼면 주전자가 바로 섬. 잔이 90% 차면 저절로 멈춤 (넘치지 않음)
 *   - 찻물줄기와 잔 속 찻물은 픽셀 캔버스에 그려 픽셀 그림처럼 보이게 함
 */
window.Scenes = window.Scenes || {};

window.Scenes.pour = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, hasImage, toast } = window.Stage;
  const L = G.pour;
  const T = G.timing;

  const tea = G.teas.find((t) => t.id === window.Save.get('selectedTea')) || G.teas[0];
  const pal = makePalette(tea.color);

  const root = el('div', 'pour-scene');

  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  root.appendChild(el('div', 'brew-dim'));

  // 탁자
  const table = el('div', 'brew-table');
  place(table, L.table);
  root.appendChild(table);
  hasImage(G.assets.teaTable).then((ok) => {
    if (ok) table.style.backgroundImage = `url("${G.assets.teaTable}")`;
    else table.remove();
  });

  // 찻잔 + 잔 속 찻물 (찻잔 원본 220×160 크기 캔버스를 같은 배율로 키움 → 픽셀이 딱 맞음)
  const cupScale = L.cup.w / 220;
  const cup = el('div', 'pour-cup');
  place(cup, L.cup);
  paintSprite(cup, G.assets.cupFront);
  root.appendChild(cup);

  const liquid = document.createElement('canvas');
  liquid.className = 'pour-liquid';
  liquid.width = 220;
  liquid.height = 160;
  place(liquid, L.cup);
  root.appendChild(liquid);
  const lctx = liquid.getContext('2d');

  // 찻잔 위로 피어오르는 김
  const steam = el('div', 'pour-cup-steam');
  Object.assign(steam.style, {
    left: `${L.cup.x + L.cupInner.cx * cupScale - 60}px`,
    top: `${L.cup.y + L.cupInner.cy * cupScale - 150}px`,
  });
  for (let i = 0; i < 3; i++) {
    const puff = el('div', 'brew-steam-puff');
    puff.style.animationDelay = `${i * 1.3}s`;
    steam.appendChild(puff);
  }
  root.appendChild(steam);

  // 찻물줄기 캔버스 (1/4 크기 → 4배)
  const PX = L.pixel;
  const stream = document.createElement('canvas');
  stream.className = 'pour-stream';
  stream.width = Math.ceil(G.width / PX);
  stream.height = Math.ceil(G.height / PX);
  root.appendChild(stream);
  const sctx = stream.getContext('2d');

  // 주전자 (손에 들고 있는 모습, 꾹 누르면 기울어짐)
  const pot = el('div', 'pour-pot');
  place(pot, L.pot);
  pot.style.transformOrigin = `${L.potPivot.x}px ${L.potPivot.y}px`;
  paintSprite(pot, G.assets.teapotSide);
  root.appendChild(pot);

  // 누르는 영역: 화면 전체 (주전자를 정확히 못 눌러도 됨)
  const hit = el('div', 'pour-hit');
  root.appendChild(hit);

  const hint = el('div', 'first-hint pour-hint', G.text.pourHint);
  root.appendChild(hint);

  // ----- 상태 -----
  let fill = 0;          // 0 ~ L.maxFill (0.9)
  let pourSound = null;  // 따르는 소리
  let tilt = 0;          // 0 ~ 1 (기울어진 정도)
  let pressing = false;
  let done = false;
  let destroyed = false;
  let last = performance.now();
  let streamHead = 0;    // 물줄기가 내려온 정도 0~1
  let streamTail = 0;    // 끊길 때 뒤쪽이 따라 내려가는 정도
  const drops = [];
  let dropAcc = 0;
  let hintShown = false;

  function press(e) {
    if (done || destroyed) return;
    pressing = true;
    hideHint();
    if (e && e.pointerId != null && hit.setPointerCapture) hit.setPointerCapture(e.pointerId);
  }
  function release() {
    pressing = false;
  }
  hit.addEventListener('pointerdown', press);
  hit.addEventListener('pointerup', release);
  hit.addEventListener('pointercancel', release);
  hit.addEventListener('pointerleave', release);
  const onKeyDown = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); press(); } };
  const onKeyUp = (e) => { if (e.code === 'Space' || e.code === 'Enter') release(); };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  function frame(now) {
    if (destroyed) return;
    const dt = Math.min(50, now - last);
    last = now;

    // 기울기: 누르는 동안 기울고, 떼면 바로 섬
    const target = pressing && !done ? 1 : 0;
    const speed = dt / (target ? T.potTilt : T.potUntilt);
    tilt = target ? Math.min(1, tilt + speed) : Math.max(0, tilt - speed);
    const eased = tilt * tilt * (3 - 2 * tilt);
    pot.style.transform = `rotate(${L.tiltDeg * eased}deg)`;

    // 충분히 기울었을 때만 차가 나옴
    const flowing = tilt > 0.85 && pressing && !done;
    // 차가 흐르는 동안만 따르는 소리 (반복), 멈추면 살짝 줄이며 끔
    if (flowing && !pourSound) pourSound = window.Sfx.play('teaPour', { loop: true, focus: true });
    else if (!flowing && pourSound) { pourSound.stop(60); pourSound = null; } // 손을 떼면 바로 끊김
    if (flowing) {
      streamTail = 0;
      streamHead = Math.min(1, streamHead + dt / T.teaStreamIn);
      if (streamHead >= 1) fill = Math.min(L.maxFill, fill + (dt / T.pourFill) * L.maxFill);
      if (fill >= L.maxFill) finish();
    } else if (streamHead > 0) {
      streamTail = Math.min(1, streamTail + dt / T.teaStreamOut);
      if (streamTail >= 1) { streamHead = 0; streamTail = 0; }
    }

    drawLiquid(now);
    drawStream(now, dt, eased);
    steam.style.opacity = String(Math.min(1, fill / 0.4));

    requestAnimationFrame(frame);
  }

  // ----- 잔 속 찻물 (찻잔 원본 픽셀 크기로 그림) -----
  function drawLiquid(now) {
    lctx.clearRect(0, 0, 220, 160);
    if (fill <= 0.01) return;
    const I = L.cupInner;
    const f = fill / L.maxFill; // 0~1
    // 찻물 표면: 적을 땐 깊고 좁게, 찰수록 테두리에 가깝고 넓게
    const cy = I.cy + (1 - f) * I.depth;
    const rx = I.rx * (0.62 + 0.33 * f);
    const ry = I.ry * (0.55 + 0.35 * f);
    lctx.save();
    lctx.beginPath();
    lctx.ellipse(I.cx, I.cy, I.rx, I.ry, 0, 0, Math.PI * 2);
    lctx.clip();
    lctx.fillStyle = pal.dark;
    lctx.beginPath();
    lctx.ellipse(I.cx, cy, rx, ry, 0, 0, Math.PI * 2);
    lctx.fill();
    lctx.fillStyle = pal.base;
    lctx.beginPath();
    lctx.ellipse(I.cx, cy + 1, rx - 2, ry - 2, 0, 0, Math.PI * 2);
    lctx.fill();
    // 반짝임 (천천히 흔들림)
    const sway = Math.round(Math.sin(now / 600) * 2);
    lctx.fillStyle = pal.light;
    lctx.fillRect(Math.round(I.cx - rx * 0.45) + sway, Math.round(cy - ry * 0.35), Math.round(rx * 0.35), 2);
    lctx.fillStyle = pal.shine;
    lctx.fillRect(Math.round(I.cx - rx * 0.4) + sway, Math.round(cy - ry * 0.35), Math.round(rx * 0.12), 2);
    // 물줄기가 떨어지는 자리 물결
    if (streamHead >= 1 && streamTail === 0) {
      const r = (now % 400) / 400;
      lctx.strokeStyle = pal.light;
      lctx.lineWidth = 1;
      lctx.beginPath();
      lctx.ellipse(I.cx + L.landOffset, cy, 4 + r * 14, 1 + r * 4, 0, 0, Math.PI * 2);
      lctx.stroke();
    }
    lctx.restore();
    crisp(lctx, 220, 160);
  }

  // ----- 찻물줄기 -----
  function spoutTip(eased) {
    const r = (L.tiltDeg * eased * Math.PI) / 180;
    const vx = L.spoutTip.x - L.potPivot.x;
    const vy = L.spoutTip.y - L.potPivot.y;
    return {
      x: L.pot.x + L.potPivot.x + vx * Math.cos(r) - vy * Math.sin(r),
      y: L.pot.y + L.potPivot.y + vx * Math.sin(r) + vy * Math.cos(r),
    };
  }

  function drawStream(now, dt, eased) {
    sctx.clearRect(0, 0, stream.width, stream.height);
    const I = L.cupInner;
    const f = fill / L.maxFill;
    const endX = L.cup.x + (I.cx + L.landOffset) * cupScale;
    const endY = L.cup.y + (I.cy + (1 - f) * I.depth) * cupScale;

    if (streamHead > 0) {
      const tip = spoutTip(eased);
      const ctrlX = tip.x - (tip.x - endX) * 0.8;
      const ctrlY = tip.y - 6;
      const curve = (t) => {
        const u = 1 - t;
        return {
          x: u * u * tip.x + 2 * u * t * ctrlX + t * t * endX,
          y: u * u * tip.y + 2 * u * t * ctrlY + t * t * endY,
        };
      };
      const seg = (from, to, width, color) => {
        if (to <= from) return;
        sctx.strokeStyle = color;
        sctx.lineWidth = width / PX;
        sctx.lineCap = 'round';
        sctx.beginPath();
        for (let s = 0; s <= 30; s++) {
          const p = curve(from + ((to - from) * s) / 30);
          if (s === 0) sctx.moveTo(p.x / PX, p.y / PX);
          else sctx.lineTo(p.x / PX, p.y / PX);
        }
        sctx.stroke();
      };
      const wob = Math.sin(now / 80) * 2;
      seg(streamTail, streamHead, 16 + wob, pal.dark);
      seg(streamTail, streamHead, 10 + wob, pal.base);
      const flow = (now / 380) % 1;
      for (let k = 0; k < 3; k++) {
        const a = (flow + k / 3) % 1;
        if (a >= streamTail && a <= streamHead) seg(a, Math.min(streamHead, a + 0.08), 4, pal.light);
      }
      // 튀는 방울
      if (streamHead >= 1 && streamTail === 0) {
        dropAcc += dt;
        while (dropAcc > 90) {
          dropAcc -= 90;
          drops.push({ x: endX, y: endY, vx: (Math.random() - 0.5) * 0.25, vy: -0.2 - Math.random() * 0.2, life: 0 });
        }
      }
    }
    for (let n = drops.length - 1; n >= 0; n--) {
      const d = drops[n];
      d.life += dt;
      d.vy += 0.0016 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.life > 500 || d.y > endY + 8) { drops.splice(n, 1); continue; }
      sctx.fillStyle = pal.light;
      sctx.fillRect(Math.round(d.x / PX), Math.round(d.y / PX), 1, 1);
    }
    crisp(sctx, stream.width, stream.height);
  }

  // 반투명 가장자리를 없애 픽셀처럼 또렷하게
  function crisp(ctx, w, h) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    let any = false;
    for (let q = 3; q < d.length; q += 4) {
      if (d[q] === 0) continue;
      any = true;
      d[q] = d[q] < 110 ? 0 : 255;
    }
    if (any) ctx.putImageData(img, 0, 0);
  }

  async function finish() {
    if (done) return;
    done = true;
    pressing = false;
    window.Save.set('pouredTea', tea.id);
    await wait(T.potUntilt + T.teaStreamOut + 300);
    if (destroyed) return;
    hideHint();

    // S6 자리로 자연스럽게: 주전자는 오른쪽 위로 치우고,
    // 탁자·찻잔(찻물·김 포함)은 S6 위치(화면 정중앙)로 미끄러지듯 옮김
    const ms = T.toDrinkMove;
    const ease = 'cubic-bezier(0.45, 0, 0.25, 1)';
    pot.style.transition = `translate ${ms * 0.8}ms ${ease}, opacity ${ms * 0.6}ms ease`;
    pot.style.translate = '260px -80px';
    pot.style.opacity = '0';
    const D = G.drink;
    const tdx = D.table.x - L.table.x;
    const tdy = D.table.y - L.table.y;
    const cdx = D.cup.x - L.cup.x;
    const cdy = D.cup.y - L.cup.y;
    [[table, tdx, tdy], [cup, cdx, cdy], [liquid, cdx, cdy], [steam, cdx, cdy]].forEach(([node, dx, dy]) => {
      node.style.transition = `translate ${ms}ms ${ease}`;
      node.style.translate = `${dx}px ${dy}px`;
    });
    await wait(ms);
    if (destroyed) return;
    // 자리가 같으니 짧게 겹쳐 바꾸면 이어져 보임
    window.Stage.go(() => window.Scenes.drink(), { fade: T.toDrinkFade });
  }

  function hideHint() {
    if (!hintShown) return;
    hintShown = false;
    hint.classList.remove('visible');
  }

  // ----- 색: 고른 차 색으로 진한·기본·밝은·반짝임 4가지 -----
  function makePalette(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const mix = (t, k) => `rgb(${c.map((v) => Math.round(v * (1 - k) + t * k)).join(', ')})`;
    return { dark: mix(40, 0.35), base: mix(0, 0), light: mix(255, 0.4), shine: mix(255, 0.8) };
  }

  function paintSprite(node, src) {
    hasImage(src).then((ok) => {
      if (ok) node.style.backgroundImage = `url("${src}")`;
      else node.classList.add('placeholder-sprite');
    });
  }

  function place(node, rect) {
    Object.assign(node.style, {
      position: 'absolute',
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
    });
  }

  function start() {
    last = performance.now();
    requestAnimationFrame(frame);
    setTimeout(() => {
      if (destroyed || done || pressing) return;
      hint.style.transition = `opacity ${T.pourHintIn}ms ease`;
      hint.classList.add('visible');
      hintShown = true;
    }, T.pourHintDelay);
  }

  function destroy() {
    destroyed = true;
    if (pourSound) { pourSound.stop(200); pourSound = null; }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  }

  return { el: root, start, destroy, click: false }; // 이 장면에선 딸깍 소리 없음
};
