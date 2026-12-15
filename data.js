// 러브랩 — 기본값과 고를 수 있는 목록들

export const uid = () => Math.random().toString(36).slice(2, 10);

export function defaultPage(handle = '') {
  return {
    v: 1,
    profile: {
      icon: 'sentiment_satisfied', photo: '', header: '',
      name: handle || '', handleText: handle ? '@' + handle : '', role: '',
      bubble: '', bubbleStyle: 'bubble', bubblePos: 'side',
      bio: '', tags: '', footer: '',
      sns: [], snsStyle: 'glass',
      pin: '', info: [], free: [], extraMode: 'fold',
      stats: [{ v: '', l: '' }, { v: '', l: '' }, { v: '', l: '' }],
      cardNo: '', brand: '', logo: '', logoIcon: '',
      tabTitle: '', favicon: ''
    },
    links: [],
    blocks: [],
    pinFirst: null,
    look: {
      layout: 'h', btn: 'group', headerPhoto: false,
      wide: 'off', wideY: 'top', swipe: 'list', blockSplit: 'none',
      skin: 'glass', tone: 'auto',
      pcard: 'glass', psize: 'm', accent: '#ff5ea8',
      nameColor: '', subColor: '', extraColor: '',
      ring: 'none', shape: 'circle',
      font: '', titleFont: '',
      colors: { bg: '', neon: '', panel: '', text: '', g1: '', g2: '', g3: '' },
      radius: null, shadow: null,
      bgPc: '', bgMobile: '', dayNight: 'off', bgNightPc: '', bgNightMobile: '', nightFrom: 19, nightTo: 6,
      pattern: 'none', dim: 0, blur: 0,
      show: { pcard: true, arrows: true, dots: true, panel: true, foot: true },
      arrowStyle: 'round', arrowIcon: 'chevron_left', dotStyle: 'dot',
      tap: 'none', enter: 'none', click: 'none', tilt: 'none',
      cursor: 'default', cursorImg: '', trail: 'none', cursorColor: '',
      css: '', clock: 'min'
    },
    music: {
      tracks: [], style: 'pill',
      posPc: 7, posMobile: 7, dragPc: null, dragMobile: null,
      colors: { accent: '', bg: '', text: '' }, cover: '',
      autoplay: true, loop: true, shuffle: false, volume: 40
    },
    privacy: 'public'
  };
}

export function newLink() {
  return { id: uid(), title: '새 링크', desc: '', url: '', color: '', icon: '', img: '', zoom: 1, x: 50, y: 50, hideHost: false, block: null, lock: null };
}

export const LAYOUTS = [['h', 'view_carousel', '가로'], ['v', 'view_agenda', '세로'], ['one', 'view_day', '한 페이지']];
export const BTNS = [
  ['group', 'view_agenda', '묶음'], ['sep', 'splitscreen', '따로 카드'], ['pill', 'smart_button', '알약'],
  ['outline', 'check_box_outline_blank', '테두리만'], ['text', 'notes', '글자만'], ['textline', 'reorder', '글자만 + 줄'],
  ['pop', 'web_asset', '톡 튀는'], ['tile2', 'grid_view', '타일 두 칸'], ['receipt', 'receipt_long', '영수증'],
  ['badge', 'badge', '사원증'], ['ticket', 'airplane_ticket', '탑승권']
];
export const SKINS = [['glass', 'blur_on', '글래스'], ['memo', 'web_asset', '메모장'], ['win98', 'desktop_windows', 'Win98'], ['terminal', 'terminal', '터미널'], ['pager', 'tablet_android', '삐삐'], ['cyber', 'memory', '사이버']];
export const TONES = [['auto', 'brightness_auto', '자동'], ['light', 'light_mode', '라이트'], ['dark', 'dark_mode', '다크']];
export const PCARDS = [['glass', 'blur_circular', '글래스'], ['insta', 'photo_camera', '인스타'], ['window', 'web_asset', '창'], ['student', 'badge', '학생증'], ['pass', 'confirmation_number', '출입증'], ['mini', 'horizontal_rule', '미니'], ['none', 'account_circle', '카드 없이'], ['photo', 'image', '사진 카드'], ['bigname', 'title', '이름 크게']];
export const RINGS = [['none', '없음'], ['thin', '얇은 선'], ['grad', '그라데이션 링'], ['shine', '반짝이는 링'], ['neon', '네온 링']];
export const BUBBLES = [['note', '노트'], ['bubble', '말풍선'], ['status', '상태 한 줄'], ['retro', '레트로']];
export const BUBBLE_POS = [['top', '아바타 위'], ['side', '아바타 옆'], ['under', '이름 아래']];

