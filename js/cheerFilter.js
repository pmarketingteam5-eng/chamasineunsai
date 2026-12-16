/*
 * 응원의 한마디 자동 검사 (docs/GDD.md '운영 정책 > 응원 보드 금칙어와 신고')
 *   CheerFilter.check(text, lastText) → { ok: true } 또는 { ok: false, reason: 'crisis' | 'rejected' | 'empty' }
 *   - 걸려도 어떤 단어 때문인지는 알려 주지 않음 (우회 방지)
 *   - 금칙어 목록은 아래 배열에 단어를 더하면 됨. 실제 공개 전에는 공개된 한국어 비속어 목록으로 보강하세요.
 */
window.CheerFilter = (function () {
  // 죽음·자해를 떠올리는 표현 → 올리지 않고 상담 안내
  const CRISIS = ['죽고싶', '죽고 싶', '죽을래', '죽어버리', '자살', '자해', '극단적선택', '사라지고싶', '살기싫', '살고싶지않', '목숨', '뛰어내리'];

  // 욕설·비속어·성적 표현
  const PROFANITY = [
    '시발', '씨발', '씨빨', '시바', '씨바', 'ㅅㅂ', 'ㅆㅂ', '병신', 'ㅂㅅ', '븅신', '존나', '졸라', 'ㅈㄴ', '좆', '개새', '새끼', '미친놈', '미친년',
    '지랄', 'ㅈㄹ', '닥쳐', '꺼져', '엿먹', '썅', '니애미', '느금', '애미', '애비', '섹스', '야동', '자위', '보지', '자지', 'fuck', 'shit', 'bitch',
  ];

  // 혐오·차별 표현
  const HATE = ['한남', '김치녀', '된장녀', '맘충', '틀딱', '급식충', '짱깨', '쪽바리', '홍어', '흑형', '장애인새끼', '병자', '노인네', '페미년', '메갈', '일베'];

  // 개인정보·연락처, 링크·광고
  const CONTACT = ['카톡', '카카오톡', '아이디', '디엠', 'dm', '오픈채팅', '텔레그램', '인스타', '라인아이디', '연락주', '연락처'];
  const AD = ['http', 'www', '.com', '.kr', '.net', '.co', '홍보', '문의', '할인', '부업', '광고', '판매', '투자', '수익'];

  // 띄어쓰기·특수문자·숫자를 빼고 한 번 더 검사 ('시1발', '씨 발' 같은 끊어 쓰기)
  function squash(s) {
    return s.toLowerCase().replace(/[\s0-9!-/:-@[-`{-~·…'"“”‘’ㆍ]/g, '');
  }

  function hasAny(text, list) {
    const a = text.toLowerCase();
    const b = squash(text);
    return list.some((w) => a.includes(w.toLowerCase()) || b.includes(squash(w)));
  }

  function check(raw, lastText) {
    const text = (raw || '').trim();
    if (!text) return { ok: false, reason: 'empty' };
    if (text.length > window.GAME.cheer.maxLength) return { ok: false, reason: 'rejected' };
    if (hasAny(text, CRISIS)) return { ok: false, reason: 'crisis' };
    if (hasAny(text, PROFANITY) || hasAny(text, HATE)) return { ok: false, reason: 'rejected' };
    if (hasAny(text, CONTACT) || hasAny(text, AD)) return { ok: false, reason: 'rejected' };
    if (/@/.test(text)) return { ok: false, reason: 'rejected' };
    if (/\d{7,}/.test(text.replace(/[\s\-.]/g, ''))) return { ok: false, reason: 'rejected' }; // 전화번호·계좌
    if (/(.)\1{4,}/.test(text.replace(/\s/g, ''))) return { ok: false, reason: 'rejected' }; // 같은 글자 5번 이상
    if (lastText && lastText.trim() === text) return { ok: false, reason: 'rejected' }; // 바로 전 내 글과 같음
    return { ok: true };
  }

  return { check };
})();
