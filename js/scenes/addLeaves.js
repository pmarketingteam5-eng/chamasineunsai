/*
 * S3 찻잎 넣기
 *   - 뚜껑을 열고 찻숟가락을 주전자 입구로 옮기면 찻잎·물·뚜껑 닫힘 후 S4
 */
window.Scenes = window.Scenes || {};

window.Scenes.addLeaves = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, hasImage } = window.Stage;
  const layout = G.addLeaves;
  const potScale = layout.pot.w / 360;

  const tea = G.teas.find((t) => t.id === window.Save.get('selectedTea')) || G.teas[0];
  const teaIndex = G.teas.indexOf(tea);

  const root = el('div', 'add-leaves');

  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);

  // S4와 같은 둥근 다탁. 그림이 없으면 예전 임시 다탁을 씁니다.
  const teaTable = el('div', 'brew-table');
  place(teaTable, layout.table);
  root.appendChild(teaTable);
  hasImage(G.assets.teaTable).then((ok) => {
    if (ok) {
      teaTable.style.backgroundImage = `url("${G.assets.teaTable}")`;
      return;
    }
    teaTable.remove();
    const surface = el('div', 'table-surface');
    place(surface, G.table.surface);
    root.insertBefore(surface, root.children[1] || null);
  });

  const leafFxLayer = el('div', 'al-leaf-fx');
  root.appendChild(leafFxLayer);

  const potWrap = el('div', 'al-pot-wrap');
  place(potWrap, layout.pot);
  const potBody = el('div', 'al-pot-body');
  const potLid = el('div', 'al-pot-lid');
  potWrap.append(potBody, potLid);
  root.appendChild(potWrap);
  paintSprite(potBody, G.assets.teapotBody);
  paintSprite(potLid, G.assets.teapotLid);

  const mouthX = layout.pot.x + layout.mouth.x * potScale;
  const mouthY = layout.pot.y + layout.mouth.y * potScale;
  const mouthDebug = el('div', 'al-mouth-debug');
  Object.assign(mouthDebug.style, {
    left: `${mouthX}px`,
    top: `${mouthY}px`,
    width: `${layout.dropRadius * 2}px`,
    height: `${layout.dropRadius * 2}px`,
    marginLeft: `-${layout.dropRadius}px`,
    marginTop: `-${layout.dropRadius}px`,
  });
  root.appendChild(mouthDebug);

  const scoopScale = layout.scoopScale;
  const home = layout.scoopHome;
  const scoop = el('div', 'al-scoop');
  place(scoop, home);
  scoop.style.transformOrigin = `${G.scoop.grip.x * scoopScale}px ${G.scoop.grip.y * scoopScale}px`;
  const scoopArt = el('div', 'al-scoop-art');
  scoop.appendChild(scoopArt);
  paintSprite(scoopArt, G.assets.scoop);

  const leafOnScoop = el('div', 'al-scoop-leaf');
  const leafSize = 72;
  Object.assign(leafOnScoop.style, {
    left: `${G.scoop.bowl.x * scoopScale - leafSize / 2}px`,
    top: `${G.scoop.bowl.y * scoopScale - leafSize / 2}px`,
    width: `${leafSize}px`,
    height: `${leafSize}px`,
  });
  paintSprite(leafOnScoop, G.assets.leafIcons[teaIndex]);
  scoop.appendChild(leafOnScoop);
  root.appendChild(scoop);

  // 떨어지는 찻잎 레이어: 주전자 앞에 있지만 입구 앞 테두리 아래는 잘라 냄
  const leafDropLayer = el('div', 'al-leaf-drop');
  leafDropLayer.style.clipPath = `inset(0 0 ${G.height - (mouthY + layout.mouthClip)}px 0)`;
  root.insertBefore(leafDropLayer, scoop);
  const fxLayer = el('div', 'al-fx');
  root.appendChild(fxLayer);

  const hint = el('div', 'first-hint al-leaves-hint', G.text.addLeavesHint);
  root.appendChild(hint);
  let hintVisible = false;

  let destroyed = false;
  let busy = false;
  let scoopOffset = { x: 0, y: 0 };
  let bobTimer = null;
  const timers = [];

  function schedule(fn, ms) {
    const id = setTimeout(() => {
      if (!destroyed) fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function scoopTipPos() {
    return {
      x: home.x + scoopOffset.x + G.scoop.tip.x * scoopScale,
      y: home.y + scoopOffset.y + G.scoop.tip.y * scoopScale,
    };
  }

  function applyScoopTransform(extraRotate = 0) {
    scoop.style.transform = `translate(${scoopOffset.x}px, ${scoopOffset.y}px) rotate(${extraRotate}deg)`;
  }

  function distance(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function setLidOrigin(origin) {
    const o = origin || layout.lidClosedOrigin;
    potLid.style.transformOrigin = `${o.x}% ${o.y}%`;
  }

  function lidTransform(pos) {
    return `translate(${pos.x}px, ${pos.y}px) rotate(${pos.rotate}deg)`;
  }

  async function openLid() {
    window.Sfx.play('lid');
    const lift = layout.lidLift;
    const rest = layout.lidRest;
    const dur = G.timing.lidOpen;
    const liftMs = Math.round(dur * 0.42);
    const restMs = dur - liftMs;

    setLidOrigin(layout.lidClosedOrigin);
    potLid.style.transition = `transform ${liftMs}ms ease-out`;
    await wait(30);
    potLid.style.transform = lidTransform(lift);
    await wait(liftMs);

    setLidOrigin(layout.lidRestOrigin);
    potLid.style.transition = `transform ${restMs}ms ease-in-out`;
    potLid.style.transform = lidTransform(rest);
    await wait(restMs);
  }

  async function showHint() {
    hint.style.transition = `opacity ${G.timing.addLeavesHintIn}ms ease`;
    await wait(30);
    hint.classList.add('visible');
    hintVisible = true;
  }

  function hideHint() {
    if (!hintVisible) return;
    hintVisible = false;
    hint.style.transition = `opacity ${G.timing.addLeavesHintOut}ms ease`;
    hint.classList.remove('visible');
  }

  function startScoopBob() {
    const bob = () => {
      if (destroyed || busy) return;
      scoop.classList.add('bob-up');
      schedule(() => {
        if (!destroyed && !busy) scoop.classList.remove('bob-up');
      }, 200);
      bobTimer = schedule(bob, G.timing.scoopBob);
    };
    bobTimer = schedule(bob, G.timing.scoopBob);
  }

  function stopScoopBob() {
    if (bobTimer) clearTimeout(bobTimer);
    bobTimer = null;
    scoop.classList.remove('bob-up');
  }

  async function returnScoopHome() {
    const dur = G.timing.scoopReturn;
    scoop.style.transition = `transform ${dur}ms ease`;
    scoopOffset = { x: 0, y: 0 };
    applyScoopTransform(0);
    await wait(dur);
    scoop.style.transition = '';
    busy = false;
    startScoopBob();
  }

  async function flyScoopToMouth() {
    const dur = G.timing.scoopFly;
    const tip = scoopTipPos();
    const targetOffset = {
      x: mouthX - tip.x + scoopOffset.x,
      y: mouthY - tip.y + scoopOffset.y,
    };
    scoop.style.transition = `transform ${dur}ms ease`;
    scoopOffset = targetOffset;
    applyScoopTransform(0);
    await wait(dur);
    scoop.style.transition = '';
  }

  // 찻숟가락을 기울였을 때 찻잎 자리(bowl)가 주전자 입구 바로 위에 오도록 위치를 계산
  function scoopPourOffset(tiltDeg) {
    const s = scoopScale;
    const r = (tiltDeg * Math.PI) / 180;
    const bx = (G.scoop.bowl.x - G.scoop.grip.x) * s;
    const by = (G.scoop.bowl.y - G.scoop.grip.y) * s;
    const rx = bx * Math.cos(r) - by * Math.sin(r);
    const ry = bx * Math.sin(r) + by * Math.cos(r);
    const targetX = mouthX;
    const targetY = mouthY - layout.pourAbove;
    return {
      x: targetX - rx - home.x - G.scoop.grip.x * s,
      y: targetY - ry - home.y - G.scoop.grip.y * s,
    };
  }

  async function pourSequence() {
    busy = true;
    stopScoopBob();
    // 1) 입구 위로 옮기며 숟가락 끝을 아래로 기울임
    const tilt = layout.scoopTilt;
    scoop.style.transition = `transform ${G.timing.scoopTiltMove}ms ease-in-out`;
    scoopOffset = scoopPourOffset(tilt);
    applyScoopTransform(tilt);
    await wait(G.timing.scoopTiltMove + 150);

    // 2) 찻잎이 숟가락에서 미끄러져 입구 안으로 떨어짐
    await dropLeaves();
    // 찻잎 넣기 성공 → 프로필 웃음
    if (window.Profile) window.Profile.react('smile');

    // 3) 숟가락 치우기
    scoop.style.transition = `opacity 500ms ease, transform 500ms ease`;
    scoop.style.opacity = '0';
    await wait(500);

    await pourWater();
    await closeLid();
    await wait(G.timing.addLeavesToBrew);
    window.Stage.go(() => window.Scenes.brew());
  }

  // 찻잎은 입구 앞 테두리(mouthY + mouthClip)보다 아래로 가면 잘려서
  // 주전자 안으로 쏙 들어간 것처럼 보입니다.
  async function dropLeaves() {
    const startX = mouthX;
    const startY = mouthY - layout.pourAbove;
    const endY = mouthY + 60;
    const spread = layout.mouthHalfWidth;
    const dur = G.timing.leafFall;
    const useBitsImg = await hasImage(G.assets.leafBits);

    window.Sfx.play('leaves');
    // 숟가락 위 찻잎 그림이 통째로 떨어짐
    leafOnScoop.style.opacity = '0';
    const leaf = el('div', 'al-falling-leaf');
    const size = 64;
    Object.assign(leaf.style, {
      left: `${startX - size / 2}px`,
      top: `${startY - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
    });
    paintSprite(leaf, G.assets.leafIcons[teaIndex]);
    leafDropLayer.appendChild(leaf);
    leaf.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
        { transform: `translate(0, ${endY - startY}px) rotate(40deg) scale(0.75)` },
      ],
      { duration: dur, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' }
    );

    // 찻잎 부스러기
    const count = 14;
    for (let i = 0; i < count; i++) {
      schedule(() => {
        const bit = el('div', 'al-leaf-bit');
        const sz = 6 + Math.round(Math.random() * 2) * 2;
        Object.assign(bit.style, {
          left: `${startX + (Math.random() - 0.5) * 24}px`,
          top: `${startY}px`,
          width: `${useBitsImg ? 12 : sz}px`,
          height: `${useBitsImg ? 12 : sz}px`,
        });
        if (useBitsImg) {
          bit.classList.add('al-leaf-bit-img');
          bit.style.backgroundImage = `url("${G.assets.leafBits}")`;
        } else {
          bit.style.background = tea.color;
        }
        leafDropLayer.appendChild(bit);
        const dx = (Math.random() - 0.5) * spread;
        bit.animate(
          [
            { transform: 'translate(0, 0)' },
            { transform: `translate(${dx}px, ${endY - startY}px)` },
          ],
          { duration: dur * (0.8 + Math.random() * 0.3), easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)', fill: 'forwards' }
        );
      }, 60 + i * 55);
    }
    await wait(dur + count * 55 + 100);
    leafDropLayer.innerHTML = '';
  }

  // 물 주전자가 오른쪽 위에서 들어와 기울어지며 찻물 주전자 입구로 물을 붓습니다.
  // 물줄기·물방울·물보라는 1/4 크기 캔버스에 그린 뒤 4배로 키워 픽셀 그림처럼 보이게 합니다.
  async function pourWater() {
    const K = layout.kettle;
    const T = G.timing;
    const PX = layout.pixel;          // 픽셀 한 칸 크기 (4)
    const PAL = layout.waterPalette;  // 물줄기에 쓰는 색 (픽셀 그림처럼 이 색들로만)

    // 1) 물 주전자 등장
    const kettle = el('div', 'al-kettle');
    // 기울였을 때 주둥이 끝이 입구 바로 위(K.tipAt)에 오도록 주전자 자리를 거꾸로 계산
    const rad = (K.tilt * Math.PI) / 180;
    const vx = K.spoutTip.x - K.pivot.x;
    const vy = K.spoutTip.y - K.pivot.y;
    const rvx = vx * Math.cos(rad) - vy * Math.sin(rad);
    const rvy = vx * Math.sin(rad) + vy * Math.cos(rad);
    const restX = mouthX + K.tipAt.x - K.pivot.x - rvx;
    const restY = mouthY + K.tipAt.y - K.pivot.y - rvy;
    Object.assign(kettle.style, {
      left: `${restX}px`,
      top: `${restY}px`,
      width: `${K.w}px`,
      height: `${K.h}px`,
      transformOrigin: `${K.pivot.x}px ${K.pivot.y}px`,
      transform: `translate(${K.enterFrom.x}px, ${K.enterFrom.y}px) rotate(0deg)`,
      opacity: '0',
    });
    paintSprite(kettle, G.assets.waterKettle);
    fxLayer.appendChild(kettle);
    await wait(30);
    kettle.style.transition = `transform ${T.kettleIn}ms cubic-bezier(0.2, 0.8, 0.3, 1), opacity ${T.kettleIn * 0.6}ms ease`;
    kettle.style.transform = 'translate(0px, 0px) rotate(0deg)';
    kettle.style.opacity = '1';
    await wait(T.kettleIn);

    // 2) 기울이기
    kettle.style.transition = `transform ${T.kettleTilt}ms ease-in-out`;
    kettle.style.transform = `translate(0px, 0px) rotate(${K.tilt}deg)`;
    await wait(T.kettleTilt * 0.75);
    const waterSound = window.Sfx.play('water');

    const tipX = restX + K.pivot.x + rvx;
    const tipY = restY + K.pivot.y + rvy;
    const endX = mouthX + K.landX;
    const endY = mouthY + 6;
    // 주둥이에서 살짝 앞으로 나온 뒤 중력으로 거의 수직으로 떨어지는 곡선
    const ctrlX = tipX + (endX - tipX) * 0.9;
    const ctrlY = tipY + (endY - tipY) * 0.2;
    const curve = (t) => {
      const u = 1 - t;
      return {
        x: u * u * tipX + 2 * u * t * ctrlX + t * t * endX,
        y: u * u * tipY + 2 * u * t * ctrlY + t * t * endY,
      };
    };

    // 3) 픽셀 캔버스
    const cw = Math.ceil(G.width / PX);
    const ch = Math.ceil(G.height / PX);
    const canvas = document.createElement('canvas');
    canvas.className = 'al-stream-canvas';
    canvas.width = cw;
    canvas.height = ch;
    fxLayer.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const palRGB = PAL.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));

    const drops = [];
    let head = 0;       // 물줄기 앞쪽 끝 (0~1, 주둥이→입구)
    let tail = 0;       // 물줄기 뒤쪽 끝 (끊길 때 따라 내려감)
    let phase = 'in';   // in → flow → out
    let phaseStart = performance.now();
    let last = phaseStart;
    let running = true;
    let dropAcc = 0;

    function strokeCurve(from, to, width, color) {
      if (to <= from) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = width / PX;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const steps = 40;
      for (let s = 0; s <= steps; s++) {
        const p = curve(from + ((to - from) * s) / steps);
        if (s === 0) ctx.moveTo(p.x / PX, p.y / PX);
        else ctx.lineTo(p.x / PX, p.y / PX);
      }
      ctx.stroke();
    }

    function frame(now) {
      if (!running || destroyed) return;
      const dt = Math.min(50, now - last);
      last = now;
      const el2 = now - phaseStart;
      if (phase === 'in') {
        head = Math.min(1, el2 / T.streamIn);
        if (head >= 1) { phase = 'flow'; phaseStart = now; }
      } else if (phase === 'out') {
        tail = Math.min(1, el2 / T.streamOut);
      }

      ctx.clearRect(0, 0, cw, ch);
      // 물줄기: 굵기가 살짝 출렁임
      // 물줄기: 가늘고 차분하게, 굵기만 아주 살짝 출렁임
      const W = layout.streamWidth;
      const wob = Math.sin(now / 90) * 1.5;
      const thin = phase === 'out' ? 0.6 : 1;
      strokeCurve(tail, head, (W + wob) * thin, PAL[0]);
      strokeCurve(tail, head, (W * 0.6 + wob) * thin, PAL[1]);
      strokeCurve(tail, head, W * 0.25 * thin, PAL[2]);
      // 흘러내리는 하이라이트 조각
      if (phase !== 'in') {
        const flow = (now / 420) % 1;
        for (let k = 0; k < 4; k++) {
          const a = (flow + k * 0.25) % 1;
          const b2 = Math.min(1, a + 0.07);
          if (a >= tail) strokeCurve(Math.max(a, tail), b2, 4, PAL[3]);
        }
      }
      // 입구 물보라 (납작한 타원 고리가 퍼짐)
      if (phase === 'flow') {
        const r = (now % 500) / 500;
        ctx.strokeStyle = PAL[2];
        ctx.lineWidth = 3 / PX;
        ctx.beginPath();
        ctx.ellipse(endX / PX, endY / PX, (10 + r * 30) / PX, (3 + r * 7) / PX, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 1 - r;
        ctx.stroke();
        ctx.globalAlpha = 1;
        // 물방울 만들기
        dropAcc += dt;
        while (dropAcc > 180) {
          dropAcc -= 180;
          drops.push({
            x: endX + (Math.random() - 0.5) * 10,
            y: endY,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -0.15 - Math.random() * 0.2,
            size: 1,
            life: 0,
          });
        }
      }
      // 물방울 (중력)
      for (let n = drops.length - 1; n >= 0; n--) {
        const d = drops[n];
        d.life += dt;
        d.vy += 0.0016 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.life > 800 || d.y > endY + 60) { drops.splice(n, 1); continue; }
        ctx.fillStyle = d.life < 400 ? PAL[3] : PAL[1];
        ctx.fillRect(Math.round(d.x / PX), Math.round(d.y / PX), d.size, d.size);
      }

      // 픽셀 그림처럼: 반투명 가장자리를 없애고 가까운 팔레트 색으로 맞춤
      const img = ctx.getImageData(0, 0, cw, ch);
      const data = img.data;
      for (let q = 0; q < data.length; q += 4) {
        const al = data[q + 3];
        if (al === 0) continue;
        if (al < 110) { data[q + 3] = 0; continue; }
        let best = 0;
        let bestD = Infinity;
        for (let c = 0; c < palRGB.length; c++) {
          const dr = data[q] - palRGB[c][0];
          const dg = data[q + 1] - palRGB[c][1];
          const db = data[q + 2] - palRGB[c][2];
          const dd = dr * dr + dg * dg + db * db;
          if (dd < bestD) { bestD = dd; best = c; }
        }
        data[q] = palRGB[best][0];
        data[q + 1] = palRGB[best][1];
        data[q + 2] = palRGB[best][2];
        data[q + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // 4) 김
    await wait(T.streamIn);
    const steamTimer = setInterval(() => {
      if (!destroyed) spawnSteam(endX, endY);
    }, 260);

    await wait(T.pour);

    // 5) 물줄기가 끊기고 주전자 바로 세운 뒤 퇴장
    phase = 'out';
    phaseStart = performance.now();
    waterSound.stop(T.streamOut + 400);
    kettle.style.transition = `transform ${T.kettleTilt}ms ease-in-out`;
    kettle.style.transform = 'translate(0px, 0px) rotate(0deg)';
    await wait(T.streamOut + 500); // 남은 물방울이 떨어질 시간
    running = false;
    canvas.remove();
    clearInterval(steamTimer);
    await wait(Math.max(0, T.kettleTilt - T.streamOut - 500));
    kettle.style.transition = `transform ${T.kettleOut}ms ease-in, opacity ${T.kettleOut}ms ease-in`;
    kettle.style.transform = `translate(${K.enterFrom.x}px, ${K.enterFrom.y}px) rotate(0deg)`;
    kettle.style.opacity = '0';
    await wait(T.kettleOut);
    kettle.remove();
  }

  function spawnSteam(x, y) {
    const puff = el('div', 'al-pour-steam');
    Object.assign(puff.style, { left: `${x + (Math.random() - 0.5) * 60}px`, top: `${y - 20}px` });
    fxLayer.appendChild(puff);
    const dur = 1800 + Math.random() * 600;
    puff.animate(
      [
        { transform: 'translate(-50%, 0) scale(0.6)', opacity: 0 },
        { opacity: 0.55, offset: 0.2 },
        { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 60}px), -160px) scale(2)`, opacity: 0 },
      ],
      { duration: dur, easing: 'ease-out' }
    );
    setTimeout(() => puff.remove(), dur + 30);
  }

  async function closeLid() {
    window.Sfx.play('lid');
    const dur = G.timing.lidClose;
    setLidOrigin(layout.lidClosedOrigin);
    potLid.style.transition = `transform ${dur}ms ease-in-out`;
    potLid.style.transform = lidTransform({ x: 0, y: 0, rotate: 0 });
    await wait(dur);
  }

  function bindScoop() {
    let dragging = false;
    let startPointer = { x: 0, y: 0 };
    let dragStartOffset = { x: 0, y: 0 };
    let moved = 0;

    scoop.addEventListener('pointerdown', (e) => {
      if (busy || destroyed) return;
      hideHint();
      dragging = true;
      moved = 0;
      stopScoopBob();
      scoop.setPointerCapture(e.pointerId);
      startPointer = { x: e.clientX, y: e.clientY };
      dragStartOffset = { ...scoopOffset };
      scoop.style.transition = '';
    });

    scoop.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const scale = window.GAME.width / root.getBoundingClientRect().width;
      const dx = (e.clientX - startPointer.x) * scale;
      const dy = (e.clientY - startPointer.y) * scale;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      scoopOffset = { x: dragStartOffset.x + dx, y: dragStartOffset.y + dy };
      applyScoopTransform(0);
    });

    scoop.addEventListener('pointerup', async (e) => {
      if (!dragging) return;
      dragging = false;
      scoop.releasePointerCapture(e.pointerId);
      if (busy || destroyed) return;

      if (moved < 10) {
        busy = true;
        await flyScoopToMouth();
        const tip = scoopTipPos();
        if (distance(tip.x, tip.y, mouthX, mouthY) <= layout.dropRadius) {
          await pourSequence();
        } else {
          await returnScoopHome();
        }
        return;
      }

      busy = true;
      const tip = scoopTipPos();
      if (distance(tip.x, tip.y, mouthX, mouthY) <= layout.dropRadius) {
        await pourSequence();
      } else {
        await returnScoopHome();
      }
    });

    scoop.addEventListener('pointercancel', () => {
      dragging = false;
      if (!busy) returnScoopHome();
    });
  }

  async function start() {
    await wait(G.timing.addLeavesPause);
    if (destroyed) return;
    await openLid();
    if (destroyed) return;
    await showHint();
    if (destroyed) return;
    startScoopBob();
    bindScoop();
  }

  function destroy() {
    destroyed = true;
    timers.forEach(clearTimeout);
    if (bobTimer) clearTimeout(bobTimer);
  }

  function paintSprite(node, src) {
    hasImage(src).then((ok) => {
      if (ok) node.style.backgroundImage = `url("${src}")`;
      else node.classList.add('placeholder-sprite');
    });
  }

  function place(node, rect) {
    Object.assign(node.style, {
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
    });
  }

  return { el: root, start, destroy, click: false }; // 이 장면에선 딸깍 소리 없음
};