// 빠르게 시작: [이름, 스킨, 밝기, 배치]
export const PRESETS = [
  ['글래스 · 가로', 'glass', 'light', 'h'], ['글래스 · 세로', 'glass', 'light', 'v'],
  ['글래스 다크 · 가로', 'glass', 'dark', 'h'], ['글래스 다크 · 세로', 'glass', 'dark', 'v'],
  ['메모장 · 가로', 'memo', 'light', 'h'], ['메모장 · 세로', 'memo', 'light', 'v'],
  ['Win98 · 가로', 'win98', 'light', 'h'], ['Win98 · 세로', 'win98', 'light', 'v'],
  ['터미널 · 가로', 'terminal', 'dark', 'h'], ['터미널 · 세로', 'terminal', 'dark', 'v'],
  ['삐삐', 'pager', 'light', 'v'],
  ['사이버 · 가로', 'cyber', 'dark', 'h'], ['사이버 · 세로', 'cyber', 'dark', 'v'],
  ['글래스 · 한 페이지', 'glass', 'light', 'one'], ['글래스 다크 · 한 페이지', 'glass', 'dark', 'one']
];

export const SWATCHES = ['#5ef0ff', '#ff5ea8', '#b26bff', '#39ff5a', '#ffd23f', '#ff6a3d', '#ffffff', '#0e8fa6', '#1b1f26', '#000000'];
export const COLOR_PRESETS = [
  { bg: '#fdf2f8', neon: '#ff5ea8', panel: '#ffffff', text: '#3a2433', g1: '#ffd1e8', g2: '#e9d5ff', g3: '#bae6fd' },
  { bg: '#0f1020', neon: '#5ef0ff', panel: '#181a33', text: '#e8ecff', g1: '#3b2bff', g2: '#ff2bd6', g3: '#00e1ff' },
  { bg: '#efe8fb', neon: '#7f58d6', panel: '#ffffff', text: '#3a2a5e', g1: '#c3a4f2', g2: '#f3edfd', g3: '#e6bfe8' },
  { bg: '#f6f1e7', neon: '#ff6a3d', panel: '#fffaf0', text: '#2b2118', g1: '#ffd9a8', g2: '#ffe9c7', g3: '#f7c6b5' },
  { bg: '#0a0f0a', neon: '#39ff5a', panel: '#0f1a10', text: '#c8ffd0', g1: '#0c3', g2: '#063', g3: '#9f9' },
  { bg: '#111111', neon: '#ffd23f', panel: '#1d1d1d', text: '#f5f5f5', g1: '#ffd23f', g2: '#ff6a3d', g3: '#3d3dff' }
];

