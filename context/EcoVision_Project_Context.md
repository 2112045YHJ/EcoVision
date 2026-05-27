
---

# EcoVision 프로젝트 컨텍스트 및 핵심 개발 가이드 (최종 리비전)

이 문서는 **EcoVision** 플랫폼 개발 과정에서 AI 어시스턴트가 프로젝트의 전체적인 문맥과 아키텍처, 설계 결정, 그리고 기술 스택을 완벽하게 기억하고 일관성 있게 코드를 작성하기 위한 기준 문서입니다.

## 1. 프로젝트 개요 및 기술 스택

* **프로젝트명**: EcoVision
* **목적**: 탄소 중립 데이터 시각화 및 게이미피케이션 기반 커뮤니티 플랫폼
* **핵심 가치**: 사용자가 환경 데이터를 분석하고(대시보드), 시각화된 차트 스냅샷을 커뮤니티에 공유하며 소통. 활동에 따른 리워드(포인트/랭킹) 제공.
* **핵심 기술 스택**:
* **Frontend**: React 19, TypeScript, Zustand(전역 상태), React Query(서버 상태), **Toast UI Editor** & html-react-parser, **Tailwind CSS**
* **Backend**: Spring Boot 3.4.12, Java 17, Spring Data JPA, Spring Security (JWT)
* **Database**: MySQL 8.0.33, Oracle 19g, Redis
* **Infra/DevOps**: AWS EC2, Ansible (CI/CD 파이프라인 및 환경 구성 자동화), **Nginx (Reverse Proxy 및 정적 파일 서빙)**



---

## 2. 시스템 아키텍처 설계

### 2.1 프론트엔드 아키텍처 (React SPA)

* **상태 관리 분리**: UI 상태와 유저 세션은 `Zustand`로 가볍게 관리하고, 공공데이터 API 연동 및 게시글 목록 등 서버 데이터는 `React Query`를 사용하여 캐싱 및 옵티미스틱 업데이트(Optimistic Update) 처리.
* **컴포넌트 설계**: 재사용성을 극대화한 공통 차트 컴포넌트(`<EmbedChart />`)를 설계하여 대시보드와 커뮤니티 본문 렌더링 시 동일하게 사용.

### 2.2 백엔드 디렉토리 구조 (Layered Architecture)

* 패키지명: `com.ecovision.app`
* `config/`: 보안, CORS, JWT, Swagger, Multi-DataSource(MySQL/Oracle) 설정
* `security/`: JWT Provider, Custom Auth Filter
* `controller/`: REST API 엔드포인트, 입력값 검증 (Presentation Layer)
* `service/`: 핵심 비즈니스 로직, 트랜잭션 (Business Layer)
* `repository/`: Spring Data JPA(MySQL) 및 MyBatis/JDBC(Oracle) 접근 계층
* `entity/` & `dto/`: DB 매핑 도메인 객체 및 데이터 전송 불변 객체
* `exception/`: GlobalExceptionHandler 등 전역 예외 처리

### 2.3 Polyglot Persistence 전략

| 시나리오 | 데이터베이스 | 목적 / 대상 데이터 | 특징 및 흐름 |
| --- | --- | --- | --- |
| **A** | **MySQL 8.0** | 서비스 메인 트랜잭션 | 회원, 게시글, 댓글, 좋아요, 차트 스냅샷 JSON (JPA 활용) |
| **B** | **Oracle 19g** | 대규모 통계/분석 데이터 | 한전 시군구별 전력 사용량 CSV 배치 적재 및 복합 인덱스 통계 조회 |
| **C** | **Redis** | 인메모리 캐싱 / 실시간 | JWT Refresh Token, 실시간 탄소 랭킹보드(Sorted Set), API 응답 캐싱 |
| **D** | **Public API** | 외부 환경 데이터 연동 | 공공데이터포털 실시간 연동 (Spring WebClient를 통한 프록시 호출) |

---

