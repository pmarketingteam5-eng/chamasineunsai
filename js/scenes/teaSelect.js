/*
 * S2 찻잎 고르기
 *   - 닫힌 상자로 시작 → 잠깐 뒤 뚜껑이 열리며 찻잎이 보임 (S1에서 닫힌 채 커져서 이어짐)
 *   - 차 상자 5칸. 아직 마시지 않은 차에는 봉인 아이콘
 *   - 칸을 고르면 아래에 차 카드. '이 차로 할게요'는 저장 후 안내만
 */
window.Scenes = window.Scenes || {};

window.Scenes.teaSelect = function () {
  const G = window.GAME;
  const { el, paintBackground, hasImage, toast, wait } = window.Stage;
  const root = el('div', 'tea-select pre-open'); // pre-open: 뚜껑이 열리기 전 (찻잎·봉인 숨김, 못 누름)
  const layout = G.teaSelect;
  const scale = layout.scale;

  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  root.appendChild(el('div', 'tea-dim'));

  const box = el('div', 'select-box');
  place(box, layout.box);
  paintSprite(box, G.assets.teaBoxClosed);
  new Image().src = G.assets.teaBox;
  root.appendChild(box);

  const drunk = window.Save.get('drunkTeas');
  const drunkIds = Array.isArray(drunk) ? drunk : [];
  const icons = [];
  let chosen = null;

  G.teas.forEach((tea, i) => {
    const slot = G.teaBox.slots[i];
    const iconSize = slot.iconSize * scale;

    const icon = el('div', 'tea-leaf');
    icon.style.transition = `transform ${G.timing.slotLift}ms ease, opacity 220ms ease`;
    Object.assign(icon.style, {
      left: `${layout.box.x + slot.cx * scale - iconSize / 2}px`,
      top: `${layout.box.y + slot.cy * scale - iconSize / 2}px`,
      width: `${iconSize}px`,
      height: `${iconSize}px`,
    });
    paintSprite(icon, G.assets.leafIcons[i]);
    root.appendChild(icon);
    icons.push(icon);

    if (!drunkIds.includes(tea.id)) {
      const seal = el('div', 'tea-seal');
      const slotX = layout.box.x + slot.x * scale;
      const slotY = layout.box.y + slot.y * scale;
      const slotW = slot.w * scale;
      const slotH = slot.h * scale;
      Object.assign(seal.style, {
        left: `${slotX + slotW - layout.seal}px`,
        top: `${slotY + slotH - layout.seal}px`,
        width: `${layout.seal}px`,
        height: `${layout.seal}px`,
      });
      paintSprite(seal, G.assets.sealIcon);
      root.appendChild(seal);
    }

    const hit = el('button', 'hotspot');
    hit.type = 'button';
    hit.setAttribute('aria-label', tea.name);
    Object.assign(hit.style, {
      left: `${layout.box.x + slot.x * scale}px`,
      top: `${layout.box.y + slot.y * scale}px`,
      width: `${slot.w * scale}px`,
      height: `${slot.h * scale}px`,
    });
    hit.addEventListener('pointerup', () => selectTea(i));
    root.appendChild(hit);
  });

  const card = el('div', 'frame tea-card');
  card.style.top = `${layout.cardTop}px`;
  card.style.transition = `opacity ${G.timing.teaCard}ms ease`;
  const text = el('div', 'tea-card-text');
  const nameEl = el('p', 'tea-card-name', '');
  const tasteEl = el('p', 'tea-card-taste', '');
  text.append(nameEl, tasteEl);
  const confirm = el('button', 'paper-button', G.text.chooseThisTea);
  confirm.type = 'button';
  confirm.disabled = true;
  confirm.addEventListener('pointerup', () => {
    if (!chosen) return;
    window.Save.set('selectedTea', chosen);
    window.Stage.go(() => window.Scenes.addLeaves());
  });
  card.append(text, confirm);
  root.appendChild(card);

  // 아직 아무것도 안 골랐을 때: 상자 아래 안내 + 찻잎들이 차례로 살랑살랑
  const hint = el('div', 'first-hint tea-pick-hint', G.text.teaPickHint);
  hint.style.top = `${layout.cardTop + 40}px`;
  root.appendChild(hint);
  icons.forEach((icon, i) => {
    icon.classList.add('beckon');
    icon.style.animationDelay = `${i * 180}ms`;
  });

  const back = el('button', 'paper-chip scene-back', G.text.back);
  back.type = 'button';
  back.addEventListener('pointerup', () => {
    window.Stage.go(() => window.Scenes.table());
  });
  root.appendChild(back);

  function selectTea(index) {
    const tea = G.teas[index];
    chosen = tea.id;
    hint.classList.remove('visible');
    icons.forEach((icon) => icon.classList.remove('beckon'));
    icons.forEach((icon, i) => {
      icon.style.transform = i === index ? `translateY(-${layout.lift}px)` : 'translateY(0)';
    });
    nameEl.textContent = tea.name;
    tasteEl.textContent = tea.taste;
    confirm.disabled = false;
    card.classList.add('visible');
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

  // 들어오자마자 뚜껑이 열림 → 찻잎이 나타나고 → 안내
  async function start() {
    await wait(G.timing.boxOpenDelay);
    box.style.backgroundImage = `url("${G.assets.teaBox}")`;
    box.classList.add('opening');
    root.classList.remove('pre-open');
    await wait(G.timing.boxOpen);
    box.classList.remove('opening');
    setTimeout(() => { if (!chosen) hint.classList.add('visible'); }, G.timing.teaPickHintDelay);
  }

  return { el: root, start };
};