export const FONTS = [
  ['', '스킨 기본', ''],
  ['Pretendard', 'Pretendard', '깔끔한 고딕'], ['IBM Plex Sans KR', 'IBM Plex Sans KR', '모던 고딕'],
  ['Noto Sans KR', 'Noto Sans KR', '본고딕'], ['Gothic A1', 'Gothic A1', '단단한 고딕'],
  ['Nanum Gothic', '나눔고딕', ''], ['Gowun Dodum', '고운돋움', '둥근 고딕'], ['Sunflower', '해바라기', '가는 고딕'],
  ['Noto Serif KR', 'Noto Serif KR', '본명조'], ['Nanum Myeongjo', '나눔명조', ''], ['Gowun Batang', '고운바탕', '부드러운 명조'],
  ['Hahmlet', '함렛', '현대 명조'], ['Song Myung', '송명', '옛 활자'], ['Do Hyeon', '도현', '굵은 제목'],
  ['Jua', '주아', '동글동글'], ['Black Han Sans', '검은고딕', '아주 굵게'], ['Gaegu', '개구', '손글씨'],
  ['Nanum Pen Script', '나눔펜', '펜 손글씨'], ['Hi Melody', '하이멜로디', '귀여운 손글씨'], ['Orbit', '오르빗', '둥근 모노'],
  ['Nanum Gothic Coding', '나눔고딕코딩', '모노'], ['Space Mono', 'Space Mono', '영문 모노'], ['Orbitron', 'Orbitron', '영문 SF'],
  ['VT323', 'VT323', '비디오 화면']
];

export function fontHref(fams) {
  const g = fams.filter(f => f && f !== 'Pretendard');
  if (!g.length) return '';
  return 'https://fonts.googleapis.com/css2?' + g.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&') + '&display=swap';
}

