/*
 * S1 테이블 클로즈업
 *   - 흐린 창밖 배경 위에 다탁과 소품
 *   - 차 상자는 닫혀 있고, 누르면 닫힌 채로 커지며 S2로 (뚜껑은 S2에서 열림). '돌아가기'는 S0
 */
window.Scenes = window.Scenes || {};

window.Scenes.table = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, hasImage } = window.Stage;
  const root = el('div', 'table-scene');

  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);

  // 다탁 그림이 없으면 화면 아래 1/3에 임시 탁자
  const surface = el('div', 'table-surface');
  place(surface, G.table.surface);
  root.appendChild(surface);

  const art = el('div', 'table-closeup');
  root.appendChild(art);
  hasImage(G.assets.tableCloseup).then((ok) => {
    if (!ok) return;
    art.style.backgroundImage = `url("${G.assets.tableCloseup}")`;
    surface.remove();
  });

  const teapot = prop(G.table.teapot, G.assets.teapotSide);
  const cup = prop(G.table.cup, G.assets.cupFront);
  const letter = prop(G.table.letter, G.assets.envelopeClosed);

  const box = el('button', 'hotspot tea-box-hit');
  box.type = 'button';
  box.setAttribute('aria-label', G.text.teaBoxLabel);
  place(box, G.table.teaBox);
  box.style.animationDuration = `${G.timing.boxBob}ms`;
  // 닫힌 상자. 누르면 닫힌 채로 커지고, S2에 가서 뚜껑이 열림
  paintSprite(box, G.assets.teaBoxClosed);
  new Image().src = G.assets.teaBox; // S2에서 열 그림 미리 불러 두기
  root.appendChild(box);

  // 차 상자 바로 위에 뜨는 안내 한 줄
  const hint = el('div', 'first-hint table-hint', G.text.teaBoxHint);
  const hb = G.table.teaBox;
  Object.assign(hint.style, {
    left: `${hb.x + hb.w / 2}px`,
    bottom: `${G.height - hb.y + G.table.hintGap}px`,
  });
  root.appendChild(hint);
  hint.style.transition = `opacity ${G.timing.teaBoxHintIn}ms ease`;
  setTimeout(() => hint.classList.add('visible'), G.timing.teaBoxHintDelay);

  const back = el('button', 'paper-chip scene-back', G.text.back);
  back.type = 'button';
  root.appendChild(back);

  let opening = false;
  back.addEventListener('pointerup', () => {
    if (opening) return;
    window.Stage.go(() => window.Scenes.cafe());
  });
  box.addEventListener('pointerup', openBox);

  async function openBox() {
    if (opening) return;
    opening = true;
    box.disabled = true;
    hint.style.transition = 'opacity 300ms ease';
    hint.classList.remove('visible');
    box.style.animation = 'none';

    const fade = `opacity ${G.timing.toSelect}ms ease`;
    [teapot, cup, letter, back, surface, art].forEach((node) => {
      if (!node.isConnected) return;
      node.style.transition = fade;
      node.style.opacity = '0';
    });
    const move = ['left', 'top', 'width', 'height']
      .map((p) => `${p} ${G.timing.toSelect}ms ease`)
      .join(', ');
    box.style.transition = move;
    await wait(30);
    place(box, G.teaSelect.box);
    await wait(G.timing.toSelect);
    window.Stage.go(() => window.Scenes.teaSelect(), { fade: G.timing.toSelectFade });
  }

  function prop(rect, src) {
    const node = el('div', 'table-prop');
    place(node, rect);
    paintSprite(node, src);
    root.appendChild(node);
    return node;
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

  return { el: root };
};
