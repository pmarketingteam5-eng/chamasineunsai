/*
 * D. 다섯 잔 도장판 (S0 오른쪽 위 '도장판'에서 열기)
 *   - 마신 차: 도장 + 처음 마신 날짜. 안 마신 차: 빈 칸
 *   - 도장을 누르면 그 차의 편지를 다시 읽음
 *   - 다섯 칸이 다 차면 아래에 '엔딩 보기'
 */
window.Scenes = window.Scenes || {};

window.Scenes.stampBook = function () {
  const G = window.GAME;
  const { el, wait, paintBackground } = window.Stage;

  const root = el('div', 'stampbook-scene');
  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  root.appendChild(el('div', 'letter-dim'));

  const view = el('div', 'stampbook-view');
  root.appendChild(view);

  let reading = false;
  const board = window.StampBoard.create({ scale: G.stampBoard.scaleInBook, onTap: rereadLetter });
  const dates = window.StampBoard.dates();
  const drunk = window.Save.get('drunkTeas') || [];
  drunk.forEach((id) => board.set(id, dates[id]));
  view.appendChild(board.el);

  const complete = drunk.length >= G.teas.length;
  const note = el('p', 'stampbook-note', drunk.length ? G.text.stampTapToReread : G.text.stampEmpty);
  view.appendChild(note);

  if (complete) {
    // 다섯 칸을 다 채우면 엔딩을 다시 볼 수 있음
    const endingBtn = el('button', 'paper-button stampbook-ending', G.text.watchEnding);
    endingBtn.type = 'button';
    endingBtn.addEventListener('pointerup', () => {
      if (reading) return;
      window.Stage.go(() => window.Scenes.ending());
    });
    view.appendChild(endingBtn);
  }

  const back = el('button', 'paper-chip scene-back', G.text.close);
  back.type = 'button';
  back.addEventListener('pointerup', () => {
    if (reading) return;
    window.Stage.go(() => window.Scenes.cafe());
  });
  root.appendChild(back);

  async function rereadLetter(teaId) {
    if (reading || !G.letters[teaId]) return;
    reading = true;
    view.style.transition = 'opacity 500ms ease';
    view.style.opacity = '0';
    back.style.opacity = '0';
    await wait(500);
    await window.LetterReader.read(root, { lines: G.letters[teaId], envelope: false });
    view.style.opacity = '1';
    back.style.opacity = '1';
    await wait(500);
    reading = false;
  }

  return { el: root };
};
