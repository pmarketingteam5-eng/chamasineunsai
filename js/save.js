/*
 * 저장 데이터 (브라우저 localStorage).
 * 주소 끝에 ?reset 을 붙여 열면 저장이 지워지고 프롤로그부터 다시 시작합니다.
 */
window.Save = (function () {
  const KEY = 'chamasineunsai_save_v1';

  const defaults = {
    version: 1,
    prologueDone: false,
    background: null,      // 'hangang' | 'seoulforest'
    character: null,       // 'female' | 'male'
    outfit: 0,             // 옷장에서 고른 옷 번호 (0 = 기본 스웨터)
    selectedTea: null,     // 마지막으로 고른 차 id
    drunkTeas: [],         // 한 번이라도 다 마신 차 id 목록
  };

  function fresh() {
    return { ...defaults, drunkTeas: [] };
  }

  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return fresh();
      const parsed = JSON.parse(raw);
      const next = { ...defaults, ...parsed };
      next.drunkTeas = Array.isArray(parsed.drunkTeas) ? parsed.drunkTeas.slice() : [];
      return next;
    } catch (e) {
      return fresh();
    }
  }

  function write() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      /* 저장할 수 없는 환경이면 조용히 넘어갑니다 */
    }
  }

  return {
    get(key) {
      return data[key];
    },
    set(key, value) {
      data[key] = value;
      write();
    },
    reset() {
      data = fresh();
      try {
        localStorage.removeItem(KEY);
      } catch (e) {}
    },
  };
})();