## 3. 핵심 RESTful API 명세

| 도메인 | HTTP | 엔드포인트 | 역할 | 주요 페이로드 (Req/Res) |
| --- | --- | --- | --- | --- |
| **Auth** | POST | `/api/auth/login` | 로그인 및 토큰 발급 | Req: `email`, `password` / Res: `accessToken` |
| **Stats** | GET | `/api/data/greenhouse` | 온실가스 실시간 조회 | Req: `region`, `year` / Res: `List<StatDTO>` |
| **Charts** | POST | `/api/charts/snapshot` | **차트 스냅샷 생성** | Req: `filterOptions` (JSON) / Res: `snapshotId`, `embedUrl` |
| **Board** | POST | `/api/posts` | 게시글 등록 (에디터) | Req: `title`, `content` (HTML 포함) / Res: `postId` |
| **Board** | GET | `/api/posts/{id}` | 게시물 상세 로드 | Req: PathVariable `id` / Res: `PostDetailDTO` |

---

## 4. UI/UX 디자인 시스템

* **Color**: Primary(`#2E7D32` Eco Green), Secondary(`#1976D2` Trust Blue), Base(`#F8F9FA` Light Gray)
* **Typography**: Pretendard (가독성 중심 산세리프)
* **Interaction**: 카드 뷰 `border-radius: 12px`, 그림자 효과(`box-shadow`) 적용. 버튼 호버 시 명도 조절 및 트랜지션.

---

## 5. 화면 설계 및 사용자 여정 (Screen Flow)

1. **온보딩**: 메인(EV-01) ➔ 로그인(EV-02) ➔ 대시보드(EV-03)
2. **분석 및 공유**: 대시보드 데이터 필터링 ➔ 분석 결과 확인 ➔ 공유 모달(EV-04) ➔ **스냅샷 URL 클립보드 복사**
3. **커뮤니티 소통**: 커뮤니티 목록(EV-05) ➔ 게시글 작성 에디터(EV-06) 내 URL 붙여넣기 ➔ 프리뷰(EV-07) ➔ 게시글 상세(EV-08) 및 실시간 댓글
4. **리워드 확인**: 마이페이지(EV-09) 누적 절감량 ➔ 랭킹보드(EV-10) 순위 확인

---

## 6. 개발 진행 시 유의사항 및 코딩 가이드라인 (AI 리마인드용)

* **차트 임베딩 핵심 로직 구현**:
* 게시글 본문(`content`) 렌더링 시, 프론트엔드에서 `html-react-parser`와 정규식(Regex)을 사용하여 `<a href="/embed/...">` 형태의 패턴을 감지.
* 감지된 노드를 단순 텍스트가 아닌, 실제 Recharts 라이브러리가 적용된 `<EmbedChart snapshotId="..." />` 컴포넌트로 자동 치환하여 렌더링해야 함.


* **RESTful 아키텍처 엄수**:
* 과거 `t_board` (Controller-Thymeleaf) 방식의 SSR(Server-Side Rendering) 구현 경험이 있으나, 본 프로젝트에서는 뷰 반환 로직(`ModelAndView`, `String viewName`)을 철저히 배제함.
* 모든 백엔드 응답은 `@RestController`를 통한 JSON 형식(`ResponseEntity<T>`)이어야 함.


* **데이터소스 및 인프라 분리**:
* MySQL과 Oracle의 설정 클래스를 분리하고, `@Primary` 어노테이션을 통해 트랜잭션 매니저 충돌을 방지할 것.
* Ansible 스크립트 작성 시 멱등성(Idempotency)을 보장하여, 언제 CI/CD 파이프라인이 실행되더라도 AWS EC2 서버 환경이 안정적으로 유지되도록 구성할 것.

