// ───────── 러브랩 설정 ─────────
// 1) 파이어베이스 콘솔 → 프로젝트 설정 → 내 앱(웹) 의 설정을 그대로 붙여 넣어요.
//    null 이면 '체험 모드'(이 브라우저에만 저장)로 돌아가요.
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBx5G3tHk9zLeHrLERc_j8kdE4J1hzJI_0",
  authDomain: "lovelap-links.firebaseapp.com",
  projectId: "lovelap-links",
  storageBucket: "lovelap-links.firebasestorage.app",
  messagingSenderId: "605138766320",
  appId: "1:605138766320:web:f4ff465278e3d018d03535"
};

// 2) 관리자(트친 초대) 구글 계정. firestore.rules 의 isAdmin 과 같게.
export const ADMIN_EMAILS = ['chukbokmomsohee@gmail.com'];

// 3) 파이어베이스 Storage(사진 · mp3 원본 저장)를 켰으면 true.
//    false 면 사진은 줄여서 데이터베이스에 넣고, mp3 파일 올리기는 막아요(mp3 주소 · 유튜브는 돼요).
export const USE_STORAGE = true;

// 4) 초대받은 사람만 가입 (트친 전용)
export const INVITE_ONLY = true;

export const SITE = 'Love Lap';
export const SITE_HOST = 'luvlap.me'; // 하단 문구에 쓰는 이름
