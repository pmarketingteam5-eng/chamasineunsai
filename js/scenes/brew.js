/*
 * S4 우림 — 입력 없이 시간이 흐르는 화면 (물 색·기포·향)
 */
window.Scenes = window.Scenes || {};

window.Scenes.brew = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, hasImage, toast } = window.Stage;
  const layout = G.brew;
  const water = layout.water;
  const brewMs = G.timing.brewSeconds * 1000;

  const tea = G.teas.find((t) => t.id === window.Save.get('selectedTea')) || G.teas[0];
  const teaIndex = G.teas.indexOf(tea);

  const root = el('div', 'brew-scene');

  // 배경: 홈(S0)과 같은 또렷한 창가 (흐림·어두운 막 없음)
  const bg = el('div', 'cafe-bg');
  bg.dataset.blurred = '1'; // 살짝 흐린 배경 (폰에서는 움직이지 않게)
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);

  // 다탁+주전자 묶음: 크기를 줄여 마루 위에 내려놓음 (다리 끝이 향 받침대 바닥과 같은 높이)
  const F = layout.floor;
  const group = el('div', 'brew-group');
  group.style.transformOrigin = `${F.originX}px ${F.originY}px`;
  group.style.transform = `translate(0, ${F.y - F.originY}px) scale(${F.potScale})`;
  root.appendChild(group);

  const potRect = layout.pot;
  const pot = el('div', 'brew-pot');
  // 주전자 아래 둥근 다탁 (그림이 없으면 안 그림)
  const teaTable = el('div', 'brew-table');
  place(teaTable, layout.table);
  group.appendChild(teaTable);
  hasImage(G.assets.teaTable).then((ok) => {
    if (ok) teaTable.style.backgroundImage = `url("${G.assets.teaTable}")`;
    else teaTable.remove();
  });

  place(pot, potRect);
  group.appendChild(pot);

  const potInner = el('div', 'brew-pot-inner');
  pot.appendChild(potInner);

  const potFallback = el('div', 'brew-pot-shell brew-pot-fallback');
  potInner.appendChild(potFallback);

  const potBack = el('div', 'brew-pot-back');
  const waterMasked = el('div', 'brew-water-masked');
  const colorLayer = el('div', 'brew-water-color');
  // 처음엔 고른 차 색을 아주 옅게(물에 막 우러나기 시작) → 60초 동안 원래 차 색으로 진해짐
  const paleColor = mixColor(tea.color, layout.paleBase, layout.paleAmount);
  colorLayer.style.backgroundColor = paleColor;
  colorLayer.style.transition = `background-color ${G.timing.brewSeconds}s cubic-bezier(0.3, 0, 0.6, 1)`;
  waterMasked.appendChild(colorLayer);
  colorLayer.style.top = `${water.surface}px`;
  // 물속 깊이: 아래로 갈수록 부드럽게 어두워짐 (층 없이)
  const depthShade = el('div', 'brew-water-depth');
  depthShade.style.top = `${water.surface}px`;
  waterMasked.appendChild(depthShade);

  const waterBox = el('div', 'brew-water-box brew-water-shape');
  placeInPot(waterBox, water);
  const surface = el('div', 'brew-surface');
  surface.style.top = `${water.surface}px`;
  waterBox.appendChild(surface);
  const leafLayer = el('div', 'brew-leaf-layer');
  waterBox.appendChild(leafLayer);
  const bubbleLayer = el('div', 'brew-bubble-layer');
  waterBox.appendChild(bubbleLayer);

  const potFront = el('div', 'brew-pot-front');

  const steamKnob = layout.steamKnob;
  const steamLayer = el('div', 'brew-steam-layer');
  placeInPot(steamLayer, { x: steamKnob.x - 60, y: steamKnob.y - 20, w: 120, h: 140 });
  for (let i = 0; i < 3; i++) {
    const s = el('div', 'brew-steam-puff');
    s.style.animationDelay = `${i * 1.3}s`;
    steamLayer.appendChild(s);
  }

  // 향 받침대 (향 막대 뒤, 바닥은 탁자 다리 끝과 같은 높이)
  const incenseStand = el('div', 'brew-incense-stand');
  place(incenseStand, layout.incenseStand);
  incenseStand.style.top = `${layout.incenseStand.y + F.y - F.originY}px`; // 크기 그대로, 마루까지 내림
  root.appendChild(incenseStand);
  hasImage(G.assets.incenseStand).then((ok) => {
    if (ok) incenseStand.style.backgroundImage = `url("${G.assets.incenseStand}")`;
    else incenseStand.remove();
  });

  const incenseWrap = el('div', 'brew-incense');
  place(incenseWrap, layout.incense);
  incenseWrap.style.top = `${layout.incense.y + F.y - F.originY}px`;
  root.appendChild(incenseWrap);

  const incenseSprite = el('div', 'brew-incense-sprite');
  const burnHead = el('div', 'brew-incense-burn-head');
  const ashTip = el('div', 'brew-incense-ash-tip');
  const emberGlow = el('div', 'brew-incense-ember-glow');
  const ember = el('div', 'brew-incense-ember');
  const emberArt = el('div', 'brew-incense-ember-art');
  ember.appendChild(emberArt);
  const smoke = el('div', 'brew-incense-smoke');
  burnHead.append(emberGlow, ashTip, ember, smoke);
  // 불씨에서 피어오르는 연기 뭉치 (burnHead 안이라 불씨와 같이 내려감)
  for (let i = 0; i < layout.smokePuffs; i++) {
    const puff = el('div', 'brew-incense-puff');
    puff.style.animationDelay = `${(i * G.timing.smokePuff) / layout.smokePuffs}ms`;
    puff.style.animationDuration = `${G.timing.smokePuff}ms`;
    puff.style.setProperty('--dx', `${i % 2 === 0 ? -1 : 1}${18 + (i % 3) * 10}px`);
    burnHead.appendChild(puff);
  }
  const finalSmoke = el('div', 'brew-incense-final-smoke');
  incenseWrap.append(incenseSprite, burnHead, finalSmoke);

  const incenseFallback = el('div', 'brew-incense-fallback');
  const stick = el('div', 'brew-incense-stick');
  const emberDot = el('div', 'brew-incense-ember-dot');
  const smokeFallback = el('div', 'brew-incense-smoke');
  incenseFallback.append(stick, emberDot, smokeFallback);
  incenseWrap.appendChild(incenseFallback);

  const label = el('p', 'brew-tea-name', tea.name);
  root.appendChild(label);

  let waterLayer = colorLayer; // 색이 변할 물 레이어
  let usePotLayers = false;
  let useIncenseImage = false;
  let destroyed = false;
  let ended = false;
  let rafId = null;
  let bubbleTimer = null;
  let ashTimer = null;
  let startTime = performance.now();
  const timers = [];

  const ready = setupLayers();

  async function setupLayers() {
    const [hasBack, hasFront, hasIncense, hasEmberImg] = await Promise.all([
      hasImage(G.assets.teapotCutawayBack),
      hasImage(G.assets.teapotCutaway),
      hasImage(G.assets.incense),
      hasImage(G.assets.incenseEmber),
    ]);

    usePotLayers = hasBack && hasFront;
    if (usePotLayers) {
      potFallback.remove();
      potBack.style.backgroundImage = `url("${G.assets.teapotCutawayBack}")`;
      potFront.style.backgroundImage = `url("${G.assets.teapotCutaway}")`;
      placeInPot(waterMasked, water);
      waterMasked.classList.add('brew-water-shape');
      potInner.append(potBack, waterMasked, waterBox, potFront, steamLayer);
      waterBox.appendChild(makeWindowShade());
    } else {
      potBack.remove();
      waterMasked.remove();
      potFront.remove();
      const win = el('div', 'brew-window-fallback brew-water-shape');
      placeInPot(win, water);
      const legacyWater = el('div', 'brew-water-fallback');
      legacyWater.style.backgroundColor = paleColor;
      legacyWater.style.top = `${water.surface}px`;
      legacyWater.style.transition = `background-color ${G.timing.brewSeconds}s cubic-bezier(0.3, 0, 0.6, 1)`;
      win.append(legacyWater, surface, leafLayer, bubbleLayer);
      potInner.append(win, steamLayer);
      waterLayer = legacyWater;
    }

    for (let i = 0; i < layout.leafCount; i++) {
      const leaf = el('div', 'brew-float-leaf');
      const size = layout.leafSize;
      const left = 40 + Math.random() * (water.w - size - 80);
      const topMin = water.surface + 6;
      const topMax = water.h - size - 6;
      const top = topMin + Math.random() * Math.max(0, topMax - topMin);
      const dur = 7000 + Math.random() * 4000;
      const delay = Math.random() * dur;
      Object.assign(leaf.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${size}px`,
        height: `${size}px`,
        animationDuration: `${dur}ms`,
        animationDelay: `-${delay}ms`,
      });
      paintSprite(leaf, G.assets.leafIcons[teaIndex]);
      leafLayer.appendChild(leaf);
    }

    useIncenseImage = hasIncense;
    if (useIncenseImage) {
      incenseFallback.remove();
      incenseSprite.style.backgroundImage = `url("${G.assets.incense}")`;
      if (hasEmberImg) {
        emberArt.style.backgroundImage = `url("${G.assets.incenseEmber}")`;
      } else {
        emberArt.classList.add('brew-incense-ember-dot');
      }
    } else {
      incenseSprite.remove();
      burnHead.remove();
      finalSmoke.remove();
    }

  }

  function startIncenseBurn() {
    const clipEnd = layout.incenseClipEnd;
    const sec = G.timing.brewSeconds;
    const move = `${sec}s linear`;
    requestAnimationFrame(() => {
      incenseSprite.style.transition = `clip-path ${move}`;
      incenseSprite.style.clipPath = `inset(${clipEnd}px 0 0 0)`;
      burnHead.style.transition = `top ${move}`;
      burnHead.style.top = `${clipEnd}px`;
    });
    scheduleAsh();
  }

  function burnTopNow() {
    const elapsed = Math.min(brewMs, performance.now() - startTime);
    return (elapsed / brewMs) * layout.incenseClipEnd;
  }

  function scheduleAsh() {
    if (destroyed || ended || !useIncenseImage) return;
    const waitAsh = 5000 + Math.random() * 2000;
    ashTimer = schedule(() => {
      spawnAsh();
      scheduleAsh();
    }, waitAsh);
  }

  function spawnAsh() {
    if (destroyed || ended) return;
    const top = burnTopNow();
    const ash = el('div', 'brew-incense-ash');
    Object.assign(ash.style, {
      left: `${layout.incense.w / 2 - 3}px`,
      top: `${top + layout.incenseEmberSize}px`,
    });
    incenseWrap.appendChild(ash);
    requestAnimationFrame(() => {
      ash.style.transition = 'transform 1.1s ease-in, opacity 1.1s ease-in';
      ash.style.transform = 'translateY(120px)';
      ash.style.opacity = '0';
    });
    schedule(() => ash.remove(), 1200);
  }

  function schedule(fn, ms) {
    const id = setTimeout(() => {
      if (!destroyed) fn();
    }, ms);
    timers.push(id);
    return id;
  }

  function scheduleBubble() {
    if (destroyed || ended) return;
    const elapsed = performance.now() - startTime;
    const remaining = brewMs - elapsed;
    if (remaining <= 0) return;

    let delay = 400 + (elapsed / brewMs) * 1600;
    if (remaining < 10000) delay = Math.max(delay, 2500);

    bubbleTimer = schedule(() => {
      spawnBubble();
      scheduleBubble();
    }, delay);
  }

  function spawnBubble() {
    if (destroyed || ended) return;
    const b = el('div', 'brew-bubble');
    const size = 8 + Math.random() * 8;
    const left = 8 + Math.random() * (water.w - size - 16);
    Object.assign(b.style, {
      left: `${left}px`,
      bottom: '4px',
      width: `${size}px`,
      height: `${size}px`,
    });
    hasImage(G.assets.bubble).then((ok) => {
      if (ok) {
        b.classList.add('brew-bubble-img');
        b.style.backgroundImage = `url("${G.assets.bubble}")`;
      }
    });
    bubbleLayer.appendChild(b);
    const rise = 1200 + Math.random() * 800;
    const risePx = (water.h - water.surface) * (0.5 + Math.random() * 0.35);
    requestAnimationFrame(() => {
      b.style.transition = `transform ${rise}ms ease-out, opacity ${rise}ms ease-out`;
      b.style.transform = `translateY(-${risePx}px)`;
      b.style.opacity = '0';
    });
    schedule(() => b.remove(), rise + 50);
  }

  function hitWater(lx, ly) {
    return (
      lx >= water.x &&
      lx <= water.x + water.w &&
      ly >= water.y &&
      ly <= water.y + water.h
    );
  }

  pot.addEventListener('pointerup', (e) => {
    if (ended) return;
    const rect = pot.getBoundingClientRect();
    const scale = potRect.w / rect.width;
    const lx = (e.clientX - rect.left) * scale;
    const ly = (e.clientY - rect.top) * scale;
    if (!hitWater(lx, ly)) return;

    const rx = lx - water.x;
    const ry = ly - water.y;
    const ripple = el('div', 'brew-ripple');
    Object.assign(ripple.style, {
      left: `${rx}px`,
      top: `${ry}px`,
    });
    waterBox.appendChild(ripple);
    schedule(() => ripple.remove(), G.timing.ripple);
  });

  // 발표용 '건너뛰기': 남은 우림을 짧게(skipMs) 빨리 감고 S5로
  const skipBtn = el('button', 'paper-chip brew-skip', G.text.brewSkip);
  skipBtn.type = 'button';
  if (G.brewSkipButton) root.appendChild(skipBtn);
  skipBtn.addEventListener('pointerup', skipBrew);

  function fastForward(node, prop, cssProp, value, ms) {
    if (!node || !node.isConnected) return;
    const now = getComputedStyle(node)[prop];
    node.style.transition = 'none';
    node.style[prop] = now;
    void node.offsetWidth;
    node.style.transition = `${cssProp} ${ms}ms ease-in-out`;
    node.style[prop] = value;
  }

  function skipBrew() {
    if (ended || destroyed) return;
    skipBtn.disabled = true;
    skipBtn.style.opacity = '0';
    const ms = G.timing.brewSkip;
    fastForward(waterLayer, 'backgroundColor', 'background-color', tea.color, ms);
    fastForward(incenseSprite, 'clipPath', 'clip-path', `inset(${layout.incenseClipEnd}px 0 0 0)`, ms);
    fastForward(burnHead, 'top', 'top', `${layout.incenseClipEnd}px`, ms);
    startTime = performance.now() - brewMs + ms; // ms 뒤에 우림이 끝난 것으로
  }

  function tick() {
    if (destroyed) return;
    const elapsed = performance.now() - startTime;
    if (!ended && elapsed >= brewMs) {
      ended = true;
      finishBrew();
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  async function finishBrew() {
    root.classList.add('brew-ending');
    if (bubbleTimer) clearTimeout(bubbleTimer);
    if (ashTimer) clearTimeout(ashTimer);
    if (burnHead.isConnected) {
      finalSmoke.style.top = `${layout.incenseClipEnd - 40}px`;
    }
    finalSmoke.classList.add('visible');
    await wait(G.timing.brewEndFx);
    if (destroyed) return;
    await wait(G.timing.brewEndPause);
    if (destroyed) return;
    window.Stage.go(() => window.Scenes.pour());
  }

  async function start() {
    await ready;
    if (destroyed) return;
    startTime = performance.now();
    // 우리는 60초 동안 장작 타는 소리
    fireSound = window.Sfx.play('fire');
    // 화면에 옅은 색이 한 번 그려진 뒤에 차 색으로 바꿔야 60초 동안 서서히 변함
    void waterLayer.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!destroyed) waterLayer.style.backgroundColor = tea.color;
    }));
    if (useIncenseImage) startIncenseBurn();
    else if (incenseFallback.isConnected) {
      const sec = G.timing.brewSeconds;
      stick.style.transition = `height ${sec}s linear, top ${sec}s linear`;
      emberDot.style.transition = `top ${sec}s linear`;
      smokeFallback.style.transition = `top ${sec}s linear`;
      requestAnimationFrame(() => {
        stick.style.height = '60px';
        stick.style.top = '240px';
        emberDot.style.top = '234px';
        smokeFallback.style.top = '210px';
      });
    }
    scheduleBubble();
    rafId = requestAnimationFrame(tick);
  }

  let fireSound = null;
  function destroy() {
    destroyed = true;
    if (fireSound) fireSound.stop(1200);
    timers.forEach(clearTimeout);
    if (bubbleTimer) clearTimeout(bubbleTimer);
    if (ashTimer) clearTimeout(ashTimer);
    if (rafId) cancelAnimationFrame(rafId);
  }

  function paintSprite(node, src) {
    hasImage(src).then((ok) => {
      if (ok) node.style.backgroundImage = `url("${src}")`;
      else node.classList.add('placeholder-sprite');
    });
  }

  // 단면 창 안쪽 입체감: 1/3 크기 캔버스에 단계별 그림자를 찍어 픽셀 그림처럼
  //  - 창 테두리 안쪽 그림자 (위쪽은 두껍게, 아래는 얇게)
  //  - 물 표면 밝은 선 + 바로 아래 어두운 선
  //  - 주전자 안쪽 뒷벽 위쪽 어둠
  function makeWindowShade() {
    const P = 3;
    const w = Math.ceil(water.w / P);
    const h = Math.ceil(water.h / P);
    const cv = document.createElement('canvas');
    cv.className = 'brew-window-shade';
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d');
    const cx = w / 2;
    const cy = h / 2;
    const rx = w / 2;
    const ry = h / 2;
    const sy = Math.round(water.surface / P);

    c.save();
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.clip();

    // 뒷벽 위쪽 어둠 (물 위 빈 공간)
    c.fillStyle = 'rgba(0, 0, 0, 0.35)';
    c.fillRect(0, 0, w, Math.max(1, sy - 4));
    c.fillStyle = 'rgba(0, 0, 0, 0.18)';
    c.fillRect(0, sy - 4, w, 3);

    // 물 표면: 밝은 선 + 아래 어두운 선
    c.fillStyle = 'rgba(255, 255, 255, 0.55)';
    c.fillRect(0, sy, w, 1);
    c.fillStyle = 'rgba(0, 0, 0, 0.18)';
    c.fillRect(0, sy + 1, w, 1);

    c.restore();

    // 창 테두리 안쪽 그림자 (위 두껍게)
    const ring = (inset, a, dy) => {
      c.strokeStyle = `rgba(0, 0, 0, ${a})`;
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(cx, cy + dy, rx - inset, ry - inset, 0, 0, Math.PI * 2);
      c.stroke();
    };
    c.save();
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c.clip();
    ring(0.5, 0.55, 0);
    ring(1.5, 0.4, 0.6);
    ring(2.5, 0.25, 1.2);
    ring(3.5, 0.12, 1.8);
    c.restore();

    // 반투명 경계를 단계로 끊어 픽셀처럼
    const img = c.getImageData(0, 0, w, h);
    const d = img.data;
    for (let q = 3; q < d.length; q += 4) {
      if (d[q] === 0) continue;
      d[q] = Math.round(d[q] / 32) * 32;
    }
    c.putImageData(img, 0, 0);
    return cv;
  }

  function mixColor(hexA, hexB, amountB) {
    const a = parseInt(hexA.slice(1), 16);
    const c = parseInt(hexB.slice(1), 16);
    const ch = (v, s) => (v >> s) & 255;
    const m = (s) => Math.round(ch(a, s) * (1 - amountB) + ch(c, s) * amountB);
    return `rgb(${m(16)}, ${m(8)}, ${m(0)})`;
  }

  function place(node, rect) {
    Object.assign(node.style, {
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
    });
  }

  function placeInPot(node, rect) {
    node.style.position = 'absolute';
    Object.assign(node.style, {
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
    });
  }

  return { el: root, start, destroy, profile: false }; // S4 우림 동안은 프로필 숨김
};