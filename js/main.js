/*
 * 게임 시작점
 *   ?reset  : 저장을 지우고 프롤로그부터
 *   ?debug  : 탭 영역 테두리 표시
 *   ?fast   : 우림 시간 5초 (S4)
 */
(function () {
  const params = new URLSearchParams(window.location.search);
  if (params.has('reset')) window.Save.reset();
  if (params.has('debug')) window.Stage.stage.classList.add('debug');
  if (params.has('fast')) window.GAME.timing.brewSeconds = 5;

  // 주소를 고치지 않아도 되는 개발용 단축키
  //   Shift + R : 저장을 지우고 프롤로그부터 다시
  //   Shift + D : 탭 영역(빨간 점선) 보이기 / 숨기기
  //   Shift + C : 화면 정중앙 십자선 보이기 / 숨기기 (위치 맞출 때)
  //   Shift + S : 개발자 메뉴 (장면 바로 가기, 빠르게) → js/devMenu.js
  window.addEventListener('keydown', (e) => {
    if (!e.shiftKey) return;
    // 글을 쓰는 중(응원의 한마디)에는 단축키 끄기 — 한글 입력에서 Shift+R 은 'ㄲ'
    if (e.target && e.target.closest && e.target.closest('input, textarea')) return;
    if (e.code === 'KeyR') {
      window.Save.reset();
      window.location.reload();
    } else if (e.code === 'KeyD') {
      window.Stage.stage.classList.toggle('debug');
    } else if (e.code === 'KeyC') {
      window.Stage.stage.classList.toggle('center-guide');
    }
  });

  // 그림을 모두 받아 둔 뒤 시작 (js/preload.js — 로딩 화면)
  const begin = () => {
    if (window.Save.get('prologueDone')) {
      window.Stage.go(() => window.Scenes.cafe());
    } else {
      window.Stage.go(window.Scenes.prologue);
    }
  };
  // GAME.loadingScreen 이 false 면 로딩 화면 없이 바로 시작하고, 그림은 뒤에서 조용히 받아 둠 (발표용)
  if (window.Preload && window.GAME.loadingScreen !== false) window.Preload.run().then(begin, begin);
  else {
    begin();
    if (window.Preload) window.Preload.warm();
  }
})();
