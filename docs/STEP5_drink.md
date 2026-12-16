# STEP 5 — S6 마시기 (세 모금)

S5 따르기에서 잔이 90%까지 차면 S6으로 넘어갑니다. 찻잔을 탭할 때마다 한 모금씩, 세 번에 나눠 마십니다.
기존 규칙(@.cursor/rules/project.mdc)을 지키고, **지금 파일 내용이 기준**입니다 (S3~S5는 설명서보다 코드가 더 최신).

## 범위

| 포함 | 제외 (다음 단계) |
| --- | --- |
| S6 마시기 화면 (`js/scenes/drink.js`) | S7 편지·응원의 한마디 |
| 잔 속 찻물 그리기 공용 파일 (`js/cupLiquid.js`) | 사운드 (잔 내려놓는 소리, 창밖 소리) |
| S5 → S6 연결, 다 마신 차 저장 | |

## 흐름

```
S5 잔 90% → (크로스페이드) S6 → 탭 1: 향을 맡다 (90→60%)
                              → 탭 2: 맛을 보다 (60→30%)
                              → 탭 3: 여운을 삼키다 (30→0%)
→ 저장 → (지금은 토스트 "다음 단계(S7)에서 만들 예정이에요") → STEP 6에서 S7로 연결
```

- S5 연결: `pour.js`의 `finish()` 안 `toast(G.text.comingSoonS6);` 한 줄만 `window.Stage.go(() => window.Scenes.drink());`로 바꿉니다. pour.js의 다른 부분은 건드리지 않습니다.
- 고른 차: `Save.get('selectedTea')` → `GAME.teas`에서 이름·색.

## 화면 구성 (S5와 이어지게)

- 배경: S5와 똑같이 흐린 창밖(`scene-blur-bg`) + 어두운 막(`brew-dim`).
- 탁자와 찻잔: **S5와 같은 위치·크기** (`GAME.pour.table`, `GAME.pour.cup`)를 그대로 씁니다. 그래야 화면이 바뀌어도 잔이 제자리에 있습니다.
- 주전자는 S6에 나오지 않습니다 (옆으로 치운 것으로).
- 찻잔 묶음 `drink-cup-wrap`: 찻잔 그림(`cup_front.png`) + 잔 속 찻물 캔버스 + 김을 한 상자에 넣어, 들어 올릴 때 같이 움직이게 합니다. `transform-origin: 50% 100%`.
- 화면 아래 안내(`first-hint` 프레임, 기존 S3/S5 안내와 같은 위치 bottom 56px): "찻잔을 눌러 한 모금씩 마셔 보세요". 0.8초 뒤 나타나고 첫 탭에 사라집니다.
- 모금 이름 자막: 화면 위 가운데(`top: 120px`), 32px, 흰색 반투명 + 은은한 그림자. 모금마다 "향을 맡다" / "맛을 보다" / "여운을 삼키다"가 1.8초 동안 나타났다 사라집니다.

## 잔 속 찻물 (`js/cupLiquid.js`, 새 공용 파일)

`pour.js`의 `drawLiquid`, `crisp`, `makePalette`와 **똑같은 방식**으로 그리는 함수를 공용 파일로 만듭니다. pour.js는 그대로 두고(중복 허용), drink.js만 이 파일을 씁니다.

```js
window.CupLiquid = {
  makePalette(hex) { /* pour.js 와 같음: dark, base, light, shine */ },
  // canvas: 220×160 (cup_front.png 원본 크기), inner: GAME.pour.cupInner, maxFill: GAME.pour.maxFill
  draw(ctx, fill, now, pal, inner, maxFill, ripple) { /* pour.js drawLiquid 와 같음. ripple=false 면 물결 생략 */ },
};
```

- 찻잔 캔버스는 S5와 똑같이 220×160 원본 크기로 만들고 찻잔과 같은 크기로 키웁니다 (`image-rendering: pixelated`). 그래야 픽셀이 찻잔 그림과 맞습니다.
- `fill`이 0.01 이하면 아무것도 그리지 않습니다 (빈 잔).
- index.html에서 `js/cupLiquid.js`는 `js/scenes/drink.js`보다 먼저 불러옵니다.

## 세 모금 연출

모든 모금의 공통 순서:
1. **들어 올리기 (900ms, ease-in-out):** 찻잔 묶음이 화면 가운데 조금 아래(`GAME.drink.liftTo = { x: 960, y: 640 }`, 잔 바닥 기준)로 옮겨지며 1.8배(`liftScale`)로 커집니다. 화면 가까이 다가오는 느낌.
2. **마시기 (1200ms):** 찻물 높이가 모금 표대로 부드럽게 줄어듭니다 (requestAnimationFrame으로 fill 값을 보간해 매 프레임 다시 그리기).
3. **내려놓기 (900ms):** 제자리·원래 크기로 돌아갑니다.

