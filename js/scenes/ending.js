/*
 * E. 엔딩 (차 5종을 모두 마신 뒤 해금)
 *   1. 마지막 쪽지 (봉투 → 편지지)
 *   2. 도장판 완성: 다섯 칸에 도장이 하나씩 찍힘
 *   3. 창밖이 환해지며 크레딧 한 줄 → S0
 *   처음 본 뒤에는 S0 도장판에서 '엔딩 보기'로 다시 볼 수 있음
 */
window.Scenes = window.Scenes || {};

window.Scenes.ending = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, waitForTap } = window.Stage;
  const T = G.timing;

  const root = el('div', 'ending-scene');
  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  const dim = el('div', 'letter-dim');
  root.appendChild(dim);

  let destroyed = false;

  async function start() {
    // 1. 마지막 쪽지
    await window.LetterReader.read(root, {
      lines: G.lastNote,
      label: G.text.lastNoteLabel,
      caption: G.text.lastNoteCaption,
      envelope: true,
    });
    if (destroyed) return;

    // 2. 도장판 완성
    const panel = el('div', 'panel stamp-panel');
    const board = window.StampBoard.create({ scale: G.stampBoard.scaleInScene });
    panel.appendChild(board.el);
    root.appendChild(panel);
    await wait(30);
    panel.classList.add('visible');
    await wait(T.stampBoardIn);
    const dates = window.StampBoard.dates();
    for (const t of G.teas) {
      if (destroyed) return;
      await board.stampIn(t.id, dates[t.id]);
      await wait(T.endingStampGap);
    }
    window.Save.set('endingSeen', true);
    const hint = el('div', 'tap-hint', G.text.tapToContinue);
    panel.appendChild(hint);
    setTimeout(() => hint.classList.add('visible'), T.letterHintDelay);
    await waitForTap(root);
    hint.remove();
    panel.classList.remove('visible');
    await wait(700);
    panel.remove();
    if (destroyed) return;

    // 3. 크레딧 → S0
    await credit();
    if (!destroyed) window.Stage.go(() => window.Scenes.cafe());
  }

  // 창밖이 밝아지고 크레딧 한 줄이 떠올랐다 사라짐
  async function credit() {
    dim.style.transition = `opacity ${T.creditFade}ms ease`;
    bg.style.transition = `filter ${T.creditFade}ms ease`;
    dim.style.opacity = '0';
    bg.style.filter = 'blur(0px)';
    const c = el('p', 'ending-credit', G.text.credit);
    root.appendChild(c);
    await wait(T.creditFade);
    c.classList.add('visible');
    await wait(T.creditHold);
    c.classList.remove('visible');
    await wait(T.creditFade);
  }

  function destroy() {
    destroyed = true;
  }

  return { el: root, start, destroy };
};