export const SNS = [
  ['x', 'X'], ['instagram', '인스타그램'], ['discord', '디스코드'], ['youtube', '유튜브'], ['tiktok', '틱톡'],
  ['threads', '스레드'], ['bluesky', '블루스카이'], ['twitch', '트위치'], ['pixiv', '픽시브'], ['postype', '포스타입'],
  ['kakaotalk', '카카오톡'], ['naver', '네이버'], ['spotify', '스포티파이'], ['github', '깃허브'], ['mail', '메일'], ['web', '웹사이트']
];
export const SNS_STYLES = [['glass', '유리'], ['brand', '브랜드 색'], ['icon', '아이콘만'], ['pill', '알약 + 이름']];
export const SNS_COLORS = { x: '#000', instagram: '#e1306c', discord: '#5865f2', youtube: '#ff0000', tiktok: '#000', threads: '#000', bluesky: '#0285ff', twitch: '#9146ff', pixiv: '#0096fa', postype: '#ff5f5f', kakaotalk: '#fee500', naver: '#03c75a', spotify: '#1db954', github: '#181717', mail: '#6b7280', web: '#6b7280' };
// 상표 아이콘(단순화한 모양, 직접 그림)
export const SNS_SVG = {
  x: '<path d="M4 4l7.2 9.6L4.4 20h2l5.8-5.6L16.6 20H20l-7.5-10L18.9 4h-2l-5.2 5.1L7.9 4z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3"/>',
  discord: '<path d="M19 6.2A16 16 0 0 0 15 5l-.5 1a14 14 0 0 0-5 0L9 5a16 16 0 0 0-4 1.2C2.6 10 2 13.6 2.3 17.2A16 16 0 0 0 7.2 19.7l1-1.6a10 10 0 0 1-1.6-.8l.4-.3a11.4 11.4 0 0 0 10 0l.4.3-1.6.8 1 1.6a16 16 0 0 0 4.9-2.5c.4-4.2-.6-7.8-2.7-11zM9 15c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/>',
  youtube: '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.5.4 7.8.4 7.8.4s6.3 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
  tiktok: '<path d="M16.5 3c.3 2.2 1.6 3.6 3.8 3.8v3a7 7 0 0 1-3.8-1.2v6.2A5.8 5.8 0 1 1 10.7 9v3.1a2.8 2.8 0 1 0 2.8 2.8V3z"/>',
  threads: '<path d="M12.2 21c-5 0-8.2-3.2-8.2-9s3.3-9 8.2-9c3.7 0 6.3 1.8 7.3 5l-2 .6c-.8-2.4-2.6-3.6-5.3-3.6-3.7 0-6 2.5-6 7s2.3 7 6 7c3 0 5-1.7 5-4 0-1.4-.7-2.4-1.9-2.9-.3 2.3-1.8 3.8-4.2 3.8-2 0-3.4-1.2-3.4-2.9 0-2 1.8-3.2 4.6-3.2.6 0 1.1 0 1.6.1-.2-1.3-1-2-2.3-2-1 0-1.8.4-2.3 1.1L7.7 7.9c.9-1.2 2.3-1.8 4-1.8 2.6 0 4.2 1.6 4.4 4.3 2.1.8 3.4 2.6 3.4 4.8 0 3.4-3 5.8-7.3 5.8zm.3-8.3c-1.7 0-2.6.6-2.6 1.4 0 .7.7 1.2 1.7 1.2 1.4 0 2.2-.9 2.3-2.5-.4-.1-.9-.1-1.4-.1z"/>',
  bluesky: '<path d="M6.3 4.6C8.6 6.3 11 9.8 12 11.7c1-1.9 3.4-5.4 5.7-7.1 1.7-1.2 4.3-2.2 4.3.8 0 .6-.3 5-.5 5.8-.7 2.6-3.4 3.3-5.8 2.9 4.2.7 5.2 3.1 2.9 5.4-4.4 4.5-6.3-1.1-6.6-2.6-.3 1.5-2.2 7.1-6.6 2.6-2.3-2.3-1.3-4.7 2.9-5.4-2.4.4-5.1-.3-5.8-2.9C2.3 10.4 2 6 2 5.4c0-3 2.6-2 4.3-.8z"/>',
  twitch: '<path d="M4 3l-1 4v13h5v3h3l3-3h4l4-4V3zm16 10-3 3h-4l-3 3v-3H6V5h14zM15 7h2v5h-2zm-5 0h2v5h-2z"/>',
  pixiv: '<path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm4.5 15V6.5h4a4 4 0 0 1 0 8H10V18zM10 8v5h2.5a2.5 2.5 0 0 0 0-5z"/>',
  postype: '<path d="M6 3h7a6 6 0 0 1 0 12H9.5v6H6zm3.5 3.3v5.4H13a2.7 2.7 0 0 0 0-5.4z"/>',
  kakaotalk: '<path d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.9 5.3 4.7 6.7l-1 3.7c-.1.3.3.6.6.4l4.3-2.9c.5.1.9.1 1.4.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/>',
  naver: '<path d="M4 4h5.4l5.3 7.7V4H20v16h-5.4L9.3 12.3V20H4z"/>',
  spotify: '<circle cx="12" cy="12" r="10"/><path d="M7 9.5c3.6-1 7.5-.7 10.5 1M7.5 12.5c3-.8 6-.5 8.6.9M8 15.4c2.4-.6 4.8-.4 6.9.7" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
  github: '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>',
  mail: '<path d="M3 5h18v14H3zm2 2v.4l7 4.6 7-4.6V7zm0 2.8V17h14V9.8l-7 4.6z"/>',
  web: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-3a15 15 0 0 0-1.3-3.9A8 8 0 0 1 18.9 8zM12 4c.9 1.2 1.6 2.6 2 4h-4c.4-1.4 1.1-2.8 2-4zM4.3 14a8 8 0 0 1 0-4h3.4a16 16 0 0 0 0 4zm.8 2h3a15 15 0 0 0 1.3 3.9A8 8 0 0 1 5.1 16zm3-8h-3a8 8 0 0 1 4.3-3.9A15 15 0 0 0 8.1 8zM12 20c-.9-1.2-1.6-2.6-2-4h4c-.4 1.4-1.1 2.8-2 4zm2.3-6H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4zm.3 5.9a15 15 0 0 0 1.3-3.9h3a8 8 0 0 1-4.3 3.9zm1.7-5.9a16 16 0 0 0 0-4h3.4a8 8 0 0 1 0 4z"/>'
};

