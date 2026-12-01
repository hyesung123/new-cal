# moa 관리자 사이트 — Vercel 프로젝트

이 폴더는 기존 Cloudflare Worker 관리자 사이트를 Vercel용 정적 프런트엔드와 Node.js Functions로 옮긴 프로젝트입니다.

## 포함된 API

- `GET /api/session`, `POST /api/session`, `DELETE /api/session`: 관리자 로그인과 30일 세션
- `GET /api/data`, `PUT /api/data`: 계정 데이터 읽기/저장
- `GET /api/instagram/status`, `POST /api/instagram/connect`, `GET /api/instagram/callback`, `DELETE /api/instagram/connection`: Meta 연결
- `POST /api/profile-photo`, `GET /api/evidence/:id`: 사진 처리
- `GET /api/public-feed`: 공개용 추적 브랜드와 확정 행사 피드
- 그 외 `/api/*` 경로는 Worker 핸들러에 전달되며 미지원 경로는 404를 반환합니다.

## Vercel 환경 변수

`.env.example`의 항목을 Vercel 프로젝트 환경 변수에 설정하세요.

- `META_APP_ID`, `META_CONFIG_ID`, `META_APP_SECRET`: 기존 Meta 앱 값. 시크릿은 `META_APP_SECRET`에 Secret으로 등록합니다.
- `META_OAUTH_REDIRECT_URI`: Vercel 도메인의 `/api/instagram/callback` 주소. 같은 주소를 Meta 앱의 허용 리디렉션 URI에도 등록합니다.
- `MOA_ADMIN_USER_ID`: 기존 Sites 데이터 키를 그대로 읽으려면 원래 관리자 사이트의 `oai-authenticated-user-id` 값이 필요합니다. 이 값이 다르면 예전 데이터와 암호화된 Instagram 토큰을 찾지 못합니다.
- `MOA_PUBLIC_FEED_USER_ID`: 공개 피드가 읽을 계정 ID. `MOA_ADMIN_USER_ID`와 같으면 비워도 됩니다.
- `MOA_ADMIN_PASSWORD`: Vercel 관리자 로그인 비밀번호.
- `MOA_SESSION_SECRET`: 32자 이상의 임의 문자열. 로그인 쿠키 서명에 사용합니다.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`: 기존 Sites `BUCKET`과 같은 Cloudflare R2 버킷을 S3 호환 API로 연결합니다. R2 토큰에는 해당 버킷 읽기/쓰기 권한이 필요합니다.

관리자 Sites의 `BUCKET`은 플랫폼이 주입한 R2 바인딩이지, 계정 ID나 버킷 자격 증명이 아닙니다. Vercel은 이 바인딩을 직접 사용할 수 없으므로 Cloudflare 계정이 소유한 R2 버킷과 S3 API 키를 연결해야 합니다. 현재 Sites 환경에서 실제 버킷명이나 사용자 소유 R2 자격 증명은 확인되지 않았습니다. 따라서 새 버킷을 연결하면 기존 데이터가 자동으로 이동하지 않으며, 기존 bucket/key에 접근할 수 있을 때만 데이터가 이어집니다. 환경 변수나 키 값을 Git에 올리지 마세요.

## 실행 및 배포

기본 브랜치를 GitHub에 올리고 Vercel에서 이 폴더를 프로젝트 루트로 가져오면 `npm run build`로 정적 프런트엔드를 준비하고 `/api/*` 함수들을 배포합니다. 배포 후 Meta 콜백 주소를 실제 Vercel 도메인으로 등록하세요.

기존 사이트와 같은 R2 버킷 및 `MOA_ADMIN_USER_ID`를 지정하면 데이터 키 구조를 재사용합니다. 관리자 Sites에서 `MOA_PUBLIC_FEED_USER_ID`는 아직 설정되지 않았습니다. `MOA_ADMIN_USER_ID`를 모르면 임의 값을 넣지 말고, 기존 사이트의 인증된 요청에서 `oai-authenticated-user-id`를 확인해 사용하세요. 공개 웹사이트가 별도 Vercel 프로젝트라면 해당 프로젝트의 피드 중계 주소도 새 관리자 Vercel 도메인으로 바꾸어야 합니다.
