/*
 * 게임 설정과 문구를 한곳에 모아 둔 파일입니다.
 * 문구나 시간, 위치를 바꿀 때는 이 파일만 고치면 됩니다.
 */
window.GAME = {
  // S4 우림 화면 왼쪽 위 '건너뛰기' 버튼 (발표용). 실제 배포 때는 false 로
  brewSkipButton: true,
  // 처음 '찻자리를 준비하고 있어요' 로딩 화면. false 면 바로 시작하고 그림은 뒤에서 받음 (발표용)
  loadingScreen: false,

  // 기준 화면 크기 (모든 위치·크기는 이 크기 기준 px)
  width: 1920,
  height: 1008,

  // 에셋 경로. 파일이 없으면 자동으로 임시 그림(placeholder)이 보입니다.
  assets: {
    bg: {
      hangang: 'assets/images/bg_hangang.webp',
      seoulforest: 'assets/images/bg_seoulforest.webp',
    },
    // 창밖 풍경을 움직이게 하는 층 그림 (창 안쪽만 잘라 둔 것, js/liveBg.js)
    live: {
      hangang: {
        sky: 'assets/images/bg_hangang_sky.webp',             // 이음매 없이 반복되는 하늘·구름 띠
        skyMask: 'assets/images/bg_hangang_skymask.webp',     // 하늘이 보이는 자리
        water: 'assets/images/bg_hangang_water.webp',         // 강물만 (교각·배를 지운 물결 무늬)
        waterMask: 'assets/images/bg_hangang_watermask.webp', // 강물 자리 (다리 아래부터)
        train: 'assets/images/bg_hangang_train.webp',         // 다리 위 열차
        trainPlate: 'assets/images/bg_hangang_trainplate.webp', // 열차가 있던 자리를 메우는 조각
      },
      seoulforest: {
        f2: 'assets/images/bg_seoulforest_f2.webp', // 나뭇잎만 바람에 쏠린 프레임 2~4 (창 안쪽만, 1번은 원본)
        f3: 'assets/images/bg_seoulforest_f3.webp',
        f4: 'assets/images/bg_seoulforest_f4.webp',
        leafSheet: 'assets/images/falling_leaves_sheet.webp', // 떨어지는 잎 4칸×3줄 (빨강·주황·은행)
      },
    },
    paperCard: 'assets/images/paper_card.webp',       // 9-slice 96×96, 테두리 24px (모든 대화창·카드)
    envelopeClosed: 'assets/images/envelope_closed.webp', // 480×300
    envelopeOpen: 'assets/images/envelope_open.webp',     // 480×300
    letterPaper: 'assets/images/letter_paper.webp',       // 720×960, 세로 괘선
    sealIcon: 'assets/images/letter_seal_icon.webp',      // 48×48, 아직 안 마신 차 칸
    tableCloseup: 'assets/images/table_closeup.webp',     // 1920×1008, S1 다탁 (없으면 임시 그림)
    teapotSide: 'assets/images/teapot_side.webp',         // 360×300, S1 주전자 (없으면 임시 그림)
    teapotBody: 'assets/images/teapot_body.webp',         // 360×300, S3 몸통. 뚜껑과 겹치면 닫힌 주전자
    teapotLid: 'assets/images/teapot_lid.webp',           // 360×300, S3 뚜껑
    cupFront: 'assets/images/cup_front.webp',             // 220×160, S1 찻잔 (없으면 임시 그림)
    // STEP 2 이후에 쓸 에셋 (등록만 해 둠)
    teaBox: 'assets/images/tea_box_open.webp',            // 900×500, S1·S2 차 상자 (열린 상자)
    teaBoxClosed: 'assets/images/tea_box_closed.webp',    // 900×500, S1 처음엔 닫힌 상자 (같은 크기·위치)
    leafIcons: [                                         // 각 96×96, S2 차 상자 칸
      'assets/images/leaf_icon_01.webp', // 작설 녹차
      'assets/images/leaf_icon_02.webp', // 연잎차
      'assets/images/leaf_icon_03.webp', // 국화차
      'assets/images/leaf_icon_04.webp', // 매화차
      'assets/images/leaf_icon_05.webp', // 황차
    ],
    scoop: 'assets/images/scoop.webp',                    // 200×80, S3 찻숟가락
    teapotCutawayBack: 'assets/images/teapot_cutaway_back.webp', // 720×600, S4 단면 안쪽
    teapotCutaway: 'assets/images/teapot_cutaway.webp', // 720×600, S4 단면 앞(창 투명)
    waterMask: 'assets/images/water_mask.webp',         // 720×600, S4 물 모양
    steamSheet: 'assets/images/steam_sheet.webp',       // S4 김
    bubble: 'assets/images/bubble.webp',                // S4 기포
    leafBits: 'assets/images/leaf_bits.webp',           // S3 떨어지는 찻잎 조각
    waterKettle: 'assets/images/water_kettle.webp',     // 288×240, S3 물 붓는 무쇠 주전자
    incenseStand: 'assets/images/incense_stand.webp',  // 315×931, S4 향 받침대
    teaTable: 'assets/images/tea_table.webp',          // 700×505, S4 주전자 아래 둥근 다탁
    incense: 'assets/images/incense.webp',              // 24×320 → S4 향 (2.5배)
    incenseEmber: 'assets/images/incense_ember.webp', // 16×16 → 3배
    stampBoard: 'assets/images/stamp_board.webp',         // 960×540, D 도장판
    stamps: [                                            // 각 128×128, 차별 도장
      'assets/images/stamp_01.webp', // 작설 녹차
      'assets/images/stamp_02.webp', // 연잎차
      'assets/images/stamp_03.webp', // 국화차
      'assets/images/stamp_04.webp', // 매화차
      'assets/images/stamp_05.webp', // 황차
    ],
    birdSheet: 'assets/images/bird_magpie_sheet.webp',    // 96×96 × 6프레임, 창밖을 지나가는 새 (장식)
    // 옷장(P3)과 내 캐릭터
    wardrobe: 'assets/images/wardrobe.webp',              // 888×1258, 닫힌 옷장
    wardrobeRoom: 'assets/images/bg_wardrobe_room.webp',  // 1734×907, 옷장 화면 배경 (한옥 방)
    characters: {
      // 모든 캐릭터 그림은 765×1461, 얼굴 위치가 같아서 그대로 겹쳐 쓸 수 있음
      female: {
        base: 'assets/images/char_f_base.webp',           // 기본 스웨터 (아직 옷을 고르기 전)
        outfit: 'assets/images/char_f_outfit_{n}.webp',   // {n} = 01~08
        face: {                                          // 표정 조각 (옷 그림 위에 겹침)
          blink: 'assets/images/char_f_face_blink.webp',
          smile: 'assets/images/char_f_face_smile.webp',
          surprised: 'assets/images/char_f_face_surprised.webp',
        },
      },
      male: {
        base: 'assets/images/char_m_base.webp',
        outfit: 'assets/images/char_m_outfit_{n}.webp',
        face: {
          blink: 'assets/images/char_m_face_blink.webp',
          smile: 'assets/images/char_m_face_smile.webp',
          surprised: 'assets/images/char_m_face_surprised.webp',
        },
      },
    },
    outfitIcon: 'assets/images/icon_outfit_{n}.webp',     // 256×256, 옷장 칸 그림
  },

  // 편지지 이미지 속 세로 괘선 위치 (letter_paper.png 원본 픽셀 기준)
  letterPaper: {
    width: 720,
    height: 960,
    guideLeft: 119,   // 가장 왼쪽 괘선
    guideRight: 600,  // 가장 오른쪽 괘선
    guideTop: 136,
    guideBottom: 805,
    columns: 7,       // 괘선 사이 칸 수
    displayHeight: 830, // 화면에 그릴 높이
  },

  // 배경 선택지 (P1)
  backgrounds: [
    { id: 'hangang', name: '한강', desc: '강물과 다리가 보이는 창가 카페' },
    { id: 'seoulforest', name: '서울숲', desc: '나무와 산책로가 보이는 창가 카페' },
  ],

  // 프롤로그 문구
  text: {
    arrival: [
      '퇴근길, 문 앞에 편지 묶음이 놓여 있었다.',
      '보낸 사람: 시골 할아버지.',
    ],
    // 편지지에 세로로 씁니다. 한 줄 = 한 칸이라 한 줄은 18자 이하로.
    firstNote: [
      '바쁜 건 알지만,',
      '하루에 1분만',
      '너를 위해 기다려 보거라.',
      '차 한 잔을 다 마시면,',
      '편지를 한 통씩',
      '열어 보렴.',
    ],
    firstNoteSign: '할아버지가',
    chooseTitle: '어디에서 마실까?',
    chooseNote: '나중에 설정에서 바꿀 수 있어요',
    tapToContinue: '화면을 눌러 계속',
    teaButton: '차 한 잔 하기',
    comingSoon: '다음 단계(S1)에서 만들 예정이에요',
    back: '돌아가기',
    teaBoxLabel: '차 상자',
    chooseThisTea: '이 차로 할게요',
    comingSoonS3: '다음 단계(S3)에서 만들 예정이에요',
    comingSoonS5: '다음 단계(S5)에서 만들 예정이에요',
    brewSkip: '건너뛰기',
    comingSoonS6: '다음 단계(S6)에서 만들 예정이에요',
    pourHint: '주전자를 꾹 누르고 있으면 차가 따라져요',
    drinkHint: '찻잔을 눌러 한 모금씩 마셔 보세요',
    sipNames: ['첫 모금, 향을 머금다', '두 모금, 맛을 음미하다', '세 모금, 여운을 삼키다'],
    letterArrived: '할아버지의 편지가 와 있어요',
    tapToOpen: '화면을 눌러 봉투 열기',
    tapNextPage: '화면을 눌러 다음 장',
    tapToClose: '화면을 눌러 편지 닫기',
    letterEndTitle: '오늘의 한 잔을 다 마셨어요',
    oneMore: '한 잔 더',
    stayByWindow: '창가에 앉아 있기',
    // 응원의 한마디 (S7)
    cheerPrompt: '오늘 이 카페를 찾을 누군가에게\n응원의 한마디를 남겨 볼까요?',
    cheerNote: '이름 없이, 날짜와 오늘 마신 차만 함께 붙어요',
    cheerPlaceholder: '오늘도 버틴 당신, 정말 수고했어요.',
    cheerSubmit: '남기기',
    cheerSkip: '다음에',
    cheerPosted: '응원 보드에 쪽지를 붙여 두었어요',
    cheerRejected: '조금 더 따뜻한 말로 다시 적어 볼까요?',
    cheerCrisis: '많이 힘든 하루였나 봐요. 이야기할 곳이 필요하면 자살예방상담전화 109가 24시간 열려 있어요.',
    cheerBoardTitle: '응원 보드',
    cheerWriteButton: '쪽지 남기기',
    cheerDelete: '지우기',
    cheerDeleteConfirm: '정말 지울까요?',
    cheerWritePrompt: '이 카페를 찾을 누군가에게\n응원의 한마디를 남겨 주세요',
    cheerCooldown: '방금 남겼어요. {s}초 뒤에 다시 남길 수 있어요',
    cheerBoardHint: '위아래로 끌면 다른 쪽지가 보여요 · 쪽지를 길게 누르면 가릴 수 있어요',
    cheerBoardEmpty: '아직 붙은 쪽지가 없어요',
    cheerBoardLoading: '쪽지를 불러오고 있어요',
    cheerMine: '내 쪽지',
    cheerHide: '가리기',
    // 도장판 (S7, D, E)
    stampBoardTitle: '다섯 잔 도장판',
    stampGot: '{tea} 도장을 받았어요  ({n}/{total})',
    stampTapToReread: '도장을 누르면 그 차의 편지를 다시 읽을 수 있어요',
    stampEmpty: '차를 한 잔 다 마시면 도장이 찍혀요',
    close: '닫기',
    watchEnding: '엔딩 보기',
    // 엔딩 (E)
    lastNoteLabel: '마지막 쪽지',
    lastNoteCaption: '편지 묶음 맨 아래에 작은 봉투가 하나 더 있어요',
    credit: '차 마시는 사이는 SAI가 만들었습니다.',
    comingSoonS7: '다음 단계(S7)에서 만들 예정이에요',
    teaBoxHint: '차 상자를 눌러 오늘 마실 차를 골라 보세요',
    teaPickHint: '마음에 드는 찻잎을 눌러 골라 보세요',  // S2 상자가 열린 뒤 안내
    addLeavesHint: '찻숟가락을 주전자 입구로 끌어다 넣어 보세요',
    // 캐릭터 고르기 (P2)
    characterTitle: '캐릭터의 성별을 골라 주세요',
    characterNames: { female: '여자', male: '남자' },
    // 옷장 (P3)
    wardrobeTitle: '옷장을 눌러 오늘 입을 옷을 골라 보세요',
    wardrobeTitleOpen: '마음에 드는 옷을 눌러 입어 보세요',
    wardrobeConfirm: '이 옷으로 할게요',
  },

  // 옷장 속 옷 (SAI 상품). 번호 = 그림 파일 번호
  outfits: [
    { n: 1, name: '더블 레이어 집업가디건' },
    { n: 2, name: '시어 퀼팅 경량 패딩' },
    { n: 3, name: '깃선 랩 가디건' },
    { n: 4, name: '시어 백포켓 베스트' },
    { n: 5, name: '헨리넥 래글런 롱슬리브' },
    { n: 6, name: '리버시블 시어 셋업 재킷' },
    { n: 7, name: '사이 절개 베스트' },
    { n: 8, name: '태극 절개 셔츠' },
  ],

  // 효과음 (assets/sounds). volume 은 0~1
  sounds: {
    master: 1,                    // 전체 크기
    muted: false,                 // true 면 효과음 모두 끄기
    clickEverywhere: true,        // 화면을 누를 때마다 딸깍
    files: {
      click: 'assets/sounds/sfx_click.mp3',               // 화면 누를 때
      tear: 'assets/sounds/sfx_paper_tear.mp3',           // 편지 봉투 뜯을 때
      page: 'assets/sounds/sfx_letter_page.mp3',          // 편지 다음 장 넘길 때
      wardrobe: 'assets/sounds/sfx_wardrobe_open.mp3',    // 옷장 문 열 때
      leaves: 'assets/sounds/sfx_leaves_in.mp3',          // 주전자에 찻잎 넣을 때
      water: 'assets/sounds/sfx_water_pour.mp3',          // 주전자에 물 부을 때
      lid: 'assets/sounds/sfx_teapot_lid.mp3',            // 찻주전자 뚜껑 열고 닫을 때 (S3)
      fire: 'assets/sounds/sfx_fire_60s.mp3',             // 우리는 동안 장작 타는 소리 (S4, 60초)
      teaPour: 'assets/sounds/sfx_tea_pour.mp3',          // 찻잔에 차 따를 때 (S5, 누르는 동안 반복)
      gulp: 'assets/sounds/sfx_gulp.mp3',                 // 차 한 모금마다 (S6)
      stamp: 'assets/sounds/sfx_stamp.mp3',               // 도장 '쿵'
      birds: 'assets/sounds/sfx_birds.mp3',               // 까치가 창가에 와 있는 동안
    },
    volume: {
      click: 0.5, tear: 0.9, page: 0.8, wardrobe: 0.8, leaves: 1, water: 0.8,
      lid: 0.8, fire: 0.9, teaPour: 1, gulp: 0.9, stamp: 1, birds: 0.8,
    },
    // 배경음악: 첫 편지·성별 고르기·옷장에서는 안 나오고, 배경(창밖 풍경) 고르기부터 계속 흐름
    bgm: { src: 'assets/sounds/bgm_danso.mp3', volume: 0.3 }, // 효과음이 잘 들리도록 30% 크기
    duckTo: 0.2,                  // 찻잔에 차를 따르는 동안 다른 소리(새소리·장작·배경음악)를 이만큼으로 줄임
  },

  // 캐릭터 고르기 화면 (P2) 배치
  characterSelect: {
    order: ['male', 'female'],    // 왼쪽부터
    button: { w: 520, h: 170 },   // 나무 버튼 크기
    gap: 70,                      // 버튼 사이 간격
    chooseDelay: 450,             // 누른 뒤 옷장으로 넘어가기까지
  },

  // 왼쪽 위 내 캐릭터 프로필 (동그란 나무 액자)
  profile: {
    x: 28, y: 20,                 // 액자 왼쪽 위 위치
    size: 184,                    // 액자 전체 지름 (나무 테두리 포함)
    frame: 14,                    // 나무 테두리 두께
    crop: { x: 22, y: 150, size: 720 }, // 캐릭터 그림(765×1461)에서 보여 줄 정사각형 (머리~가슴)
    idleMin: 7000, idleMax: 14000, // 혼자 웃거나 놀라는 간격 (무작위)
    smileChance: 0.65,            // 그때 웃음일 확률 (나머지는 놀람)
    // S5 차 마시기 세 모금을 누를 때 표정 (차례대로)
    sipFaces: ['smile', 'smile', ['surprised', 'smile']],
  },

  // 옷장 화면 (P3) 배치
  wardrobe: {
    defaultCharacter: 'female',   // 성별 고르기(P2)가 생기기 전까지 쓰는 캐릭터
    image: { width: 888, height: 1258 },
    box: { x: 300, y: 112, h: 860 },            // 옷장을 그릴 위치와 높이 (너비는 비율대로)
    doors: { x: 33, y: 30, w: 834, h: 855 },    // 옷장 그림 속 문 영역 (원본 픽셀). 여기에 옷 칸이 채워짐
    confirm: { y: 712 },                        // '이 옷으로 할게요' 버튼 높이 (옷장 위쪽 기준)
    // 캐릭터 위치와 높이 (그림 765×1461). 그림 아래 잘린 선이 화면 밖(1008 아래)으로 가도록 크게
    character: { x: 1038, y: 160, h: 960 },
  },

  // 연출 시간 (밀리초). 느리고 부드럽게가 원칙입니다.
  timing: {
    lineFade: 700,      // 자막 문장 하나가 나타나는 시간
    lineGap: 700,       // 자막 문장 사이 간격
    letterLineFade: 500,  // 편지 한 줄이 번지듯 나타나는 시간
    letterCharMs: 200,    // 한 글자 읽는 시간. 한국어 보통 묵독 속도(1분에 약 300자 = 1초에 5자)
    letterLineMin: 800,   // 아주 짧은 줄도 최소 이만큼은 머무름
    letterGapCut: 1000,   // 문장마다 다음 문장이 뜨기까지를 이만큼 줄임 (위 최소 시간보다는 안 짧아짐)
    letterHintDelay: 1200, // 편지를 다 쓴 뒤 '화면을 눌러 계속'이 나오기까지
    hintDelay: 800,    // '화면을 눌러 계속'이 나타나기까지
    sceneFade: 800,     // 장면 전환 페이드
    envelopeOpen: 700,  // 봉투가 열리는 시간
    paperRise: 900,     // 편지지가 올라오는 시간
    approach: 1200,     // 카드가 화면 가득 커지며 다가가는 시간
    brighten: 1000,     // 카페가 밝아지는 시간
    doorOpen: 1100,     // 옷장 문이 열리는 시간
    itemStagger: 110,   // 옷장 칸이 하나씩 채워지는 간격
    itemPop: 450,       // 칸 하나가 나타나는 시간
    nameFade: 300,      // 상품명이 바뀌는 시간
    expressionHold: 1500, // 웃음·놀람 표정이 머무는 시간
    blinkMs: 150,       // 눈을 감고 있는 시간
    blinkMin: 3000,     // 눈 깜빡임 간격 (3~6초 사이 무작위)
    blinkMax: 6000,
    toTable: 1200,      // S0이 마루 쪽으로 확대되는 시간
    toTableFade: 600,   // S0 → S1 크로스페이드
    toSelect: 800,      // S1 차 상자가 커지며 S2로 이어지는 시간
    wardrobeToChoose: 800, // P3 '이 옷으로 할게요' → 배경 고르기(P1) 화면으로
    wardrobeOutro: 1400, // P1 배경을 고른 뒤 창밖 풍경이 떠올랐다 흐려지는 시간
    wardrobeToTable: 700, // 그다음 다탁(S1)이 나타나는 크로스페이드
    boxOpenDelay: 250,  // S2에 들어와서 뚜껑이 열리기까지 (S1에서 닫힌 상자가 커져서 넘어옴)
    boxOpen: 380,       // 뚜껑이 열리며 상자가 톡 튀어 오르는 시간
    teaPickHintDelay: 500, // 뚜껑이 열린 뒤 '찻잎을 골라 보세요' 안내가 뜨기까지
    toSelectFade: 400,  // S1 → S2 크로스페이드
    slotLift: 300,      // 고른 찻잎이 떠오르는 시간
    teaCard: 400,       // 차 카드가 펼쳐지는 시간
    boxBob: 3000,       // 차 상자가 한 번 들썩이는 간격
    lidOpen: 1200,
    scoopFly: 1000,
    scoopReturn: 600,
    leafFall: 900,
    scoopTiltMove: 700,  // 숟가락이 입구 위로 가며 기울어지는 시간
    pour: 2400,
    // S5 따르기
    potTilt: 600,        // 꾹 누르면 주전자가 기울어지는 시간
    potUntilt: 450,      // 손을 떼면 바로 서는 시간
    teaStreamIn: 220,    // 찻물줄기가 잔까지 내려오는 시간
    teaStreamOut: 260,   // 찻물줄기가 끊기는 시간
    pourFill: 3500,      // 계속 누르고 있을 때 잔이 90%까지 차는 시간
    toDrinkMove: 1400,   // 다 따른 뒤 찻잔·탁자가 S6 자리(가운데)로 옮겨 가는 시간
    toDrinkFade: 300,    // S6 화면으로 바꿀 때 겹치는 시간
    pourHintDelay: 800,
    pourHintIn: 800,          // 물줄기가 쏟아지는 시간
    // S6 마시기
    sipLift: 900,        // 잔을 들어 올리는 시간
    sipDrink: 1200,      // 한 모금 마시는 동안 찻물이 줄어드는 시간
    sipLower: 900,       // 잔을 내려놓는 시간
    sipGap: 2000,        // 모금과 모금 사이 최소 간격
    sipCaption: 1800,    // 모금 이름 자막이 보이는 시간
    drinkHintDelay: 800,
    drinkEnd: 1000,      // 다 마신 뒤 다음으로 가기 전 쉼
    sipBounce: 300,      // 셋째 모금, 내려놓을 때 잔이 통 튀는 시간
    vignetteIn: 1000,    // 둘째 모금, 차 색이 가장자리에 번지는 시간
    vignetteOut: 1500,   // 내려놓은 뒤 차 색이 사라지는 시간
    glowSettle: 1600,    // 마신 뒤 빛이 가라앉는 시간
    cheerPostedHold: 1600, // '쪽지를 붙여 두었어요'를 보여 주는 시간
    cheerLongPress: 600,   // 쪽지를 이만큼 누르고 있으면 '가리기'
    cheerPreview: 10000,   // S0 벽 보드 쪽지가 바뀌는 간격
    stampBoardIn: 700,   // 도장판이 나타나는 시간
    stampDrop: 520,      // 도장이 '쿵' 찍히는 시간
    endingStampGap: 250, // 엔딩에서 도장 사이 간격
    creditFade: 1500,    // 엔딩 크레딧이 나타나고 사라지는 시간
    creditHold: 2600,    // 크레딧이 머무는 시간
    drinkBrighten: 1500, // 셋째 모금, 창밖 흐림이 걷히는 시간
    kettleIn: 1000, kettleTilt: 700, kettleOut: 800, streamIn: 260, streamOut: 320,
    lidClose: 1000,
    brewSeconds: 60,
    brewSkip: 800,       // '건너뛰기'를 누르면 남은 우림을 이 시간 동안 빨리 감음
    smokePuff: 5000,     // 향 연기 뭉치 하나가 피어올라 사라지는 시간
    ripple: 1200,
    scoopBob: 3000,
    addLeavesPause: 1000,
    addLeavesToBrew: 600,
    brewEndFx: 800,
    brewEndPause: 1000,
    teaBoxHintDelay: 800, // S1에 들어온 뒤 안내가 나오기까지
    teaBoxHintIn: 800,
    addLeavesHintIn: 800,
    addLeavesHintOut: 500,
  },

  // S0 카페 창가 (1920×1008). 배경(1731×909)을 화면에 꽉 채웠을 때
  // 창 개구부는 x 386–1544, 마루 널빤지는 y 884부터 화면 아래까지.
  cafe: {
    // 탭하면 차 주문으로 넘어가는 영역: 창 아래 마루
    tableArea: { x: 386, y: 884, w: 1158, h: 124 },
    // 마루 오른쪽, 문기둥에 걸치지 않게 놓은 편지 봉투
    letter: { x: 1356, y: 876, w: 168, h: 105 },
  },

  // 차 5종 (순서 = 아이콘·도장 번호 순서)
  teas: [
    { id: 'green', name: '작설 녹차', taste: '풀잎 향, 살짝 쓴 뒤의 단맛', color: '#A8B84A' },
    { id: 'lotus', name: '연잎차', taste: '물가 풀내, 구수하고 맑음', color: '#B39B4E' },
    { id: 'chrysanthemum', name: '국화차', taste: '쌉쌀한 꽃향, 끝맛이 달다', color: '#E2B33C' },
    { id: 'plum', name: '매화차', taste: '아주 옅고 은은한 향', color: '#F0D5C4' },
    { id: 'hwangcha', name: '황차', taste: '구운 곡식 향, 부드럽고 단단함', color: '#B86A2A' },
  ],

  // S1 테이블 클로즈업. 소품은 화면 아래 다탁 위에 왼쪽부터.
  table: {
    zoom: 1.15, // S0에서 마루 쪽으로 확대되는 배율
    surface: { x: 0, y: 672, w: 1920, h: 336 }, // 임시 다탁 (화면 아래 1/3)
    teapot: { x: 276, y: 718, w: 360, h: 300 }, // 그림 아래 여백을 빼면 바닥이 y=960
    cup: { x: 692, y: 804, w: 220, h: 160 },    // 찻잔 바닥도 y=960 (차 상자와 같은 선)
    teaBox: { x: 968, y: 755, w: 405, h: 225 }, // tea_box_open.png 의 0.45배
    letter: { x: 1429, y: 880, w: 160, h: 100 },
    hintGap: 24, // 안내 문구와 차 상자 사이 간격
  },

  // S2 찻잎 고르기. 상자는 tea_box_open.png(900×500)의 1.3배, 위쪽 가운데.
  teaSelect: {
    scale: 1.3,
    box: { x: 375, y: 40, w: 1170, h: 650 },
    seal: 48,
    lift: 12,
    cardTop: 708,
  },

  // tea_box_open.png 안 5칸의 한지 바닥 위치 (원본 900×500 기준)
  // cx, cy = 칸 가운데, iconSize = 칸에 올릴 찻잎 아이콘 크기
  teaBox: {
    slots: [
      { slot: 1, teaId: "green", x: 56, y: 280, w: 146, h: 90, cx: 129, cy: 325, iconSize: 78 },
      { slot: 2, teaId: "lotus", x: 227, y: 280, w: 134, h: 90, cx: 294, cy: 325, iconSize: 78 },
      { slot: 3, teaId: "chrysanthemum", x: 391, y: 280, w: 134, h: 90, cx: 458, cy: 325, iconSize: 78 },
      { slot: 4, teaId: "plum", x: 554, y: 280, w: 136, h: 90, cx: 622, cy: 325, iconSize: 78 },
      { slot: 5, teaId: "hwangcha", x: 714, y: 280, w: 146, h: 90, cx: 787, cy: 325, iconSize: 78 },
    ],
  },

  // stamp_board.png 위 도장 칸 (원본 960×540 기준)
  // cx, cy, d = 동그라미 중심과 지름, tx, ty = 날짜를 쓸 밑줄 위치
  stampBoard: {
    scaleInScene: 1.3,  // S7·엔딩에서 도장판 크기 (960×540 의 배수)
    scaleInBook: 1.3,   // D 도장판 화면에서 크기
    stampFit: 0.86,     // 칸 지름 대비 도장 크기
    nameAbove: 17,      // 밑줄(ty) 위 차 이름 (원본 px) — 동그라미와 밑줄 사이 한가운데
    dateBelow: 24,      // 밑줄 아래 날짜 (원본 px)
    title: {x: 480, y: 110},
    slots: [
      { slot: 1, teaId: "green", cx: 118, cy: 280, d: 153, tx: 118, ty: 391 },
      { slot: 2, teaId: "lotus", cx: 299, cy: 280, d: 152, tx: 299, ty: 391 },
      { slot: 3, teaId: "chrysanthemum", cx: 480, cy: 280, d: 152, tx: 480, ty: 391 },
      { slot: 4, teaId: "plum", cx: 660, cy: 280, d: 152, tx: 660, ty: 391 },
      { slot: 5, teaId: "hwangcha", cx: 841, cy: 280, d: 153, tx: 841, ty: 391 },
    ],
  },

  // scoop.png 기준점 (원본 200×80 기준)
  // bowl = 찻잎을 얹을 자리, tip = 찻잎이 떨어지는 끝, grip = 손가락으로 잡는 자리
  scoop: {bowl: {x: 21, y: 40}, tip: {x: 4, y: 33}, grip: {x: 168, y: 37}},

  // S3 찻잎 넣기. 주전자는 teapot_body/lid(360×300)의 1.6배
  addLeaves: {
    table: { x: 580, y: 440, w: 760, h: 548 }, // tea_table.png 1.086배. 위에서 물 붓는 주전자가 들어올 자리를 두려고 아래쪽에 둠
    pot: { x: 691, y: 193, w: 576, h: 480 },   // 주전자 굽 가운데(그림 안 168, 236 ×1.6)가 탁자 윗면 정중앙(960, 571)
    mouth: { x: 175, y: 128 },
    mouthClip: 8,        // 입구 가운데에서 앞 테두리까지(px). 찻잎이 이 선 아래로 가면 안 보임
    mouthHalfWidth: 60,  // 부스러기가 퍼지는 폭 (입구 안쪽)
    pourAbove: 70,       // 기울인 숟가락 끝(찻잎 자리)이 입구보다 얼마나 위에 있을지
    scoopTilt: -30,      // 찻잎을 털 때 숟가락 기울기
    scoopHome: { x: 930, y: 564, w: 400, h: 160 }, // 탁자 오른쪽 앞에 놓인 찻숟가락
    pixel: 4,                                   // 물줄기 픽셀 한 칸 크기
    streamWidth: 22,                            // 물줄기 굵기(px). 클수록 콸콸
    waterPalette: ['#6FA9C2', '#A9D6E6', '#D8F0F7', '#FFFFFF'], // 진한 물빛 → 하이라이트
    scoopScale: 2,
    dropRadius: 120,
    // 뚜껑: 잠깐 들어 올린 뒤(lidLift) 왼쪽 다탁 위에 내려앉음(lidRest, 바닥 기준)
    lidLift: { x: -30, y: -70, rotate: -12 },
    lidRest: { x: -245, y: 223, rotate: -4 },  // 탁자 왼쪽 앞에 내려놓음
    lidRestOrigin: { x: 42, y: 90 },
    lidClosedOrigin: { x: 55, y: 35 },
    // 물 주전자 (water_kettle.png 288×240 을 1.3배로). spoutTip = 주둥이 끝, pivot = 기울이는 중심
    kettle: {
      w: 374, h: 312,                  // 그림의 1.3배
      spoutTip: { x: 16, y: 107 },
      pivot: { x: 208, y: 195 },
      tipAt: { x: 40, y: -150 },       // 기울였을 때 주둥이 끝: 입구 살짝 오른쪽, 위 (주전자는 화면 위로 잘려도 됨)
      landX: 6,                        // 물이 떨어지는 자리 (입구 가운데에서 오른쪽으로)
      enterFrom: { x: 420, y: -260 },  // 화면 오른쪽 위에서 들어옴
      tilt: -50,                       // 왼쪽으로 기울이는 각도 (주둥이가 아래를 향하게)
    },
  },

  // S4 우림 1분
  brew: {
    pot: { x: 623, y: 31, w: 720, h: 600 },   // 주전자 굽 가운데(그림 안 337, 452)가 탁자 윗면 정중앙(960, 483)   // 주전자 바닥(그림 안 y≈470)이 탁자 윗면에 닿게
    table: { x: 610, y: 362, w: 700, h: 505 }, // tea_table.png 700×505, 주전자 아래 다탁
    // 몸통 창(타원) 전체 + 2px 여유. surface = 창 위쪽에서 물 표면까지(px)
    water: { x: 193, y: 316, w: 279, h: 118, surface: 32 },
    paleBase: '#F6F1E4',   // 처음 물빛 (따뜻한 흰색)
    paleAmount: 0.8,       // 처음엔 차 색 20% + 흰빛 80%
    smokePuffs: 8,         // 향 연기 뭉치 개수
    steamKnob: { x: 350, y: 140 },
    incense: { x: 1560, y: 58, w: 60, h: 736 },        // 향 막대 아래 끝이 받침 접시 위(y 794)에 섬
    incenseStand: { x: 1544, y: 10, w: 290, h: 857 },  // 향 받침대. 바닥(y 867)이 탁자 다리 끝과 같은 높이
    // 마루에 내려놓기: 원래 다리 끝 높이(originY 867)를 y 로 내림. 다탁+주전자는 potScale 로 줄임(향은 크기 그대로)
    floor: { y: 990, originX: 960, originY: 867, potScale: 0.72 },
    incenseBurnH: 589,
    incenseClipEnd: 530,
    incenseEmberSize: 72,
    leafCount: 5,
    leafSize: 40,
  },

  // S5 따르기 (1920×1008 기준). 탁자+찻잔+주전자 묶음이 화면 가운데
  pour: {
    table: { x: 493, y: 432, w: 700, h: 505 },  // tea_table.png. 탁자+주전자 묶음이 화면 가운데
    // 실제 비율: 찻잔 지름(약 7cm)은 주전자 폭(약 18cm)의 0.4배 → 찻잔 1.25배, 주전자 1.6배
    cup: { x: 706, y: 365, w: 275, h: 200 },    // cup_front.png 220×160 의 1.25배, 탁자 윗면 정중앙
    // 찻잔 원본(220×160) 안에서 입구 안쪽 타원. depth = 잔이 비었을 때 찻물 표면이 내려가는 깊이
    cupInner: { cx: 109, cy: 40, rx: 76, ry: 22, depth: 18 },
    landOffset: 10,     // 찻물줄기가 떨어지는 자리 (입구 가운데에서 오른쪽으로, 원본 px)
    pot: { x: 864, y: -48, w: 576, h: 480 },    // teapot_side.png 1.6배, 손에 들고 잔 오른쪽 위에
    potPivot: { x: 304, y: 288 },               // 주전자 몸통 가운데 (기울이는 중심)
    spoutTip: { x: 16, y: 226 },                // 주둥이 끝
    tiltDeg: -30,
    maxFill: 0.9,       // 잔이 이만큼 차면 저절로 멈춤
    pixel: 4,           // 찻물줄기 픽셀 한 칸 크기
  },

  // S6 마시기. 탁자와 찻잔 자리는 pour 를 그대로 쓴다
  drink: {
    // 탁자+찻잔 묶음이 화면 정중앙. 찻잔 굽 가운데가 탁자 윗면 정중앙(960, 405)
    table: { x: 610, y: 284, w: 700, h: 505 },
    cup: { x: 823, y: 215, w: 275, h: 200 },
    liftTo: { x: 960, y: 640 },   // 들어 올린 잔의 바닥 가운데 위치
    liftScale: 1.8,
    sips: [0.6, 0.3, 0],          // 모금마다 남는 찻물 높이
    hitPad: 80,                   // 찻잔 주변 탭 여유
    vignetteAlpha: 0.35,
    bounce: 6,                    // 셋째 모금, 잔이 통 튀는 높이
    // 마시는 순간 창밖이 차 색으로 밝아지는 정도 (모금 1, 2, 3)
    glowPeak: [0.22, 0.32, 0.45],  // 마시는 동안 가장 밝을 때
    glowRest: [0.08, 0.15, 0.25],  // 내려놓은 뒤 남는 밝기 (모금마다 조금씩 더)
    dimPeak: [0.7, 0.5, 0.3],      // 어두운 막 (1 = 원래, 0 = 없음)
    dimRest: [0.9, 0.8, 0.6],
  },

  // 할아버지의 편지 다섯 통 (docs/GDD.md 5장 편지 전문). 한 줄 = 편지지 한 칸(세로).
  // 픽셀 글꼴은 띄어쓰기·문장부호도 한 칸씩 차지해서 한 줄은 14자(공백 포함) 이내로.
  // 편지지 한 장에 7칸이라, 7줄이 넘으면 '다음 장'. 마지막 칸은 '할아버지가' 서명 (서명만 혼자 다음 장에 남지 않게 줄 수를 맞춤).
  letters: {
    green: [
      '손주에게.',
      '올봄에도 뒷산 차밭에',
      '새잎이 났다.',
      '참새 혀만 한 잎을',
      '하나씩 따다 보면',
      '반나절이 금방 간다.',
      '급한 마음으로 따면',
      '잎이 다 찢어지더구나.',
      '천천히 따야 제대로 난다.',
      '바쁘다고 끼니 거르지',
      '마라.',
      '차 한 잔 우리는 1분은',
      '아무도 못 빼앗는다.',
    ],
    lotus: [
      '손주에게.',
      '마을 앞 연못에 연꽃이',
      '한창이다.',
      '장마 끝이라 물이',
      '흙빛인데, 그 속에서',
      '올라온 꽃은 어찌 저리',
      '희고 고운지.',
      '연잎은 비를 맞아도',
      '젖지 않고, 물방울을',
      '또르르 굴려',
      '보내더구나.',
      '도시 일이 흙탕물 같을',
      '때도 있겠지.',
      '어디에 뿌리를 두었든,',
      '네 꽃은',
      '네 빛깔대로 핀다.',
    ],
    chrysanthemum: [
      '손주에게.',
      '마당 국화가 다른 꽃들',
      '다 지고 나서야 피었다.',
      '네 할머니가 늘',
      "'늦둥이 꽃'이라 부르던",
      '녀석이다.',
      '남들 피는 때에 안 핀다고',
      '조바심 낸 적이 없다.',
      '서리 내릴 즈음엔 혼자',
      '노랗게 마당을 밝힌다.',
      '너도 남들보다 늦다고',
      '서두르지 마라.',
      '늦게 피는 꽃도 꽃이다.',
    ],
    plum: [
      '손주에게.',
      '네 할머니가 시집올 때',
      '심은 매화나무가',
      '올해도 눈 속에',
      '꽃을 달았다.',
      '할머니 가고 나서도',
      '한 해도',
      '거르지 않는다.',
      '그 추운 날 피는 꽃이',
      '향은 제일 깊더라.',
      '가까이 가지 않아도',
      '마당 끝까지 난다.',
      '지금 네가 춥다면,',
      '그만큼 깊어지는 중이다.',
      '네 할머니도 그렇게',
      '말했을 게다.',
    ],
    hwangcha: [
      '손주에게.',
      '나는 가진 게 많지 않다.',
      '아침엔 마당 쓸고,',
      '낮엔 밭 매고,',
      '저녁엔 툇마루에서',
      '차 한 잔 한다.',
      '그래도 하루가',
      '모자란 적은 없다.',
      '도시에 사는 네가',
      '이런 하루를 살기는',
      '어렵겠지.',
      '그래도 거기도 물이 흐르고',
      '나무가 자란다.',
      '네가 1분만 멈추면',
      '보일 게다.',
      '오늘 네 창밖에 있는 것을',
      '한번 봐라.',
    ],
  },

  // 엔딩 마지막 쪽지 (docs/GDD.md 5장)
  lastNote: [
    '다섯 잔을 다 마셨구나.',
    '네가 1분을 기다릴 줄',
    '알게 되었으니,',
    '이제 도시 어디서든',
    '쉴 수 있겠다.',
    '또 편지하마.',
  ],



  // 응원 보드 서버 (Supabase). 만드는 법: docs/SERVER_SETUP.md
  //   url, anonKey 를 Supabase 의 Project Settings → API 에서 복사해 넣으면 켜짐.
  //   비워 두면 서버 없이 동작 (남긴 쪽지는 이 브라우저에만 저장).
  //   anonKey 는 공개용 키라 게임 코드에 넣어도 됨. 'service_role' 키는 절대 넣지 마세요.
  server: {
    url: 'https://ujeocniymiptwmclnozm.supabase.co',
    anonKey: 'sb_publishable_p_xhQm18Z4RFQk2CegZvFg_ZpNPkyfG', // 공개용(publishable) 키
    listLimit: 80, // 한 번에 불러올 쪽지 수
    timeoutMs: 6000,
  },

  // 응원의 한마디 (docs/GDD.md S7, 운영 정책)
  cheer: {
    maxLength: 40,
    cooldownSec: 30, // 연달아 남길 때 쉬는 시간 (도배 방지)
    // S0 왼쪽 벽에 걸린 작은 응원 보드 (탭하면 B)
    wallBoard: { x: 110, y: 320, w: 250, h: 200 },
  },

  // B 응원 보드: 게임 공개 전에 팀이 미리 써서 붙여 둔 응원의 한마디 30개 (docs/GDD.md 운영 정책)
  // 서버가 생기기 전까지는 이 쪽지들이 '다른 플레이어의 쪽지' 역할. 문구·날짜는 자유롭게 바꿔도 됨 (40자 이내)
  cheerSeeds: [
    { text: '오늘도 버틴 당신, 정말 수고했어요.', teaId: 'green', date: '2026.12.08' },
    { text: '차 식기 전에, 숨 한 번 크게 쉬어요.', teaId: 'lotus', date: '2026.12.08' },
    { text: '잘하고 있어요. 생각보다 훨씬요.', teaId: 'chrysanthemum', date: '2026.12.07' },
    { text: '창밖 하늘 한번 보세요. 오늘 꽤 예뻐요.', teaId: 'hwangcha', date: '2026.12.07' },
    { text: '늦어도 괜찮아요. 국화도 늦게 피잖아요.', teaId: 'chrysanthemum', date: '2026.12.06' },
    { text: '1분 기다린 당신, 오늘 할 일 다 했어요.', teaId: 'green', date: '2026.12.06' },
    { text: '퇴근길에 좋아하는 노래 한 곡 들어요.', teaId: 'plum', date: '2026.12.05' },
    { text: '누군가 당신을 응원하고 있어요. 저요!', teaId: 'lotus', date: '2026.12.05' },
    { text: '오늘 하루 무사히 지나간 것만으로 충분해요.', teaId: 'hwangcha', date: '2026.12.04' },
    { text: '따뜻한 거 마시고 일찍 자요. 내일은 더 나아요.', teaId: 'plum', date: '2026.12.04' },
    { text: '실수해도 괜찮아요. 차도 다시 우리면 돼요.', teaId: 'green', date: '2026.12.03' },
    { text: '당신이 생각하는 것보다 당신은 단단해요.', teaId: 'lotus', date: '2026.12.02' },
    { text: '오늘의 나에게 수고했다고 말해 주기.', teaId: 'chrysanthemum', date: '2026.12.01' },
    { text: '바쁜 하루 속 이 1분, 우리 둘만의 쉼이에요.', teaId: 'hwangcha', date: '2026.11.30' },
    { text: '밥은 꼭 챙겨 먹어요. 할아버지도 그러셨죠?', teaId: 'green', date: '2026.11.29' },
    { text: '추운 날일수록 향이 깊어진대요. 힘내요.', teaId: 'plum', date: '2026.11.28' },
    { text: '어디에 있든 당신만의 빛깔로 피어요.', teaId: 'lotus', date: '2026.11.27' },
    { text: '천천히 가도 괜찮아요. 멈춰도 괜찮고요.', teaId: 'hwangcha', date: '2026.11.25' },
    { text: '오늘 웃은 일 하나만 떠올려 봐요.', teaId: 'chrysanthemum', date: '2026.11.24' },
    { text: '주말엔 핸드폰 내려놓고 산책 어때요?', teaId: 'green', date: '2026.11.22' },
    { text: '당신의 하루가 차 한 잔처럼 따뜻하길.', teaId: 'plum', date: '2026.11.20' },
    { text: '힘든 시기도 결국 지나가요. 꼭요.', teaId: 'lotus', date: '2026.11.18' },
    { text: '도시에서도 바람 냄새는 똑같아요.', teaId: 'hwangcha', date: '2026.11.15' },
    { text: '쉬는 것도 일이에요. 잘 쉬었어요.', teaId: 'green', date: '2026.11.12' },
    { text: '오늘 고생한 어깨, 토닥토닥.', teaId: 'chrysanthemum', date: '2026.11.08' },
    { text: '나만 힘든 거 아니라는 게 위로가 되네요.', teaId: 'plum', date: '2026.11.05' },
    { text: '작은 것에 기뻐하는 하루 되세요.', teaId: 'lotus', date: '2026.11.01' },
    { text: '지금 이 순간도 충분히 잘 살고 있어요.', teaId: 'hwangcha', date: '2026.10.28' },
    { text: '따뜻한 차 한 잔, 따뜻한 마음 한 잔.', teaId: 'green', date: '2026.10.20' },
    { text: '내일의 나에게: 오늘도 고마웠어.', teaId: 'plum', date: '2026.10.12' },
  ],
};