export const ICON_CATS = {
  '기본': 'favorite home star link bookmark search settings info help check close add remove menu more_horiz lock lock_open key visibility visibility_off push_pin flag label sell bolt',
  '소통': 'chat forum mail call send campaign notifications alternate_email share thumb_up thumb_down sms contact_mail person group diversity_3',
  '글쓰기': 'edit edit_note draw history_edu article description menu_book auto_stories book feed newspaper sticky_note_2 notes format_quote',
  '미디어': 'photo_camera image photo_library movie videocam music_note headphones album radio mic play_circle live_tv podcasts library_music queue_music',
  '감정': 'sentiment_satisfied mood sentiment_very_satisfied sentiment_dissatisfied sentiment_neutral heart_broken favorite_border emoji_emotions celebration volunteer_activism cake',
  '자연': 'eco park forest local_florist spa nature water_drop sunny wb_sunny dark_mode bedtime cloud ac_unit thunderstorm pets cruelty_free',
  '먹거리': 'coffee local_cafe restaurant ramen_dining bakery_dining icecream cookie lunch_dining local_bar wine_bar emoji_food_beverage cake',
  '장소': 'place location_on map explore flight train directions_car two_wheeler sports_motorsports home_work apartment beach_access castle stadium',
  '쇼핑': 'shopping_bag shopping_cart storefront redeem card_giftcard sell loyalty diamond paid',
  '취미': 'sports_esports videogame_asset palette brush sports_motorsports sports_soccer sports_basketball fitness_center theater_comedy toys extension casino',
  '시간': 'schedule alarm today calendar_month event hourglass_empty timer update history',
  '기기': 'smartphone laptop desktop_windows tablet_android keyboard mouse headset watch memory terminal wifi',
  '일·학업': 'work school science calculate psychology badge business_center assignment inventory_2 lightbulb rocket_launch',
  '화살표': 'arrow_outward arrow_forward arrow_back north_east chevron_right chevron_left expand_more expand_less open_in_new call_made trending_flat'
};

