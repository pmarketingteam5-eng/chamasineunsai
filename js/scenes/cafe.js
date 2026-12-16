/*
 * S0 카페 창가 — 시작 화면 (이번 단계에서는 최소 기능만)
 *   - 고른 배경, 마루 위 편지 봉투
 *   - '차 한 잔 하기' 버튼, 마루 탭 → S1 테이블 클로즈업
 *   - 오른쪽 위 아이콘: 도장판(D), 설정(창밖 풍경 바꾸기)
 *   - 왼쪽 벽 작은 응원 보드: 쪽지 1장이 10초마다 바뀜, 탭하면 B 응원 보드
 */
window.Scenes = window.Scenes || {};

window.Scenes.cafe = function (opts = {}) {
  const G = window.GAME;
  const { el, wait, paintBackground, hasImage, toast } = window.Stage;
  const root = el('div', 'cafe');

  // 배경
  const bg = el('div', 'cafe-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  if (opts.arriving) bg.style.filter = 'brightness(0.75)';
  root.appendChild(bg);

  // 마루 위에 놓인 할아버지의 편지
  const lp = G.cafe.letter;
  const letter = el('div', 'cafe-letter');
  Object.assign(letter.style, { left: `${lp.x}px`, top: `${lp.y}px`, width: `${lp.w}px`, height: `${lp.h}px` });
  hasImage(G.assets.envelopeClosed).then((ok) => {
    if (ok) letter.style.backgroundImage = `url("${G.assets.envelopeClosed}")`;
    else letter.classList.add('placeholder-sprite');
  });
  root.appendChild(letter);

  // 탭할 수 있는 테이블 영역 (보이지 않음, 주소에 ?debug 를 붙이면 테두리 표시)
  const ta = G.cafe.tableArea;
  const table = el('button', 'hotspot');
  table.type = 'button';
  table.setAttribute('aria-label', '테이블');
  Object.assign(table.style, { left: `${ta.x}px`, top: `${ta.y}px`, width: `${ta.w}px`, height: `${ta.h}px` });
  root.appendChild(table);

  // 왼쪽 벽에 걸린 작은 응원 보드: 쪽지 1장, 10초마다 천천히 바뀜. 탭하면 B
  const wb = G.cheer.wallBoard;
  const wall = el('button', 'wall-board');
  wall.type = 'button';
  wall.setAttribute('aria-label', G.text.cheerBoardTitle);
  Object.assign(wall.style, { left: `${wb.x}px`, top: `${wb.y}px`, width: `${wb.w}px`, height: `${wb.h}px` });
  const wallNote = el('div', 'wall-note');
  const wallText = el('p', 'wall-note-text', '');
  wallNote.appendChild(wallText);
  wall.append(el('span', 'wall-board-title', G.text.cheerBoardTitle), wallNote);
  root.appendChild(wall);
  let wallNotes = window.CheerBoard.notes();
  let wallIdx = 0;
  function showWallNote() {
    if (!wallNotes.length) return;
    wallText.textContent = wallNotes[wallIdx % wallNotes.length].text;
    wallNote.style.setProperty('--tilt', `${[-3, 2, -1.5, 2.5][wallIdx % 4]}deg`);
  }
  showWallNote();
  // 서버가 켜져 있으면 모두의 쪽지를 불러와 다음 차례부터 섞어 보여 줌
  window.CheerBoard.load().then((list) => { if (list.length) wallNotes = list; });
  const wallTimer = setInterval(async () => {
    if (!wall.isConnected) { clearInterval(wallTimer); return; }
    wallNote.classList.add('fading');
    await wait(800);
    wallIdx += 1;
    showWallNote();
    wallNote.classList.remove('fading');
  }, G.timing.cheerPreview);

  // 아래 가운데 버튼
  const teaBtn = el('button', 'paper-button tea-button', G.text.teaButton);
  teaBtn.type = 'button';
  root.appendChild(teaBtn);

  // 오른쪽 위 아이콘 2개
  const icons = el('div', 'corner-icons');
  const stampBtn = el('button', 'paper-chip', '도장판');
  const settingsBtn = el('button', 'paper-chip', '설정');
  stampBtn.type = settingsBtn.type = 'button';
  icons.append(stampBtn, settingsBtn);
  root.appendChild(icons);

  let leaving = false;
  async function orderTea() {
    if (leaving) return;
    leaving = true;
    // 마루 쪽으로 확대되며 S1으로 크로스페이드
    const area = G.cafe.tableArea;
    root.style.transformOrigin = `${area.x + area.w / 2}px ${area.y + area.h / 2}px`;
    root.animate(
      [{ transform: 'scale(1)' }, { transform: `scale(${G.table.zoom})` }],
      { duration: G.timing.toTable, easing: 'ease', fill: 'forwards' }
    );
    await wait(G.timing.toTable - G.timing.toTableFade);
    window.Stage.go(() => window.Scenes.table(), { fade: G.timing.toTableFade });
  }
  table.addEventListener('pointerup', orderTea);
  teaBtn.addEventListener('pointerup', orderTea);
  stampBtn.addEventListener('pointerup', () => {
    if (leaving) return;
    window.Stage.go(() => window.Scenes.stampBook());
  });
  settingsBtn.addEventListener('pointerup', openSettings);
  wall.addEventListener('pointerup', () => {
    if (leaving) return;
    window.Stage.go(() => window.Scenes.cheerBoard());
  });

  // 설정: 창밖 풍경 바꾸기
  function openSettings() {
    const overlay = el('div', 'overlay');
    const card = el('div', 'frame settings-card');
    const body = el('div', 'settings-body');
    body.appendChild(el('h2', 'settings-title', '창밖 풍경'));
    const options = el('div', 'settings-options');
    G.backgrounds.forEach((b) => {
      const opt = el('button', 'paper-button small', b.name);
      opt.type = 'button';
      if (window.Save.get('background') === b.id) opt.classList.add('selected');
      opt.addEventListener('pointerup', async () => {
        window.Save.set('background', b.id);
        options.querySelectorAll('button').forEach((x) => x.classList.remove('selected'));
        opt.classList.add('selected');
        bg.style.transition = 'opacity 400ms ease';
        bg.style.opacity = '0';
        await wait(400);
        await paintBackground(bg, b.id);
        bg.style.opacity = '1';
      });
      options.appendChild(opt);
    });
    const close = el('button', 'paper-chip close', '닫기');
    close.type = 'button';
    close.addEventListener('pointerup', () => overlay.remove());
    body.append(options, close);
    card.appendChild(body);
    overlay.appendChild(card);
    root.appendChild(overlay);
  }

  async function start() {
    if (opts.arriving) {
      // 카페가 천천히 밝아짐
      bg.style.transition = `filter ${G.timing.brighten}ms ease`;
      await wait(30);
      bg.style.filter = 'brightness(1)';
      await wait(G.timing.brighten);
    }
    teaBtn.classList.add('visible');
    icons.classList.add('visible');
  }

  function destroy() {
    clearInterval(wallTimer);
  }

  return { el: root, start, destroy };
};
