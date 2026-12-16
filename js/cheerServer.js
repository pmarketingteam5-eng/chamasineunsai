/*
 * 응원의 한마디 서버 연결 (Supabase)
 *   config.js 의 server.url / server.anonKey 를 채우면 켜짐. 비어 있으면 꺼진 채로(이 브라우저에만 저장) 동작.
 *   서버 준비 방법: docs/SERVER_SETUP.md
 *
 *   CheerServer.enabled            → 서버가 켜져 있는지
 *   await CheerServer.list()       → 모두가 남긴 쪽지 [{ id, text, teaId, date }] (숨겨진 것 제외, 최신순)
 *   await CheerServer.post(text, teaId) → 내 쪽지 올리기. 성공하면 서버 id, 실패하면 null
 *   CheerServer.report(id)         → '가리기' (서로 다른 3명이 가리면 서버가 모두에게서 숨김)
 *   await CheerServer.remove(id)   → 내가 남긴 쪽지 지우기 (이 브라우저에서 남긴 것만 지워짐)
 */
window.CheerServer = (function () {
  const G = window.GAME;
  const S = G.server || {};
  const enabled = !!(S.url && S.anonKey);
  const base = enabled ? S.url.replace(/\/+$/, '') + '/rest/v1' : '';
  // 새 공개 키(sb_publishable_...)는 apikey 헤더로만 보냄. 예전 anon 키(eyJ...)는 Authorization 에도 함께
  const headers = !enabled
    ? {}
    : S.anonKey.startsWith('sb_')
      ? { apikey: S.anonKey, 'Content-Type': 'application/json' }
      : { apikey: S.anonKey, Authorization: `Bearer ${S.anonKey}`, 'Content-Type': 'application/json' };

  let cache = null; // 한 번 불러온 목록 (화면을 오갈 때 다시 안 불러도 되게)

  // 이 브라우저를 구분하는 익명 번호 ('서로 다른 3명' 세기용). 이름·개인정보 아님
  function clientId() {
    let id = window.Save.get('clientId');
    if (!id) {
      id = (crypto.randomUUID && crypto.randomUUID()) || `c${Date.now()}${Math.random().toString(16).slice(2)}`;
      window.Save.set('clientId', id);
    }
    return id;
  }

  async function request(path, opts = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), S.timeoutMs || 6000);
    try {
      const res = await fetch(base + path, { ...opts, headers: { ...headers, ...(opts.headers || {}) }, signal: ctrl.signal });
      return res;
    } finally {
      clearTimeout(timer);
    }
  }

  function toDate(iso) {
    // 한국 시간 기준 YYYY.MM.DD
    const d = new Date(new Date(iso).getTime() + 9 * 3600000);
    const p = (v) => String(v).padStart(2, '0');
    return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())}`;
  }

  async function list(force) {
    if (!enabled) return [];
    if (cache && !force) return cache;
    try {
      const res = await request(`/cheers?select=id,text,tea_id,created_at&order=created_at.desc&limit=${S.listLimit || 80}`);
      if (!res.ok) throw new Error(res.status);
      const rows = await res.json();
      cache = rows.map((r) => ({ id: `r${r.id}`, serverId: r.id, text: r.text, teaId: r.tea_id, date: toDate(r.created_at) }));
    } catch (e) {
      console.warn('[응원 보드] 서버에서 쪽지를 못 불러왔어요. 미리 써 둔 쪽지만 보여 줘요.', e);
      cache = cache || [];
    }
    return cache;
  }

  async function post(text, teaId) {
    if (!enabled) return null;
    try {
      const send = (body) => request('/cheers?select=id', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(body),
      });
      // client_id: 나중에 '지우기'를 할 때 내 쪽지인지 확인하는 익명 번호
      let res = await send({ text, tea_id: teaId, client_id: clientId() });
      // 서버에 '지우기' 준비(SERVER_UPDATE_delete.sql)가 아직 안 됐으면 예전 방식으로 올림
      if (res.status === 400) res = await send({ text, tea_id: teaId });
      if (!res.ok) throw new Error(res.status);
      const [row] = await res.json();
      cache = null; // 다음에 열 때 새로 불러오기
      return row ? row.id : null;
    } catch (e) {
      console.warn('[응원 보드] 쪽지를 서버에 못 올렸어요. 이 브라우저에만 저장돼요.', e);
      return null;
    }
  }

  function report(serverId) {
    if (!enabled || !serverId) return;
    request('/reports', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ cheer_id: serverId, client_id: clientId() }),
    }).catch(() => {});
  }

  // 내 쪽지 지우기: 서버가 '이 브라우저 번호로 남긴 쪽지'일 때만 지움
  async function remove(serverId) {
    if (!enabled || !serverId) return false;
    try {
      const res = await request('/rpc/delete_my_cheer', {
        method: 'POST',
        body: JSON.stringify({ p_id: serverId, p_client: clientId() }),
      });
      cache = null;
      if (!res.ok) throw new Error(res.status);
      return (await res.json()) === true;
    } catch (e) {
      console.warn('[응원 보드] 서버에서 쪽지를 못 지웠어요. 이 브라우저에서만 지워져요.', e);
      return false;
    }
  }

  // 개발자 메뉴 '서버 연결 확인'용: 실패 이유까지 돌려줌
  async function check() {
    try {
      const res = await request('/cheers?select=id&limit=200');
      if (!res.ok) {
        const t = await res.text();
        return { ok: false, error: `${res.status} ${t.slice(0, 80)}` };
      }
      const rows = await res.json();
      return { ok: true, count: rows.length };
    } catch (e) {
      return { ok: false, error: e.name === 'AbortError' ? '응답 없음(시간 초과)' : String(e.message || e) };
    }
  }

  return { enabled, list, post, report, remove, check };
})();
