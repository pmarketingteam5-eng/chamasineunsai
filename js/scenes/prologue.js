/*
 * 프롤로그 (첫 실행에서만)
 *   1. 편지 도착      — 검은 화면에 닫힌 봉투와 자막
 *   2. 첫 쪽지        — 봉투가 열리고 편지지가 올라와 할아버지의 글이 세로로 한 줄씩
 *   3. 캐릭터 고르기(P2) — js/scenes/characterSelect.js
 *   4. 옷장(P3)          — js/scenes/wardrobe.js
 *   5. 배경 선택(P1)     — 옷을 다 고른 뒤 Scenes.prologue({ chooseOnly: true }) 로 다시 들어와 이 단계만.
 *                          고른 창밖 풍경이 떠올랐다 흐려지며 S1 다탁으로
 */
window.Scenes = window.Scenes || {};

window.Scenes.prologue = function (opts = {}) {
  const G = window.GAME;
  const { el, wait, showLines, waitForTap, paintBackground, hasImage } = window.Stage;
  const root = el('div', 'prologue');

  // '화면을 눌러 계속' 안내를 조금 늦게 띄우기
  function showHint(parent, delay = G.timing.hintDelay) {
    const hint = el('div', 'tap-hint', G.text.tapToContinue);
    parent.appendChild(hint);
    setTimeout(() => hint.classList.add('visible'), delay);
    return hint;
  }

  async function fadeOutAndRemove(node, ms = 600) {
    node.style.transition = `opacity ${ms}ms ease`;
    node.style.opacity = '0';
    await wait(ms);
    node.remove();
  }

  // 이미지가 있으면 배경으로, 없으면 임시 그림
  function setSprite(node, src) {
    hasImage(src).then((ok) => {
      if (ok) {
        node.style.backgroundImage = `url("${src}")`;
        node.classList.remove('placeholder-sprite');
      } else {
        node.classList.add('placeholder-sprite');
      }
    });
  }

  // 1. 편지 도착 — 닫힌 봉투와 자막
  let envelope = null;
  async function stepArrival() {
    const panel = el('div', 'panel panel-arrival');
    envelope = el('div', 'envelope');
    setSprite(envelope, G.assets.envelopeClosed);
    const lines = el('div', 'caption-lines');
    panel.append(envelope, lines);
    root.appendChild(panel);

    await wait(300);
    envelope.classList.add('visible');
    await wait(900);
    await showLines(lines, G.text.arrival, 'caption');
    const hint = showHint(panel);
    await window.Sfx.tap(root, 'tear'); // 봉투 뜯는 소리 (딸깍 대신)
    hint.remove();
    lines.style.transition = 'opacity 500ms ease';
    lines.style.opacity = '0';
    return panel;
  }

  // 2. 첫 쪽지 — 봉투가 열리고 편지지가 올라와 세로로 한 줄씩
  async function stepFirstNote(panel) {
    const T = G.timing;
    const LP = G.letterPaper;

    // 봉투 열기: 살짝 튀었다가 열린 봉투로 바뀜
    envelope.classList.add('bounce');
    await wait(T.envelopeOpen / 2);
    setSprite(envelope, G.assets.envelopeOpen);
    await wait(T.envelopeOpen / 2);

    // 편지지
    const s = LP.displayHeight / LP.height; // 원본 → 화면 배율
    const paper = el('div', 'letter-paper');
    setSprite(paper, G.assets.letterPaper);
    Object.assign(paper.style, {
      width: `${LP.width * s}px`,
      height: `${LP.height * s}px`,
    });

    // 괘선 사이 칸에 맞춘 세로쓰기 글 영역
    const colW = (LP.guideRight - LP.guideLeft) / LP.columns; // 한 칸 너비(원본)
    const text = el('div', 'letter-text');
    Object.assign(text.style, {
      top: `${LP.guideTop * s}px`,
      height: `${(LP.guideBottom - LP.guideTop) * s}px`,
      right: `${(LP.width - LP.guideRight) * s}px`,
      width: `${(LP.guideRight - LP.guideLeft) * s}px`,
      lineHeight: `${colW * s}px`,
    });
    paper.appendChild(text);
    panel.appendChild(paper);

    await wait(30);
    envelope.classList.add('away');
    paper.classList.add('visible');
    await wait(T.paperRise + 200);

    const letterPace = { fade: T.letterLineFade, perChar: T.letterCharMs, minGap: T.letterLineMin, cut: T.letterGapCut };
    await showLines(text, window.Stage.groupLines(G.text.firstNote), 'letter-line', letterPace);
    await showLines(text, [G.text.firstNoteSign], 'letter-line letter-sign', letterPace);
    showHint(panel, T.letterHintDelay);
    await window.Sfx.tap(root, 'page'); // 다 읽고 넘길 때 종이 소리
    await fadeOutAndRemove(panel, 600);
  }

  // 3. 배경 선택 → 고른 카드 정보 돌려줌
  function stepChoose() {
    return new Promise((resolve) => {
      const panel = el('div', 'panel panel-choose');
      const title = el('h1', 'choose-title', G.text.chooseTitle);
      const row = el('div', 'choose-row');
      const note = el('p', 'choose-note', G.text.chooseNote);
      let chosen = false;

      G.backgrounds.forEach((bg) => {
        const card = el('button', 'bg-card');
        card.type = 'button';
        const thumb = el('div', 'bg-thumb');
        paintBackground(thumb, bg.id);
        const name = el('div', 'bg-name', bg.name);
        const desc = el('div', 'bg-desc', bg.desc);
        card.append(thumb, name, desc);
        card.addEventListener('pointerup', () => {
          if (chosen) return;
          chosen = true;
          card.classList.add('chosen');
          resolve({ id: bg.id, panel, card, thumb });
        });
        row.appendChild(card);
      });

      panel.append(title, row, note);
      root.appendChild(panel);
      requestAnimationFrame(() => panel.classList.add('visible'));
    });
  }

  // 5. 배경을 고른 뒤: 고른 창밖 풍경이 화면 가득 살짝 크게 떠올랐다가 흐려지며 가라앉음.
  //    끝 모습이 S1 다탁 배경(흐린 풍경)과 똑같아서 그 위로 다탁만 스르르 나타남
  async function toTable(choice) {
    const T = G.timing;
    const layer = el('div', 'approach-layer wardrobe-outro');
    paintBackground(layer, choice.id);
    root.appendChild(layer);
    layer.getBoundingClientRect();
    const ms = T.wardrobeOutro;
    layer.style.transition = `opacity ${Math.round(ms * 0.55)}ms ease, transform ${ms}ms cubic-bezier(0.25, 0.6, 0.3, 1), filter ${ms}ms ease`;
    layer.classList.add('in');
    await wait(ms);
    window.Save.set('prologueDone', true);
    window.Stage.go(() => window.Scenes.table(), { fade: T.wardrobeToTable });
  }

  async function run() {
    if (opts.chooseOnly) {
      // 옷장(P3) 다음: 배경 고르기만
      const choice = await stepChoose();
      window.Save.set('background', choice.id);
      await wait(500);  // 고른 카드가 빛나는 모습을 잠깐 보여 준 뒤
      await toTable(choice);
      return;
    }
    const panel = await stepArrival();
    await stepFirstNote(panel);
    // 편지를 다 읽으면 캐릭터 고르기 → 옷장 → 배경 고르기 순서
    window.Stage.go(() => window.Scenes.characterSelect());
  }

  // 할아버지 첫 편지를 읽는 동안은 배경음악 없음 (배경만 고르러 다시 올 땐 계속 흐름)
  return { el: root, start: run, profile: false, bgm: opts.chooseOnly ? undefined : false };
};
