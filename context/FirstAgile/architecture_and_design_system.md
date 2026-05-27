# 2.2 시스템 아키텍처 및 API 연동 설계서

## 1. 백엔드 디렉토리 및 패키지 구조 (Layered Architecture)
Spring Boot 3.4.12 기반의 철저한 RESTful 아키텍처를 준수하며, 유지보수성과 확장성을 고려하여 계층형(Layered) 구조로 설계합니다.

```text
com.ecovision.app
├── config/         # 환경 설정 (Security, CORS, Swagger, MySQL/Oracle DB 멀티 데이터소스 설정)
├── security/       # 보안 계층 (JWT Provider, Custom Filter, 인증/인가 처리 로직)
├── controller/     # 프레젠테이션 계층 (React 클라이언트 통신용 REST API 엔드포인트)
├── service/        # 비즈니스 로직 계층 (핵심 비즈니스 규칙 및 트랜잭션 단위 처리)
├── repository/     # 데이터 접근 계층 (Polyglot Persistence 적용)
│   ├── mysql/      # 메인 DB (회원, 커뮤니티 게시글 등) JPA Repository
│   └── oracle/     # 대용량 데이터 (한전 전력사용량 등) MyBatis 또는 JPA/JDBC 접근
├── entity/         # 도메인 모델 계층 (DB 테이블과 매핑되는 JPA Entity)
├── dto/            # 데이터 전송 객체 계층 (Request/Response용 불변 객체, Validation 포함)
└── exception/      # 전역 예외 처리 계층 (GlobalExceptionHandler, Custom Exceptions)
```
* **역할 요약**: 클라이언트의 요청은 `Controller`가 받아 `DTO`로 변환 후 `Service`로 전달합니다. `Service`는 비즈니스 로직을 수행하며 `Repository`를 통해 DB의 `Entity`를 조작합니다. 이후 결과를 다시 `DTO`로 변환하여 클라이언트에게 JSON 형태로 응답합니다.

## 2. 데이터베이스 분리 및 통신 흐름도 (Polyglot Persistence)
시스템 성능 최적화를 위해 메인 서비스 데이터(MySQL)와 대용량 집계 데이터(Oracle)를 분리하고, 외부 API를 실시간 연동하는 구조입니다.

### 시나리오 A: 커뮤니티 게시글 작성 (MySQL 기반 로직)
* **흐름**: `React (Client)` ➔ **[POST Request (JSON)]** ➔ `Spring Boot Controller` ➔ `Service` (권한 검증 및 로직 처리) ➔ `Repository (MySQL)` ➔ `MySQL 8.0` (데이터 저장) ➔ `Service` ➔ `Controller` ➔ **[201 Created Response]** ➔ `React`
* **설명**: 회원 정보와 게시글, 댓글 등 트랜잭션이 잦고 관계형 무결성이 중요한 데이터는 MySQL에 즉시 CRUD 처리됩니다.

### 시나리오 B: 대규모 데이터 조회 (Oracle 19g KEPCO 데이터)
* **흐름**: `React (Client)` ➔ **[GET Request]** ➔ `Spring Boot Controller` ➔ `Service` ➔ `Repository (Oracle)` ➔ `Oracle 19g` (적재된 대용량 CSV 데이터 집계/조회) ➔ `Service` (포맷 변환) ➔ `Controller` ➔ **[200 OK Response]** ➔ `React`
* **설명**: 한전 전력사용량(CSV)은 별도 배치(Batch) 프로세스를 통해 Oracle DB에 정기적으로 적재됩니다. 클라이언트 요청 시 대용량 쿼리에 강점이 있는 Oracle에서 데이터를 집계하여 반환합니다.

### 시나리오 C: 온실가스 데이터 실시간 호출 (공공데이터포털 API)
* **흐름**: `React (Client)` ➔ **[GET Request]** ➔ `Spring Boot Controller` ➔ `Service` ➔ `WebClient / RestTemplate` ➔ `공공데이터포털 API` ➔ `Service` (JSON/XML 응답 파싱 및 가공) ➔ `Controller` ➔ **[200 OK Response]** ➔ `React`
* **설명**: 실시간성이 중요한 온실가스 데이터는 서버 측에서 프록시 역할을 수행하여 외부 API를 직접 호출하고, 클라이언트가 사용하기 편한 형태로 정제하여 응답합니다. (CORS 문제 방지 및 API Key 보안 유지)

## 3. 핵심 RESTful API 명세 (Sample Table)

| 도메인 | HTTP Method | API Endpoint | 역할 및 설명 | Request | Response |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/login` | 사용자 로그인 및 JWT 발급 | `{"email", "password"}` | `{"accessToken", "userInfo"}` |
| **Data** | `GET` | `/api/data/greenhouse` | 온실가스 배출량 실시간 데이터 조회 (연도별/지역별 필터 지원) | `?year=2025&region=서울` | `[{"year", "region", "value"}]` |
| **Data** | `GET` | `/api/data/power-usage` | 한전 전력사용량 데이터 조회 (Oracle 연동) | `?startDate=&endDate=` | `{"totalUsage", "trends": []}` |
| **Charts** | `POST` | `/api/charts/snapshot` | 사용자가 커스터마이징한 차트의 스냅샷 생성 및 공유용 URL 발급 | `{"chartConfig", "chartData"}` | `{"snapshotId", "shareUrl"}` |
| **Community**| `POST` | `/api/posts` | 커뮤니티 새 게시글 작성 (차트 스냅샷 포함 가능) | `{"title", "content", "chartId"}` | `{"postId", "createdAt"}` |
| **Community**| `GET` | `/api/posts/{id}` | 특정 커뮤니티 게시글 상세 조회 | PathVariable: `id` | `{"title", "content", "author"...}` |

---

# 2.3 UI/UX 디자인 시스템 및 화면 설계서

## 1. 디자인 시스템 (Design System)

### 1.1 Color Palette
환경(Eco)의 친환경적인 느낌과 데이터(Data) 플랫폼의 신뢰감을 조화롭게 표현합니다.

*   **Primary (Eco Green)**: `#2E7D32`
    *   **사용처**: 주요 Call-to-Action(CTA) 버튼, 활성화된 탭, 차트의 메인 강조 데이터, 브랜드 로고.
