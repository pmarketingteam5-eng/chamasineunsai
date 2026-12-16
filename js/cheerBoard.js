/*
 * B. 응원 보드 (공용 부품 + 장면)
 *   - 코르크 보드 위에 쪽지가 살짝 기울어져 붙어 있음: 응원의 한마디, 날짜, 마신 차 아이콘
 *   - 위아래로 끌거나(마우스 휠도) 다른 쪽지를 봄
 *   - 내가 남긴 쪽지는 맨 앞. 방금 남긴 쪽지는 한 번 반짝이며 강조
 *   - 답글·좋아요 없음. 다른 사람 쪽지는 길게 누르면 '가리기'
 *   - 내 쪽지에는 '지우기' 버튼 (한 번 더 눌러 확인하면 이 브라우저와 서버에서 지워짐)
 *   - 오른쪽 위 '쪽지 남기기'로 언제든(하루 여러 번) 응원의 한마디를 남길 수 있음
 *
 *   CheerBoard.notes(serverList)   → 보여 줄 쪽지 목록 (내 쪽지 + 서버 쪽지 + 미리 써 둔 쪽지, 가린 것 제외)
 *   await CheerBoard.load()        → 서버에서 불러와 합친 목록
 *   await CheerBoard.open(host, { highlightNew }) → host 위에 보드를 띄우고 '닫기'를 누르면 끝남
 *   Scenes.cheerBoard()            → S0 에서 여는 장면 (닫으면 S0)
 *
 * 서버(config.js server, docs/SERVER_SETUP.md)가 켜져 있으면 모두가 남긴 쪽지를 불러와 함께 보여 줌.
 * 팀이 미리 써 둔 30개(cheerSeeds)는 늘 함께 붙어 있어 보드가 비어 보이지 않음.
 */
