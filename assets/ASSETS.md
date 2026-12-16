# 에셋 목록 — STEP 1 (프롤로그 + S0)

모두 `assets/images/` 에 들어 있습니다. 같은 이름으로 덮어쓰면 그림만 바뀝니다.

| 파일 | 크기 | 쓰는 곳 | 비고 |
| --- | --- | --- | --- |
| bg_hangang.png | 1731×909 | P1 카드, 다가가기, S0 배경 | 화면(1920×1008)에 꽉 차게 확대 |
| bg_seoulforest.png | 1731×909 | P1 카드, 다가가기, S0 배경 | 〃 |
| paper_card.png | 96×96 | 모든 창·버튼·안내의 프레임 | 9-slice, 테두리 24px. 큰 창은 2배(48px), 작은 창은 1배(24px). 글자 여백은 테두리 안쪽 16px(큰 창은 32px) |
| envelope_closed.png | 480×300 | 편지 도착, S0 마루 위 편지 | |
| envelope_open.png | 480×300 | 봉투가 열리는 순간 | |
| letter_paper.png | 720×960 | 할아버지의 편지 (세로쓰기) | 괘선 위치는 config.js `letterPaper` 에 기록 |
| letter_seal_icon.png | 48×48 | S2 안 마신 차 칸 (다음 단계) | 이번 단계에서는 아직 안 씀 |

## 글꼴

- 모든 글자: 픽셀 폰트 **갈무리(Galmuri11)**, 인터넷에서 자동으로 불러옴 (SIL 오픈 폰트 라이선스)
- 인터넷이 없으면 기본 글꼴로 표시됩니다. 오프라인에서도 쓰려면 `Galmuri11.woff2` 를 `assets/fonts/` 에 넣고 style.css에 @font-face를 추가하면 됩니다.

## 프레임 쓰는 법 (9-slice)

Phaser의 NineSlice와 같은 방식을 CSS `border-image`로 구현했습니다. 새 창을 만들 때는 class만 붙이면 됩니다.

- 큰 창(설정, 차 카드, 다도 일지 등): `class="frame"`
- 작은 창(버튼, 안내, 토스트): `paper-button`, `paper-chip`, `toast`, `first-hint` 와 같은 규칙

# 에셋 목록 — STEP 2 이후 (등록 완료, 아직 화면에는 안 나옴)

`js/config.js` 의 `assets` 에 경로가, `teaBox` · `stampBoard` · `scoop` 에 좌표가 등록되어 있습니다.

| 파일 | 크기 | 쓰는 곳 | 비고 |
| --- | --- | --- | --- |
| tea_box_open.png | 900×500 | S2 찻잎 고르기 | 5칸 한지 바닥 좌표: config.js `teaBox.slots` (아이콘 크기 78px) |
| leaf_icon_01~05.png | 각 96×96 | S2 차 상자 칸 | 01 작설 녹차, 02 연잎차, 03 국화차, 04 매화차, 05 황차 |
| scoop.png | 200×80 | S3 찻숟가락 | 오목한 끝이 왼쪽. 기준점: config.js `scoop` (bowl, tip, grip) |
| stamp_board.png | 960×540 | D 도장판, E 엔딩 | 동그라미·밑줄 좌표: config.js `stampBoard.slots` |
| stamp_01~05.png | 각 128×128 | 도장판 도장 | 번호 순서는 찻잎 아이콘과 같음 |
| bird_magpie_sheet.png | 96×96 × 6프레임 | S0 창밖을 지나가는 새 (장식) | 1~2 앉기, 3~4 갸웃, 5~6 날기. 오른쪽을 봄 |
| teapot_side.png | 360×300 | S1 주전자 (뚜껑 닫힘) | teapot_body + teapot_lid 를 겹친 그림 |
| teapot_body.png | 360×300 | S3 찻잎 넣기 | 뚜껑 없는 몸통. teapot_lid 와 같은 캔버스·같은 위치라 그대로 겹치면 닫힌 모습 |
| teapot_lid.png | 360×300 | S3 찻잎 넣기 | 뚜껑만. 들어 올렸다 내려놓는 연출용 |
| cup_front.png | 220×160 | S1 찻잔 | 안이 보이는 통짜 찻잔. S5·S6 수위 연출용 3장(cup_back, water_mask_cup)은 별도 |