* **인프라 아키텍처 및 배포 환경 (AWS EC2 + Nginx)**:
* Nginx를 Reverse Proxy로 구성: `/` 경로는 프론트엔드 React 빌드 정적 파일을 직접 서빙하고, `/api` 경로는 백엔드 Spring Boot(포트 8080)로 포워딩.
* 배포 파이프라인(Ansible): 제어 노드에서 플레이북 실행 시 Git Pull ➔ 프론트 빌드 ➔ 백엔드 빌드 ➔ 서비스 재시작 자동 수행.
* 애플리케이션 프로필 분리: 로컬(`application-local.yml`)에서는 더미 설정(Placeholder)을, 운영(`application-prod.yml`)에서는 시스템 환경변수(`${ENV}`)를 사용하여 비밀번호 등 민감정보 노출 방지.

---

## 7. 개발 진행 내역 및 향후 로드맵 (Progress & Roadmap)

**[진행 내역]**
- **2026-05-12**: 프론트엔드/백엔드 환경 구성 시 발생한 의존성 꼬임 및 이클립스 인식 오류(`org.springframework cannot be resolved`)를 해결하기 위해 기존 폴더(`frontEnd`, `backEnd`)를 전면 삭제 후 재생성. 공식 스캐폴딩 도구(Vite CLI, Spring Initializr)를 통해 무결점 뼈대를 생성함. (WBS 3.1 완료)
- **2026-05-18**: WBS 3.2에 해당하는 인증(Auth) 아키텍처 구축 완료. 백엔드는 Spring Security, JWT, Redis 기반의 이원화된 토큰 체계(Access/Refresh)와 JPA Auditing을 적용. 프론트엔드는 React-Hook-Form, Zod, Zustand, Axios 인터셉터를 활용하여 견고한 회원가입/로그인 흐름과 프리미엄 UI(Tailwind)를 구현함.
- **2026-05-18**: WBS 3.3 공공데이터 수집 모듈(Spring Batch/Scheduler + WebClient) 구축 완료. 한전(전력사용량) 및 환경공단(온실가스 배출량) OpenAPI 통신 모듈을 작성하고 MySQL `energy_usages` 테이블에 적재(Upsert)하는 백엔드 로직 완성. (공공데이터포털 JSON 구조 예외 파싱 처리 포함)
- **2026-05-20**: WBS 4.1 대시보드 시각화 구현 완료. React Query와 Recharts를 활용하여 연도별/지역별 전력 및 탄소 배출량을 Dual Y-Axis 콤보 차트로 시각화. 프리미엄 Glassmorphism UI 및 로딩 스켈레톤 적용.
  - ⚠️ **[Technical Debt / 추후 보완 예정 사항]**: OpenAPI로 값을 불러오고 저장하는 과정(WBS 3.3)에서 배치 스케줄러 로직, 데이터 정합성 검증, 에러 핸들링 및 대용량 데이터 처리 성능 등 미흡한 부분이 발견됨. **커뮤니티 기능(WBS 4.2)을 전부 구현한 뒤 다시 돌아와서 리팩토링 및 고도화 진행 예정.**

**[향후 로드맵 (Next Steps)]**
1. **커뮤니티/게시판 구현 (WBS 4.2)**: Toast UI Editor를 활용한 게시글 작성 기능 및 차트 스냅샷 URL을 활용한 자동 임베딩 렌더링 기능 개발.
2. **커뮤니티 디테일 구현 (WBS 4.3)**: 게시글 상세 조회, 실시간 댓글 기능 및 좋아요(리워드 포인트) 처리 기능 구현.
3. **API 데이터 수집/저장 로직 리팩토링**: 이전에 미뤄둔 OpenAPI 통신 및 DB 적재(배치) 로직의 안정성 및 성능 최적화.
4. **부가 기능 (WBS 5.X)**: 마이페이지 포인트 조회, 검색 필터링 최적화.
5. **인프라 통합 (Ansible)**: 작성해 둔 Ansible 플레이북(`deploy.yml`)을 통해 최종 AWS EC2 역방향 프록시(Nginx) 환경으로 배포.