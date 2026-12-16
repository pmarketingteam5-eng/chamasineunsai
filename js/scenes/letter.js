/*
 * S7 편지 → 도장 → 마무리
 *   1. 그 차를 처음 다 마신 날만: 차 이름이 적힌 봉투 → 편지 (LetterReader)
 *   2. 처음 마신 차면: 도장판이 나오고 그 차 도장이 '쿵' 찍힘 (날짜 저장)
 *   3. 응원의 한마디 (하루에 한 번만 물어봄): 입력(최대 40자) + '남기기' / '다음에'
 *      남기기 전에 CheerFilter 로 자동 검사. 남긴 글은 이 브라우저(myCheers)와 서버(켜져 있으면)에 저장 → 바로 응원 보드(B)가 열려 내 쪽지가 반짝
 *   4. 다섯 칸이 다 찼고 엔딩을 아직 안 봤으면 → E 엔딩
 *      아니면 마무리 카드: '한 잔 더'(S1) / '창가에 앉아 있기'(S0)
 */
window.Scenes = window.Scenes || {};

window.Scenes.letter = function () {
  const G = window.GAME;
  const { el, wait, paintBackground, waitForTap } = window.Stage;
  const T = G.timing;

  const pendingId = window.Save.get('pendingLetter'); // 처음 마신 차면 그 차 id
  const teaId = pendingId || window.Save.get('lastDrunkTea') || window.Save.get('selectedTea');
  const tea = G.teas.find((t) => t.id === teaId) || G.teas[0];

  const root = el('div', 'letter-scene');
  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  const dim = el('div', 'letter-dim');
  root.appendChild(dim);

  let destroyed = false;

  async function start() {
    if (pendingId && G.letters[pendingId]) {
      await window.LetterReader.read(root, {
        lines: G.letters[pendingId],
        label: tea.name,
        envelope: true,
      });
      if (destroyed) return;
      const read = window.Save.get('readLetters');
      const list = Array.isArray(read) ? read : [];
      if (!list.includes(tea.id)) window.Save.set('readLetters', list.concat(tea.id));
      window.Save.set('pendingLetter', null);

    }

    if (pendingId) {
      await stampStep();
      if (destroyed) return;
    }

    if (window.Save.get('cheerAskedDate') !== window.StampBoard.today()) {
      await cheerStep();
      if (destroyed) return;
    }

    const drunk = window.Save.get('drunkTeas') || [];
    if (pendingId && drunk.length >= G.teas.length && !window.Save.get('endingSeen')) {
      window.Stage.go(() => window.Scenes.ending());
      return;
    }
    showClosing();
  }

  // ----- 도장 찍기 -----
  async function stampStep() {
    const panel = el('div', 'panel stamp-panel');
    const board = window.StampBoard.create({ scale: G.stampBoard.scaleInScene });
    const dates = window.StampBoard.dates();
    const drunk = window.Save.get('drunkTeas') || [];
    drunk.forEach((id) => {
      if (id !== tea.id) board.set(id, dates[id]);
    });
    const caption = el('p', 'stamp-caption', '');
    panel.append(board.el, caption);
    root.appendChild(panel);

    await wait(30);
    panel.classList.add('visible');
    await wait(T.stampBoardIn);
    if (destroyed) return;

    // 처음 마신 날짜 저장 후 '쿵'
    const date = dates[tea.id] || window.StampBoard.today();
    window.Save.set('stampDates', Object.assign({}, dates, { [tea.id]: date }));
    await board.stampIn(tea.id, date);
    // 도장이 '쿵' 찍히면 프로필이 놀랐다가 웃음
    if (window.Profile) window.Profile.react(['surprised', 'smile']);

    caption.textContent = G.text.stampGot
      .replace('{tea}', tea.name)
      .replace('{n}', String(drunk.length))
      .replace('{total}', String(G.teas.length));
    caption.classList.add('visible');

    const hint = el('div', 'tap-hint', G.text.tapToContinue);
    panel.appendChild(hint);
    setTimeout(() => hint.classList.add('visible'), T.letterHintDelay);
    await waitForTap(root);
    hint.remove();
    panel.classList.remove('visible');
    await wait(700);
    panel.remove();
  }

  // ----- 응원의 한마디 (S7 에서는 하루에 한 번만 물어봄. 보드에서는 언제든 남길 수 있음) -----
  async function cheerStep() {
    window.Save.set('cheerAskedDate', window.StampBoard.today());
    const posted = await window.CheerWrite.open(root, { teaId: tea.id });
    // 남긴 직후 응원 보드를 열어 내 쪽지가 붙은 걸 보여 줌 (B)
    if (posted && !destroyed) await window.CheerBoard.open(root, { highlightNew: true });
  }

  // ----- 마무리 -----
  function showClosing() {
    const card = el('div', 'frame letter-end-card');
    const title = el('p', 'letter-end-title', G.text.letterEndTitle);
    const row = el('div', 'letter-end-row');
    const again = el('button', 'paper-button', G.text.oneMore);
    const stay = el('button', 'paper-button', G.text.stayByWindow);
    again.type = 'button';
    stay.type = 'button';
    row.append(again, stay);
    card.append(title, row);
    root.appendChild(card);
    requestAnimationFrame(() => card.classList.add('visible'));

    let gone = false;
    again.addEventListener('pointerup', () => {
      if (gone) return;
      gone = true;
      window.Stage.go(() => window.Scenes.table());
    });
    stay.addEventListener('pointerup', () => {
      if (gone) return;
      gone = true;
      window.Stage.go(() => window.Scenes.cafe());
    });
  }

  function destroy() {
    destroyed = true;
  }

  return { el: root, start, destroy };
};