window.CheerBoard = (function () {
  // 보여 줄 쪽지: 내 쪽지(이 브라우저) → 서버의 다른 사람 쪽지 → 팀이 미리 써 둔 쪽지. 가린 것은 빼고
  function notes(serverList) {
    const G = window.GAME;
    const hidden = new Set(window.Save.get('hiddenCheers') || []);
    const mineRaw = window.Save.get('myCheers') || [];
    const mine = mineRaw.map((c, i) => ({ ...c, id: `m${i}`, mine: true, index: i })).reverse();
    const mineServerIds = new Set(mineRaw.map((c) => c.serverId).filter(Boolean));
    const others = (serverList || []).filter((n) => !mineServerIds.has(n.serverId));
    const seeds = G.cheerSeeds.map((c, i) => ({ ...c, id: `s${i}` }));
    // 최근 글과 무작위 글을 섞어서: 최근 30일 안의 쪽지는 날짜순, 그보다 오래된 쪽지는 섞어서 뒤에
    const now = Date.now();
    const age = (d) => (now - new Date(d.replace(/\./g, '-')).getTime()) / 86400000;
    const pool = others.concat(seeds);
    const recent = pool.filter((s) => age(s.date) <= 30).sort((a, b) => (a.date < b.date ? 1 : -1));
    const old = shuffle(pool.filter((s) => age(s.date) > 30));
    return mine.concat(recent, old).filter((n) => !hidden.has(n.id));
  }

  // 서버에서 불러와 합친 목록 (서버가 꺼져 있거나 안 되면 이 브라우저 것 + 미리 써 둔 것만)
  async function load() {
    const server = window.CheerServer ? await window.CheerServer.list() : [];
    return notes(server);
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function open(host, opts = {}) {
    const G = window.GAME;
    const { el, wait } = window.Stage;
    return new Promise((resolve) => {
      const layer = el('div', 'cheer-board-layer');
      const frame = el('div', 'cheer-board');
      const title = el('div', 'cheer-board-title', G.text.cheerBoardTitle);
      const scroller = el('div', 'cheer-board-scroll');
      const grid = el('div', 'cheer-board-grid');
      scroller.appendChild(grid);
      frame.append(title, scroller);
      const hint = el('p', 'cheer-board-hint', G.text.cheerBoardHint);
      const close = el('button', 'paper-chip scene-back', G.text.close);
      close.type = 'button';
      // 오른쪽 위 '쪽지 남기기': 하루에 여러 번 남겨도 됨
      const write = el('button', 'paper-chip cheer-write-btn', G.text.cheerWriteButton);
      write.type = 'button';
      layer.append(frame, hint, close, write);
      host.appendChild(layer);

      function render(list, highlight) {
        grid.innerHTML = '';
        list.forEach((n, i) => grid.appendChild(makeNote(n, i, highlight && i === 0 && n.mine)));
        if (!list.length) grid.appendChild(el('p', 'cheer-board-empty', G.text.cheerBoardEmpty));
      }
      const loading = el('p', 'cheer-board-empty', G.text.cheerBoardLoading);
      if (window.CheerServer && window.CheerServer.enabled) grid.appendChild(loading);
      load().then((list) => render(list, opts.highlightNew));

      let writing = false;
      write.addEventListener('pointerup', async () => {
        if (writing || closed) return;
        writing = true;
        const teaId = window.Save.get('lastDrunkTea') || window.Save.get('selectedTea') || G.teas[0].id;
        const posted = await window.CheerWrite.open(layer, {
          teaId,
          prompt: G.text.cheerWritePrompt,
          skipLabel: G.text.close,
        });
        if (posted) {
          render(await load(), true);
          scroller.scrollTop = 0;
        }
        writing = false;
      });

      requestAnimationFrame(() => layer.classList.add('visible'));
      dragScroll(scroller);
      let closed = false;

      close.addEventListener('pointerup', async () => {
        if (closed || writing) return;
        closed = true;
        layer.classList.remove('visible');
        await wait(500);
        layer.remove();
        resolve();
      });
    });
  }

  function makeNote(n, i, highlight) {
    const G = window.GAME;
    const { el } = window.Stage;
    const tea = G.teas.find((t) => t.id === n.teaId) || G.teas[0];
    const idx = G.teas.indexOf(tea);
    const note = el('div', 'cheer-note');
    if (n.mine) note.classList.add('mine');
    // 쪽지마다 조금씩 다르게: 기울기, 종이색, 핀 색 (번호로 정해서 열 때마다 같게)
    const tilt = [-3, 2, -1.5, 3, -2.5, 1, -0.5, 2.5][i % 8];
    note.style.setProperty('--tilt', `${tilt}deg`);
    note.style.background = ['#fbf3dc', '#f6e8c9', '#f3ead9', '#fbefd6', '#f1e4c6'][i % 5];
    const pin = el('span', 'cheer-pin');
    pin.style.background = ['#c0392b', '#3d7a4a', '#c78a1c', '#3a6aa0'][i % 4];
    const text = el('p', 'cheer-note-text', n.text);
    const foot = el('div', 'cheer-note-foot');
    const icon = el('span', 'cheer-note-icon');
    icon.style.backgroundImage = `url("${G.assets.leafIcons[idx]}")`;
    const date = el('span', 'cheer-note-date', n.date);
    foot.append(icon, date);
    if (n.mine) foot.appendChild(el('span', 'cheer-note-mine', G.text.cheerMine));
    note.append(pin, text, foot);
    if (highlight) note.classList.add('highlight');

    // 내 쪽지: '지우기' (한 번 더 눌러 확인)
    if (n.mine) {
      const del = el('button', 'cheer-delete', G.text.cheerDelete);
      del.type = 'button';
      note.appendChild(del);
      let armed = null;
      del.addEventListener('pointerdown', (e) => e.stopPropagation());
      del.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        if (!armed) {
          del.textContent = G.text.cheerDeleteConfirm;
          del.classList.add('armed');
          armed = setTimeout(() => {
            armed = null;
            del.textContent = G.text.cheerDelete;
            del.classList.remove('armed');
          }, 3000);
          return;
        }
        clearTimeout(armed);
        removeMine(n);
        note.classList.add('gone');
        setTimeout(() => note.remove(), 400);
      });
      return note;
    }

    // 다른 사람 쪽지: 길게 누르면 '가리기'
    let timer = null;
    const hideBtn = el('button', 'cheer-hide', G.text.cheerHide);
    hideBtn.type = 'button';
    note.appendChild(hideBtn);
    note.addEventListener('pointerdown', () => {
      timer = setTimeout(() => note.classList.add('show-hide'), G.timing.cheerLongPress);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
      note.addEventListener(ev, () => clearTimeout(timer))
    );
    hideBtn.addEventListener('pointerup', (e) => {
      e.stopPropagation();
      const hidden = window.Save.get('hiddenCheers') || [];
      window.Save.set('hiddenCheers', hidden.concat(n.id));
      // 다른 사람 쪽지면 서버에 '가리기'를 알림 (서로 다른 3명이 가리면 모두에게서 숨겨짐)
      if (!n.mine && n.serverId && window.CheerServer) window.CheerServer.report(n.serverId);
      note.classList.add('gone');
      setTimeout(() => note.remove(), 400);
    });
    return note;
  }

  // 내 쪽지를 이 브라우저 목록에서 빼고, 서버에 올라간 것이면 서버에서도 지움
  function removeMine(n) {
    const list = window.Save.get('myCheers') || [];
    const target = list[n.index];
    if (!target || target.text !== n.text) return;
    list.splice(n.index, 1);
    window.Save.set('myCheers', list);
    if (target.serverId && window.CheerServer) window.CheerServer.remove(target.serverId);
  }

  // 마우스로 끌어서 위아래 스크롤 (휠·터치는 기본으로 됨)
  function dragScroll(box) {
    let startY = 0;
    let startTop = 0;
    let dragging = false;
    box.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragging = true;
      startY = e.clientY;
      startTop = box.scrollTop;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const scale = box.getBoundingClientRect().height / box.offsetHeight || 1;
      box.scrollTop = startTop - (e.clientY - startY) / scale;
    });
    window.addEventListener('pointerup', () => { dragging = false; });
  }

  return { notes, load, open };
})();

window.Scenes = window.Scenes || {};
window.Scenes.cheerBoard = function () {
  const { el, paintBackground } = window.Stage;
  const root = el('div', 'cheerboard-scene');
  const bg = el('div', 'scene-blur-bg');
  paintBackground(bg, window.Save.get('background') || 'hangang');
  root.appendChild(bg);
  root.appendChild(el('div', 'letter-dim'));

  async function start() {
    await window.CheerBoard.open(root);
    window.Stage.go(() => window.Scenes.cafe());
  }
  return { el: root, start };
};