*   **Secondary (Trust Blue)**: `#1976D2`
    *   **사용처**: 서브 버튼, 하이퍼링크 텍스트, 정보성 알림(Info), 데이터 시각화 시 보조 지표 색상.
*   **Background (Light Gray)**: `#F8F9FA`
    *   **사용처**: 웹 앱 전체 배경색. 화이트 카드 뷰와의 명도 대비를 통해 콘텐츠를 돋보이게 함.
*   **Text Primary (Dark Gray)**: `#212529`
    *   **사용처**: 타이틀(H1~H3), 본문(Body) 등 가독성이 필요한 주요 텍스트.
*   **Text Secondary (Gray)**: `#6C757D`
    *   **사용처**: 부가 설명 텍스트, 날짜, 비활성화된 아이콘 및 플레이스홀더.

### 1.2 Typography
모던하고 가독성이 뛰어난 산세리프 폰트인 **Pretendard**를 기본 폰트로 사용합니다.

*   **H1 (Page Title)**: 32px / Bold (700) - 페이지의 가장 큰 주제 (예: 대시보드 메인 타이틀)
*   **H2 (Section Title)**: 24px / Bold (700) - 카드나 섹션의 제목
*   **H3 (Sub Title)**: 20px / SemiBold (600) - 모달 제목, 부가 섹션 제목
*   **Body 1 (Default)**: 16px / Regular (400) - 일반 본문, 게시글 내용
*   **Body 2 (Small)**: 14px / Regular (400) - 캡션, 태그, 부가 데이터 수치

### 1.3 UI Components
*   **Button**: `border-radius: 8px` 적용으로 부드럽고 현대적인 느낌 부여. Hover 시 밝기를 10% 어둡게(`brightness(0.9)`) 하거나 투명도(`opacity: 0.8`)를 조절하고 `transition: all 0.2s ease`를 적용하여 동적 인터랙션 제공.
*   **Card View**: 콘텐츠 컨테이너는 `border-radius: 12px`, `background: #FFFFFF`를 적용하고, `box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05)`를 부여하여 배경과 입체적으로 분리.
*   **Chart Theme (Recharts)**: 데이터 구분력을 높이기 위해 Primary Green과 Secondary Blue를 축으로 하되, 다중 데이터 표현 시 `#FFA000` (Amber), `#E53935` (Red) 등의 보색 계열을 활용하여 직관성을 극대화함. 그리드 라인은 연한 회색(`#E9ECEF`), 툴팁은 반투명 다크 모드(`rgba(0,0,0,0.8)`)로 스타일링.

---

## 2. 스토리보드 화면 전환 흐름도 (Screen Flow)
확정된 10장의 화면이 사용자의 여정(User Journey)에 따라 어떻게 유기적으로 전환되는지 정의한 흐름도입니다.

**[초기 진입 및 대시보드 플로우]**
*   **메인 (EV-01)** ➔ `[헤더 '로그인' 버튼 클릭]` ➔ **로그인 (EV-02)**
*   **로그인 (EV-02)** ➔ `[인증 성공]` ➔ **대시보드 (EV-03)**
*   **메인 (EV-01)** ➔ `[CTA '데이터 보러가기' 클릭]` ➔ **대시보드 (EV-03)**

**[데이터 시각화 및 공유 플로우]**
*   **대시보드 (EV-03)** ➔ `[차트 우측 상단 '공유하기' 아이콘 클릭]` ➔ **차트 공유 모달 (EV-04)**
*   **차트 공유 모달 (EV-04)** ➔ `[커뮤니티에 의견 남기기 클릭]` ➔ **게시글 에디터 (EV-06)** *(선택한 차트가 첨부된 상태로 전환)*
*   **차트 공유 모달 (EV-04)** ➔ `[임베드 코드 생성 및 '미리보기' 클릭]` ➔ **임베드 프리뷰 (EV-07)**

**[커뮤니티 활동 플로우]**
*   **GNB(공통 헤더)** ➔ `['커뮤니티' 메뉴 클릭]` ➔ **커뮤니티 목록 (EV-05)**
*   **커뮤니티 목록 (EV-05)** ➔ `[우측 하단 '새 글 작성' 클릭]` ➔ **게시글 에디터 (EV-06)**
*   **게시글 에디터 (EV-06)** ➔ `[작성 완료 후 '등록' 클릭]` ➔ **게시글 상세 (EV-08)**
*   **커뮤니티 목록 (EV-05)** ➔ `[특정 게시글 행/카드 클릭]` ➔ **게시글 상세 (EV-08)**

**[개인화 및 기타 플로우]**
*   **GNB(공통 헤더)** ➔ `[사용자 프로필 아이콘 클릭]` ➔ **마이페이지 (EV-09)**
*   **GNB(공통 헤더)** ➔ `['랭킹' 메뉴 클릭]` ➔ **랭킹 보드 (EV-10)**
