/*
 * S6 마시기
 *   - 찻잔을 누를 때마다 한 모금. 세 모금에 잔을 비운다
 *   - 들어 올리기 → 찻물이 줄어듦 → 내려놓기
 *   - 다 마시면 저장하고, 편지 화면은 다음 단계
 */
window.Scenes = window.Scenes || {};

window.Scenes.drink = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, hasImage, toast } = window.Stage;
  // 찻잔 안쪽 모양 등은 S5(pour)와 같고, 탁자·찻잔 위치만 S6 전용(화면 정중앙)
  const L = Object.assign({}, G.pour, { table: G.drink.table, cup: G.drink.cup });
  const D = G.drink;
  const T = G.timing;

  const tea = G.teas.find((t) => t.id === window.Save.get('selectedTea')) || G.teas[0];
  const pal = window.CupLiquid.makePalette(tea.color);

  const root = el('div', 'drink-scene');

  const bg = el('div', 'scene-blur-bg');
  bg.dataset.noBird = '1'; // 차를 마시는 동안은 까치가 날아오지 않음
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  const dim = el('div', 'brew-dim');
  root.appendChild(dim);

  // 마시는 순간 창밖이 차 색으로 은은하게 밝아지는 빛 (모금마다 조금씩 더 밝게 남음)
  const glow = el('div', 'drink-glow');
  glow.style.background =
    `radial-gradient(ellipse at 50% 45%, ${hexAlpha(tea.color, 0.9)} 0%, ${hexAlpha(tea.color, 0.45)} 45%, ${hexAlpha(tea.color, 0)} 85%)`;
  root.appendChild(glow);

  const table = el('div', 'brew-table');
  place(table, L.table);
  root.appendChild(table);
  hasImage(G.assets.teaTable).then((ok) => {
    if (ok) table.style.backgroundImage = `url("${G.assets.teaTable}")`;
    else table.remove();
  });

  // 찻잔 + 찻물 + 김. 들어 올릴 때 이 상자가 통째로 움직인다
  const cupScale = L.cup.w / 220;
  const wrap = el('div', 'drink-cup-wrap');
  place(wrap, L.cup);
  root.appendChild(wrap);

  const cup = el('div', 'drink-cup');
  paintSprite(cup, G.assets.cupFront);
  wrap.appendChild(cup);

  const liquid = el('canvas', 'drink-liquid');
  liquid.width = 220;
  liquid.height = 160;
  wrap.appendChild(liquid);
  const lctx = liquid.getContext('2d');

  const steam = el('div', 'drink-cup-steam');
  Object.assign(steam.style, {
    left: `${L.cupInner.cx * cupScale - 60}px`,
    top: `${L.cupInner.cy * cupScale - 150}px`,
  });
  const steamMore = el('div', 'drink-steam-more');
  addPuffs(steam, 3, 0);
  addPuffs(steamMore, 3, 0.65);
  steam.appendChild(steamMore);
  wrap.appendChild(steam);

  const vignette = el('div', 'drink-vignette');
  vignette.style.background =
    `radial-gradient(ellipse at center, rgba(0, 0, 0, 0) 42%, ${hexAlpha(tea.color, D.vignetteAlpha)} 100%)`;
  root.appendChild(vignette);

  const caption = el('p', 'drink-caption');
  root.appendChild(caption);

  const hint = el('div', 'first-hint drink-hint', G.text.drinkHint);
  root.appendChild(hint);

  const hit = el('div', 'hotspot drink-hit');
  const pad = D.hitPad;
  Object.assign(hit.style, {
    left: `${L.cup.x - pad}px`,
    top: `${L.cup.y - pad}px`,
    width: `${L.cup.w + pad * 2}px`,
    height: `${L.cup.h + pad * 2}px`,
  });
  root.appendChild(hit);

  let fill = L.maxFill;
  let sipIndex = 0;
  let busy = false;
  let ended = false;
  let destroyed = false;
  let hintShown = false;
  let sipStartedAt = 0;
  let captionTimer = 0;
  let hintTimer = 0;

  const liftDx = D.liftTo.x - (L.cup.x + L.cup.w / 2);
  const liftDy = D.liftTo.y - (L.cup.y + L.cup.h);

  hit.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    trySip();
  });
  const onKeyDown = (e) => {
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    trySip();
  };
  window.addEventListener('keydown', onKeyDown);

  function trySip() {
    if (destroyed || busy || ended || sipIndex >= D.sips.length) return;
    if (sipIndex > 0 && performance.now() - sipStartedAt < T.sipGap) return;
    hideHint();
    const index = sipIndex;
    sipIndex += 1;
    busy = true;
    sipStartedAt = performance.now();
    // 한 모금마다 프로필 표정: 첫째·둘째 모금 웃음, 마지막 모금 놀람 → 웃음
    if (window.Profile) window.Profile.react(G.profile.sipFaces[index] || 'smile');
    playSip(index);
  }

  async function playSip(index) {
    const from = fill;
    const to = D.sips[index];
    showCaption(G.text.sipNames[index]);

    if (index === 0) {
      steamMore.style.transition = `opacity ${T.sipLift}ms ease`;
      steam.classList.add('rich');
    }
    if (index === 1) fadeOpacity(vignette, 1, T.vignetteIn);
    if (index === 2) fadeOpacity(steam, 0, T.sipLift + T.sipDrink + T.sipLower);

    await tween(T.sipLift, (t) => pose(easeInOut(t), 0));
    if (destroyed) return;

    window.Sfx.play('gulp');
    // 마시는 순간: 빛이 확 번졌다가
    setGlow(D.glowPeak[index], D.dimPeak[index], T.sipDrink);
    await tween(T.sipDrink, (t) => {
      fill = from + (to - from) * easeInOut(t);
    });
    if (destroyed) return;
    fill = to;

    if (index === 0) {
      steamMore.style.transition = `opacity ${T.sipLower}ms ease`;
      steam.classList.remove('rich');
    }
    if (index === 2) brightenBg();

    // 잔을 내려놓으며 조금 가라앉아 그 밝기로 남음
    setGlow(D.glowRest[index], D.dimRest[index], T.glowSettle);
    await tween(T.sipLower, (t) => pose(1 - easeInOut(t), index === 2 ? landHop(t) : 0));
    if (destroyed) return;
    pose(0, 0);

    if (index === 1) fadeOpacity(vignette, 0, T.vignetteOut);

    if (index === D.sips.length - 1) {
      finishDrink();
      return;
    }
    busy = false;
  }

  async function finishDrink() {
    if (ended) return;
    ended = true;
    await wait(T.drinkEnd);
    if (destroyed) return;
    const drunk = window.Save.get('drunkTeas');
    const list = Array.isArray(drunk) ? drunk : [];
    const firstTime = !list.includes(tea.id);
    if (firstTime) window.Save.set('drunkTeas', list.concat(tea.id));
    window.Save.set('pendingLetter', firstTime ? tea.id : null);
    window.Save.set('lastDrunkTea', tea.id);
    window.Stage.go(() => window.Scenes.letter());
  }

  // p: 0 제자리, 1 들어 올림. hop: 내려놓을 때 통 튀는 높이
  function pose(p, hop) {
    if (p <= 0.0001 && hop === 0) {
      wrap.style.transform = '';
      return;
    }
    const scale = 1 + (D.liftScale - 1) * p;
    wrap.style.transform = `translate(${liftDx * p}px, ${liftDy * p + hop}px) scale(${scale})`;
  }

  function landHop(t) {
    const span = T.sipBounce / T.sipLower;
    const start = 1 - span;
    if (t <= start) return 0;
    const u = (t - start) / span;
    return -D.bounce * Math.sin(u * Math.PI);
  }

  function easeInOut(t) {
    return t * t * (3 - 2 * t);
  }

  function tween(ms, step) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      function tick(now) {
        if (destroyed) { resolve(); return; }
        const t = Math.min(1, (now - t0) / ms);
        step(t);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      }
      requestAnimationFrame(tick);
    });
  }

  function setGlow(glowOpacity, dimOpacity, ms) {
    glow.style.transition = `opacity ${ms}ms ease-in-out`;
    dim.style.transition = `opacity ${ms}ms ease-in-out`;
    requestAnimationFrame(() => {
      if (destroyed) return;
      glow.style.opacity = String(glowOpacity);
      dim.style.opacity = String(dimOpacity);
    });
  }

  function fadeOpacity(node, target, ms) {
    node.style.transition = `opacity ${ms}ms ease`;
    requestAnimationFrame(() => {
      if (!destroyed) node.style.opacity = String(target);
    });
  }

  // 창밖 blur(6px)를 2/3로 줄이고 조금 밝힌다
  function brightenBg() {
    bg.style.transition = `filter ${T.drinkBrighten}ms ease`;
    requestAnimationFrame(() => {
      if (!destroyed) bg.style.filter = 'blur(4px) brightness(1)';
    });
  }

  function showCaption(text) {
    caption.textContent = text;
    caption.classList.add('visible');
    clearTimeout(captionTimer);
    captionTimer = setTimeout(() => {
      if (!destroyed) caption.classList.remove('visible');
    }, T.sipCaption);
  }

  function hideHint() {
    if (!hintShown) return;
    hintShown = false;
    hint.classList.remove('visible');
  }

  function addPuffs(parent, count, phase) {
    for (let i = 0; i < count; i++) {
      const puff = el('div', 'brew-steam-puff');
      puff.style.animationDelay = `${phase + i * 1.3}s`;
      puff.style.marginLeft = `${-24 + (i - (count - 1) / 2) * 22}px`;
      puff.style.transition = `background-color ${T.sipLower}ms ease`;
      parent.appendChild(puff);
    }
  }

  function hexAlpha(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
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

  function frame(now) {
    if (destroyed) return;
    window.CupLiquid.draw(lctx, fill, now, pal, L.cupInner, L.maxFill, false);
    requestAnimationFrame(frame);
  }

  function start() {
    hintTimer = setTimeout(() => {
      if (destroyed || sipIndex > 0) return;
      hint.classList.add('visible');
      hintShown = true;
    }, T.drinkHintDelay);
  }

  function destroy() {
    destroyed = true;
    clearTimeout(captionTimer);
    clearTimeout(hintTimer);
    window.removeEventListener('keydown', onKeyDown);
  }

  requestAnimationFrame(frame);

  return { el: root, start, destroy, click: false }; // 이 장면에선 딸깍 소리 없음
};
