/*
 * 개발자 메뉴 (편집하면서 확인용)
 *   Shift + S : 메뉴 열기 / 닫기
 *   - 원하는 장면으로 바로 이동 (필요한 저장 상태를 알아서 맞춰 줌)
 *   - 차 고르기: S3~S7 에서 쓸 차
 *   - 빠르게: 우림 5초, 편지 글자 빠르게 (새로고침해도 유지, 끄면 원래대로)
 *   - 도장 전부 채우기 / 비우기
 *   배포할 때는 index.html 에서 devMenu.js 한 줄을 지우면 메뉴가 사라짐
 */
(function () {
  const G = window.GAME;
  const FAST_KEY = 'chamasineunsai_dev_fast';
  const TEA_KEY = 'chamasineunsai_dev_tea';
  const original = {
    brewSeconds: G.timing.brewSeconds,
    letterCharMs: G.timing.letterCharMs,
    letterLineMin: G.timing.letterLineMin,
    letterLineFade: G.timing.letterLineFade,
    letterHintDelay: G.timing.letterHintDelay,
  };

  let fast = read(FAST_KEY) === '1';
  let teaId = read(TEA_KEY) || G.teas[0].id;
  applyFast();

  const panel = document.createElement('div');
  panel.className = 'dev-menu';
  const badge = document.createElement('div');
  badge.className = 'dev-badge';
  badge.textContent = '빠르게';
  window.Stage.stage.append(panel, badge);
  updateBadge();

  const S = () => window.Scenes;
  const scenes = [
    ['프롤로그', () => { window.Save.set('prologueDone', false); return S().prologue; }],
    ['P2 캐릭터 고르기', () => () => S().characterSelect()],
    ['P3 옷장', () => () => S().wardrobe()],
    ['P1 배경 고르기', () => () => S().prologue({ chooseOnly: true })],
    ['S0 창가', () => () => S().cafe()],
    ['S1 다탁', () => () => S().table()],
    ['S2 차 고르기', () => () => S().teaSelect()],
    ['S3 찻잎 넣기', () => { pick(); return () => S().addLeaves(); }],
    ['S4 우림', () => { pick(); return () => S().brew(); }],
    ['S5 따르기', () => { pick(); return () => S().pour(); }],
    ['S6 마시기', () => { pick(); return () => S().drink(); }],
    ['S7 편지 (처음 마신 차)', () => { firstDrink(); return () => S().letter(); }],
    ['S7 다시 마신 차', () => { againDrink(); return () => S().letter(); }],
    ['B 응원 보드', () => () => S().cheerBoard()],
    ['D 도장판', () => () => S().stampBook()],
    ['E 엔딩', () => { fillStamps(); return () => S().ending(); }],
  ];

  function render() {
    panel.innerHTML = '';
    const h = document.createElement('p');
    h.className = 'dev-title';
    h.textContent = '개발자 메뉴  (Shift + S 로 닫기)';
    panel.appendChild(h);

    // 차 고르기
    const teaRow = row('고를 차');
    G.teas.forEach((t) => {
      teaRow.appendChild(btn(t.name, () => { teaId = t.id; write(TEA_KEY, teaId); render(); }, t.id === teaId));
    });

    // 장면 이동
    const sceneBox = document.createElement('div');
    sceneBox.className = 'dev-grid';
    scenes.forEach(([label, make]) => {
      sceneBox.appendChild(btn(label, () => {
        const fn = make();
        close();
        window.Stage.go(fn, { fade: 300 });
      }));
    });
    panel.appendChild(sceneBox);

    // 옵션
    const opt = row('설정');
    opt.appendChild(btn(fast ? '빠르게: 켜짐' : '빠르게: 꺼짐', () => {
      fast = !fast;
      write(FAST_KEY, fast ? '1' : '0');
      applyFast();
      updateBadge();
      render();
    }, fast));
    opt.appendChild(btn('도장 전부 채우기', () => { fillStamps(); window.Stage.toast('도장 5개를 채웠어요'); }));
    opt.appendChild(btn('서버 연결 확인', async () => {
      if (!window.CheerServer || !window.CheerServer.enabled) {
        window.Stage.toast('서버 주소가 비어 있어요 (config.js server)');
        return;
      }
      const r = await window.CheerServer.check();
      window.Stage.toast(r.ok ? `서버 연결 성공! 쪽지 ${r.count}장` : `서버 연결 실패: ${r.error}`);
    }));
    opt.appendChild(btn('응원 다시 묻기', () => {
      window.Save.set('cheerAskedDate', null);
      window.Stage.toast('오늘 응원의 한마디를 다시 물어봐요');
    }));
    opt.appendChild(btn('도장 비우기', () => {
      window.Save.set('drunkTeas', []);
      window.Save.set('stampDates', {});
      window.Save.set('readLetters', []);
      window.Save.set('endingSeen', false);
      window.Stage.toast('도장과 편지 기록을 지웠어요');
    }));
  }

  function row(label) {
    const r = document.createElement('div');
    r.className = 'dev-row';
    const l = document.createElement('span');
    l.className = 'dev-label';
    l.textContent = label;
    r.appendChild(l);
    panel.appendChild(r);
    return r;
  }

  function btn(label, onClick, on) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dev-btn' + (on ? ' on' : '');
    b.textContent = label;
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
    b.addEventListener('pointerup', (e) => e.stopPropagation());
    return b;
  }

  // ----- 저장 상태 맞추기 -----
  function pick() {
    window.Save.set('prologueDone', true);
    window.Save.set('selectedTea', teaId);
  }
  function firstDrink() {
    pick();
    const drunk = (window.Save.get('drunkTeas') || []).filter((id) => id !== teaId);
    window.Save.set('drunkTeas', drunk.concat(teaId));
    const dates = Object.assign({}, window.Save.get('stampDates') || {});
    delete dates[teaId];
    window.Save.set('stampDates', dates);
    window.Save.set('pendingLetter', teaId);
    window.Save.set('lastDrunkTea', teaId);
  }
  function againDrink() {
    pick();
    const drunk = window.Save.get('drunkTeas') || [];
    if (!drunk.includes(teaId)) window.Save.set('drunkTeas', drunk.concat(teaId));
    window.Save.set('pendingLetter', null);
    window.Save.set('lastDrunkTea', teaId);
  }
  function fillStamps() {
    window.Save.set('prologueDone', true);
    window.Save.set('drunkTeas', G.teas.map((t) => t.id));
    const dates = Object.assign({}, window.Save.get('stampDates') || {});
    G.teas.forEach((t) => { if (!dates[t.id]) dates[t.id] = window.StampBoard.today(); });
    window.Save.set('stampDates', dates);
  }

  // ----- 빠르게 -----
  function applyFast() {
    const t = G.timing;
    if (fast) {
      t.brewSeconds = 5;
      t.letterCharMs = 40;
      t.letterLineMin = 250;
      t.letterLineFade = 200;
      t.letterHintDelay = 300;
    } else {
      Object.assign(t, original);
      if (new URLSearchParams(window.location.search).has('fast')) t.brewSeconds = 5;
    }
  }
  function updateBadge() {
    badge.classList.toggle('visible', fast);
  }

  function open() { render(); panel.classList.add('visible'); }
  function close() { panel.classList.remove('visible'); }

  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.closest && e.target.closest('input, textarea')) return; // 글 쓰는 중엔 무시
    if (e.shiftKey && e.code === 'KeyS') {
      e.preventDefault();
      if (panel.classList.contains('visible')) close();
      else open();
    } else if (e.code === 'Escape') {
      close();
    }
  });

  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } }
})();
