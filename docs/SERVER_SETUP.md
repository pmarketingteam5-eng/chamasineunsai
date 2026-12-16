# 응원 보드 서버 붙이기 (Supabase, 무료)

서버를 붙이면 플레이어들이 남긴 응원의 한마디가 **모두의 응원 보드**에 보입니다.
서버 주소를 넣기 전에는 지금처럼 각자 브라우저에만 저장됩니다. 게임은 어느 쪽이든 정상 동작합니다.

## 1. Supabase 가입하고 프로젝트 만들기 (5분)
1. https://supabase.com 접속 → **Start your project** → GitHub 또는 이메일로 가입
2. **New project**
   - Name: `chamasineunsai`
   - Database Password: 아무거나 길게 (게임에는 안 씀, 따로 적어 두기)
   - Region: **Northeast Asia (Seoul)**
   - Plan: Free
3. 프로젝트가 만들어질 때까지 1~2분 기다리기

## 2. 표 만들기 (복사·붙여 넣기 한 번)
1. 왼쪽 메뉴 **SQL Editor** → **New query**
2. 이 폴더의 `docs/SERVER_SETUP.sql` 내용을 **통째로** 복사해 붙여 넣기
3. 오른쪽 아래 **Run** → "Success. No rows returned" 가 나오면 끝

## 3. 주소와 공개 키를 게임에 넣기
1. 왼쪽 아래 **Project Settings**(톱니바퀴) → **API** (또는 **Data API** / **API Keys**)
2. 두 가지를 복사
   - **Project URL** (예: `https://abcdefghijk.supabase.co`)
   - **anon public** 키 (`eyJ...` 로 시작하는 긴 글자, 또는 `sb_publishable_...`)
   - ⚠️ `service_role` / `secret` 키는 **절대 넣지 마세요.** 모든 권한이 있는 키라 게임 코드에 넣으면 누구나 볼 수 있어요.
3. `js/config.js` 맨 아래쪽 `server` 에 붙여 넣기

```js
server: {
  url: 'https://abcdefghijk.supabase.co',
  anonKey: 'eyJhbGciOi...',
  ...
},
```

4. Chrome 에서 F5 → Shift + S → 'S7 다시 마신 차' → 응원의 한마디 남기기
5. Supabase 왼쪽 **Table Editor → cheers** 에 방금 쓴 쪽지가 보이면 성공

## 4. 운영 (기획서 운영 정책)
- **가리기:** 쪽지를 길게 눌러 '가리기' → 그 사람 화면에선 바로 사라지고, 서로 다른 3명이 가리면 모두에게서 숨겨짐 (`hidden = true`).
- **주 1회:** Table Editor → cheers → `hidden` 이 `true` 인 쪽지를 보고 삭제하거나, `false` 로 바꿔 되살리기.
- **금칙어 보완:** 숨겨진 쪽지를 보고 `js/cheerFilter.js` 목록에 단어 추가 (월 1회).
- **무료 한도:** 학교 프로젝트 규모(쪽지 수천 장)는 무료로 충분. 7일 동안 아무도 접속하지 않으면 프로젝트가 잠들 수 있어요 → Supabase 화면에서 **Restore** 누르면 다시 켜짐.

## 참고
- 공개 키(anon)로는 **쪽지 읽기, 쪽지 남기기, 가리기**만 가능하도록 보안 규칙을 걸어 두었어요. 남의 쪽지를 고치거나 지울 수는 없어요.
- 서버가 꺼져 있거나 인터넷이 안 되면 게임은 멈추지 않고, 미리 써 둔 30장 + 내 쪽지만 보여 줘요.
- 하루 한 번 묻기와 금칙어 검사는 게임(브라우저) 쪽에서 해요.

## 업데이트: 내 쪽지 지우기 (2026.12.09)
응원 보드에서 **내가 남긴 쪽지**에 '지우기' 버튼이 생겼어요. 서버에서도 지워지게 하려면:

1. Supabase → 왼쪽 **SQL Editor** → **New query**
2. `docs/SERVER_UPDATE_delete.sql` 내용을 통째로 붙여 넣고 **Run**
3. 'Success' 가 뜨면 끝

- 지우기는 **그 쪽지를 남긴 브라우저에서만** 돼요 (다른 사람 쪽지는 못 지움).
- 이 업데이트 **전에** 남긴 쪽지는 서버에 '누가 남겼는지'가 없어서, 지우기를 눌러도 이 브라우저에서만 사라져요. 서버에서 지우려면 Table Editor 에서 직접 지우세요.
- 업데이트를 안 해도 게임은 그대로 돌아가요 (쪽지 남기기·보기 문제없음).