| 모금 | 이름 | 찻물 | 모금만의 연출 |
| --- | --- | --- | --- |
| 1 | 향을 맡다 | 0.9 → 0.6 | 들어 올린 동안 김이 진해집니다 (김 개수 3 → 6, 불투명도 ↑). 내려놓으면 다시 보통으로. |
| 2 | 맛을 보다 | 0.6 → 0.3 | 화면 가장자리에 차 색이 은은하게 번집니다: 전체 화면 `drink-vignette` (radial-gradient, 가운데 투명 → 가장자리 차 색 alpha 0.35). 들어 올릴 때 1s 동안 나타나고, 내려놓은 뒤 1.5s 동안 사라짐. |
| 3 | 여운을 삼키다 | 0.3 → 0 | 내려놓을 때 잔이 살짝 통 튀었다 앉습니다 (translateY 0 → -6px → 0, 300ms). 동시에 배경 흐림이 줄고 밝아집니다 (`filter` blur 값을 2/3로, 1.5s) — 창밖이 가까워진 느낌. 김은 서서히 사라짐. |

**모금 사이 간격:** 이전 모금을 시작한 지 **2초(`GAME.timing.sipGap`)가 지나고, 연출이 끝나야** 다음 탭을 받습니다. 그 전에 누른 탭은 무시(연타해도 천천히).

**입력:** 찻잔 주변(찻잔 상자보다 사방 80px 큰 영역)을 탭. 스페이스·엔터도 한 모금. 찻잔 위에 마우스를 올리면 `cursor: pointer`.

## 다 마신 뒤

1. 셋째 모금 연출이 끝나면 1초 쉼.
2. 저장:
   - `firstTime = !Save.get('drunkTeas').includes(tea.id)`
   - 처음이면 `drunkTeas`에 tea.id 추가 (`Save.set('drunkTeas', [...목록, tea.id])`)
   - `Save.set('pendingLetter', firstTime ? tea.id : null)` — S7에서 편지를 보여 줄지 판단용
   - `Save.set('lastDrunkTea', tea.id)`
3. 지금은 토스트 `G.text.comingSoonS7` ("다음 단계(S7)에서 만들 예정이에요").

## config.js 추가

```js
// text 에
drinkHint: '찻잔을 눌러 한 모금씩 마셔 보세요',
sipNames: ['향을 맡다', '맛을 보다', '여운을 삼키다'],
comingSoonS7: '다음 단계(S7)에서 만들 예정이에요',

// timing 에
sipLift: 900,        // 잔을 들어 올리는 시간
sipDrink: 1200,      // 한 모금 마시는 동안 찻물이 줄어드는 시간
sipLower: 900,       // 잔을 내려놓는 시간
sipGap: 2000,        // 모금과 모금 사이 최소 간격
sipCaption: 1800,    // 모금 이름 자막이 보이는 시간
drinkHintDelay: 800,
drinkEnd: 1000,      // 다 마신 뒤 다음으로 가기 전 쉼

// 새 묶음
drink: {
  liftTo: { x: 960, y: 640 },   // 들어 올린 잔의 바닥 가운데 위치
  liftScale: 1.8,
  sips: [0.6, 0.3, 0],          // 모금마다 남는 찻물 높이
  hitPad: 80,                   // 찻잔 주변 탭 여유
  vignetteAlpha: 0.35,
},
```

## 확인 방법

1. `index.html?fast` → 차 고르기 → 찻잎 넣기 → (우림 5초) → S5 꾹 눌러 90% 채우기 → S6
2. S6 시작: 잔이 S5와 같은 자리, 찻물 90%, 김. 0.8초 뒤 안내
3. 잔 탭 → 잔이 다가오며 커지고 "향을 맡다", 찻물 60%, 김 진해짐 → 제자리
4. 곧바로 연타해도 2초 전에는 반응 없음
5. 둘째 탭 → 가장자리에 차 색 번짐, 30%
6. 셋째 탭 → 0%, 잔이 통 앉고 창밖이 또렷해짐 → 1초 뒤 토스트
7. 개발자도구 콘솔에서 `Save.get('drunkTeas')`에 차 id가 들어 있는지, 다시 S2에 가면 그 차가 '마신 차'로 표시되는지
8. 다섯 가지 차 모두 찻물 색이 맞는지, Shift + R로 처음부터 다시 해도 오류 없는지