// 화면 효과 — 「넣기」로 CSS 칸 끝에 붙여요 (직접 만든 효과)
export const FX = {
  bubbles: ['🫧 올라오는 거품', `/* 올라오는 거품 */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(circle,rgba(255,255,255,.55) 0 3px,transparent 4px),radial-gradient(circle,rgba(255,255,255,.4) 0 2px,transparent 3px),radial-gradient(circle,rgba(255,255,255,.35) 0 5px,transparent 6px);background-size:120px 160px,80px 120px,200px 260px;animation:llfx-up 14s linear infinite}
@keyframes llfx-up{to{background-position:0 -160px,0 -120px,0 -260px}}`],
  fireflies: ['✨ 반딧불이', `/* 반딧불이 */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(circle,#fff8b0 0 1.5px,rgba(255,240,120,.35) 3px,transparent 7px),radial-gradient(circle,#fff8b0 0 1px,rgba(255,240,120,.3) 2px,transparent 5px);background-size:170px 190px,110px 140px;animation:llfx-fly 9s ease-in-out infinite alternate}
@keyframes llfx-fly{0%{background-position:0 0,40px 30px;opacity:.5}50%{opacity:1}100%{background-position:30px -40px,10px 60px;opacity:.6}}`],
  particles: ['💫 떠다니는 빛 입자', `/* 떠다니는 빛 입자 */
body::after{content:"";position:fixed;inset:-20%;pointer-events:none;z-index:0;background-image:radial-gradient(circle,rgba(255,255,255,.8) 0 1px,transparent 2px),radial-gradient(circle,rgba(255,200,255,.6) 0 1.5px,transparent 3px);background-size:90px 90px,140px 140px;animation:llfx-drift 30s linear infinite}
@keyframes llfx-drift{to{transform:translate(90px,140px)}}`],
  deepsea: ['🌊 심해 부유물', `/* 심해 부유물 */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(circle,rgba(160,220,255,.35) 0 1px,transparent 2px) 0 0/60px 70px,radial-gradient(circle,rgba(160,220,255,.25) 0 2px,transparent 3px) 20px 30px/130px 150px,linear-gradient(transparent,rgba(0,20,60,.25));animation:llfx-sink 40s linear infinite}
@keyframes llfx-sink{to{background-position:0 70px,20px 180px,0 0}}`],
  gold: ['✦ 금빛 별가루', `/* 금빛 별가루 */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(circle,#ffe08a 0 1px,transparent 2px),radial-gradient(circle,#ffd04d 0 1.5px,transparent 2.5px);background-size:70px 90px,130px 110px;animation:llfx-twinkle 3s ease-in-out infinite alternate}
@keyframes llfx-twinkle{from{opacity:.35}to{opacity:1}}`],
  snow: ['❄ 눈 내리는 밤', `/* 눈 내리는 밤 */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(circle,#fff 0 2px,transparent 3px),radial-gradient(circle,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle,rgba(255,255,255,.7) 0 1px,transparent 2px);background-size:140px 140px,90px 90px,60px 60px;animation:llfx-snow 12s linear infinite}
@keyframes llfx-snow{to{background-position:30px 140px,-20px 90px,10px 60px}}`],
  sakura: ['🌸 벚꽃 흩날림', `/* 벚꽃 흩날림 */
body::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:0;background-image:radial-gradient(ellipse 5px 3px,#ffc0d9 0 90%,transparent),radial-gradient(ellipse 4px 2.5px,#ffd6e6 0 90%,transparent);background-size:160px 170px,110px 130px;animation:llfx-petal 16s linear infinite}
@keyframes llfx-petal{to{background-position:-160px 170px,-110px 260px}}`]
};

export const PLAYERS = [
  ['pill', '알약 — 판 + 제목 + ▶'], ['circle', '동그라미 — 음표 버튼만'], ['bar', '하단 한 줄 — 맨 아래 얇은 줄'],
  ['minimal', '미니멀 — BGM 글자 + 네모 버튼'], ['ring', '링 — 진행이 도는 동그라미 버튼'], ['terminal', '터미널 — $ play 제목'],
  ['marquee', '글자 한 줄 — 흐르는 제목만'], ['pixel', '픽셀 — 8비트 게임기'], ['retro', '레트로 — 디스플레이 + 버튼'],
  ['album', '앨범 카드 — 커버 이미지 + 제목'], ['dot', '점 하나 — 작은 점 + BGM'], ['note', '음표 — 선 음표 하나'],
  ['textonly', '글자만 — play ▸'], ['eq', '막대 셋 — 작은 이퀄라이저']
];
export const POS9 = ['왼쪽 위', '위 가운데', '오른쪽 위', '왼쪽 가운데', '한가운데', '오른쪽 가운데', '왼쪽 아래', '아래 가운데', '오른쪽 아래'];

export const CURSORS = [['default', 'block', '기본'], ['arrow', '', '화살'], ['star', '', '별'], ['heart', '', '하트'], ['spark', '', '반짝'], ['moon', '', '달'], ['drop', '', '물방울'], ['flower', '', '꽃'], ['paw', '', '발바닥'], ['custom', 'add_photo_alternate', '내 사진']];
export const CURSOR_GLYPH = { arrow: '➤', star: '★', heart: '♥', spark: '✦', moon: '☾', drop: '💧', flower: '❀', paw: '🐾' };
export const TRAILS = [['none', '없음'], ['spark', '반짝이'], ['dust', '· · · 별가루'], ['heart', '♥ 하트'], ['bubble', '○ 물방울'], ['petal', '❀ 꽃잎'], ['snow', '❄ 눈']];
