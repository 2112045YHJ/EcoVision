# EcoVision 커뮤니티 게시판 개발 컨텍스트 요약

본 문서에는 **EcoVision** 프로젝트의 탄소 중립 커뮤니티 게시판 기능과 관련하여 진행된 백엔드 및 프론트엔드 전체 개발 내용 및 히스토리가 기록되어 있습니다.

---

## 1. 데이터베이스 및 엔티티 수정 (DB 안정성 확보)
* **`user_id` 관련 JPA 저장 오류 해결**:
  - `Post` 엔티티가 새로운 연관 관계인 `author_id`(User)를 가짐에 따라 DB 레거시 컬럼인 `user_id`에 값이 주입되지 않아 발생하던 `SQL Error: 1364 (Field 'user_id' doesn't have a default value)` 오류를 해결했습니다.
  - `Post` 저장 시 작성자의 ID를 `userId` 필드에 명시적으로 매핑해 기존 DB 제약조건을 준수하도록 조치했습니다.
* **본문 글자 수 늘림 제한 문제 해결**:
  - 대시보드 차트 등의 대용량 본문 HTML 코드가 삽입될 때 발생하는 `Data truncation: Data too long for column 'content'`를 방지하기 위해 `Post` 엔티티의 `content` 컬럼 타입을 `@Column(columnDefinition = "LONGTEXT")` 또는 `@Lob` 구조로 설정하여 대용량 데이터를 원활히 수용하도록 수정했습니다.

---

## 2. 대시보드 차트 공유(임베드) 기능
* **동작 원리**:
  - 대시보드 공유 기능에서 복사해온 차트 URL(`http://.../dashboard/shared/{uuid}`)을 사용자가 게시글 본문에 그대로 붙여넣으면, 저장 및 조회 시 자동으로 감지하여 차트를 즉시 렌더링합니다.
* **정규식(Regex) 최적화**:
  - `BoardDetail.tsx`에서 UUID의 5개 영역 표준 형식(8-4-4-4-12)을 온전히 감지할 수 있도록 `EMBED_URL_REGEX`를 다음과 같이 수정 및 고도화했습니다:
    ```typescript
    const EMBED_URL_REGEX = /https?:\/\/[^\s]+?\/dashboard\/shared\/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/gi;
    ```
  - 감지된 URL 영역을 프론트엔드 상에서 `SharedDashboardView` 컴포넌트로 치환하여 차트가 본문에 생생하게 복구되도록 구현했습니다.

---

## 3. 추천/비추천 및 댓글 CRUD 기능
* **추천 / 비추천 기능**:
  - `PostService`에 사용자당 글 하나에 대해 추천/비추천 토글 처리가 가능한 API 및 비즈니스 로직을 구축하고, 상세페이지(`BoardDetail.tsx`) 하단에 추천 및 비추천 버튼을 연동했습니다.
* **댓글 CRUD 및 인라인 수정**:
  - 댓글 작성 및 삭제 API 연동 완료.
  - 자신이 쓴 댓글을 수정할 수 있도록 댓글 옆에 수정 단추(연필 아이콘)를 달고, 클릭 시 텍스트 창이 나타나 실시간으로 인라인 수정(`updateComment`)이 동작하도록 프론트엔드와 백엔드를 연동했습니다.

---

## 4. 게시판 카테고리(공지/일반/정보공유) 도입
* **백엔드 구조화 및 Enum화**:
  - `Category` Enum(`NOTICE`, `GENERAL`, `INFO_SHARE`)을 정의하여 `Post` 엔티티의 타입 안전성을 보장했습니다 (`@Enumerated(EnumType.STRING)` 설정).
* **NOTICE(공지사항) 권한 검증 및 보안 방어**:
  - `PostService.createPost` 및 `updatePost` 메소드 실행 시, 요청 카테고리가 `NOTICE`일 때 토큰 기반 로그인 사용자 정보의 `Role`이 `ADMIN`인지 확인하는 검증 코드를 삽입하여 불법 작성을 완전 차단했습니다.
  - 권한이 없을 경우 `AccessDeniedException` 예외를 던집니다.
* **프론트엔드 UI 조건부 렌더링 및 뱃지 표시**:
  - `BoardWrite.tsx`: 작성 화면에서 현재 로그인된 사용자가 관리자(`ADMIN`) 권한일 때만 '공지(NOTICE)' 옵션을 선택할 수 있도록 드롭다운 목록을 제어했습니다.
  - `BoardList.tsx` & `BoardDetail.tsx`: 글 목록과 상세 화면 제목 앞에 `공지` (빨간색 뱃지), `정보공유` (초록색 뱃지)를 표시하고, 일반 글은 뱃지 없이 깔끔하게 표시됩니다.
* **카테고리 필터링 적용**:
  - `BoardList.tsx` 상단에 **전체 / 공지 / 정보공유** 탭 필터링 버튼들을 도입했습니다.
  - 사용자가 탭을 누르면, 백엔드 페이징 API(`GET /api/posts?category={category}`)를 호출하여 Fetch Join된 쿼리를 통해 해당하는 게시물 목록만을 정확히 필터링해 가져옵니다.

---

## 5. 댓글 UI 레이아웃 겹침 문제 해결 (Refactoring)
* **기존 문제**:
  - 댓글 우측 상단의 작성/수정 시간 텍스트와 수정 및 삭제 버튼들이 서로 겹쳐서 기기와 해상도에 따라 보기 불편하고 조작이 어려운 시각적 결함이 있었습니다.
* **해결 조치**:
  - 댓글 컴포넌트 내부에서 기존의 `absolute` 위치 속성을 완전히 걷어냈습니다.
  - 헤더 영역 전체를 Tailwind의 `flex justify-between items-center w-full` 구조로 통일하여 좌측 그룹(`[닉네임 + 날짜]`)과 우측 그룹(`[수정/삭제 버튼들]`)이 서로의 영역을 침범하지 않고 깔끔하게 우측 끝으로 밀려나도록 Flexbox 구조로 리팩토링했습니다.

---

## 6. 개발 파일 변경 요약

| 구분 | 파일명 | 변경 요약 |
|:---|:---|:---|
| **백엔드** | [Category.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/entity/mysql/Category.java) | `NOTICE`, `GENERAL`, `INFO_SHARE` 값을 가지는 카테고리 Enum 신규 추가 |
| **백엔드** | [Post.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/entity/mysql/Post.java) | `category` 필드 Enum 타입 전환 및 `update` 메소드 시 카테고리 반영 추가 |
| **백엔드** | [PostRequestDto.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/dto/PostRequestDto.java) | category 필드 추가 (글 작성/수정 시 전송용) |
| **백엔드** | [PostResponseDto.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/dto/PostResponseDto.java) | category 필드 추가 및 Enum 객체를 String 형태로 빌더 매핑 |
| **백엔드** | [PostRepository.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/repository/mysql/PostRepository.java) | 카테고리별 Fetch Join 페이징 쿼리(`findAllByCategoryWithAuthor`) 선언 |
| **백엔드** | [PostService.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/service/PostService.java) | `createPost`/`updatePost` 내 `NOTICE` 권한(`ADMIN`) 검증 로직 구현, `getPosts` 카테고리 필터 검색 오버로드 구현 |
| **백엔드** | [PostController.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/controller/PostController.java) | `getPosts` 컨트롤러 메소드에 `@RequestParam` 카테고리 바인딩 |
| **프론트** | [board.ts](file:///c:/semi/frontEnd/src/api/board.ts) | Post DTO 인터페이스에 category 속성 정의 및 `fetchPosts` 파라미터 매핑 |
| **프론트** | [BoardWrite.tsx](file:///c:/semi/frontEnd/src/pages/board/BoardWrite.tsx) | 글 작성/수정 시 카테고리 설정 셀렉트 박스 추가 (ADMIN 권한 체크 연동) |
| **프론트** | [BoardList.tsx](file:///c:/semi/frontEnd/src/pages/board/BoardList.tsx) | 상단 카테고리 탭(전체/공지/정보공유) 필터링 구현 및 제목 앞 카테고리 뱃지 조건부 렌더링 |
| **프론트** | [BoardDetail.tsx](file:///c:/semi/frontEnd/src/pages/board/BoardDetail.tsx) | 상세 본문 카테고리 뱃지 추가 및 댓글 헤더 겹침 방지 Flexbox 레이아웃 적용 |
| **백엔드** | [MypageController.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/controller/MypageController.java) | 프로필 수정 API가 빈 응답 대신 JSON 성공 객체(`Map<String, Object>`)를 반환해 프론트엔드 Axios 파싱 실패 문제 해결 |
| **백엔드** | [User.java](file:///c:/semi/backEnd/src/main/java/com/ecovision/app/entity/mysql/User.java) | `avatarUrl` 컬럼 매핑을 `columnDefinition = "MEDIUMTEXT"`로 늘려 Base64 이미지 수용 |
| **프론트** | [Mypage.tsx](file:///c:/semi/frontEnd/src/pages/Mypage.tsx) | GIF 파일 차단, 1:1 드래그앤드롭 수동 이미지 자르기(Canvas) 및 JPEG 0.7 압축 기능 탑재한 모달 구현 |

---

## 7. 프로필 수정 오류 해결 및 이미지 수동 자르기(Cropper) & 압축 인프라
* **프로필 수정 "무조건 실패" 버그 수정**:
  - 기존에 `PUT /api/mypage/profile` 컨트롤러가 `ResponseEntity<Void>`를 반환하여 빈 본문(empty body)을 보냈을 때, Axios가 응답 JSON의 역직렬화(Deserialization)를 시도하다 JSON 파싱 에러를 발생시키는 false-positive 에러를 수정했습니다.
  - 리턴 타입을 `ResponseEntity<Map<String, Object>>`로 명확하게 변경하여 `{ "success": true, "message": "..." }` 응답 객체를 내려보내도록 해결했습니다.
* **프로필 이미지 컬럼 크기 수정**:
  - 로컬 MySQL 데이터베이스 `users` 테이블의 `avatar_url` 타입을 `VARCHAR(255)`에서 `MEDIUMTEXT`로 전환하고, JPA 엔티티 `User`에서도 `columnDefinition = "MEDIUMTEXT"`로 매핑을 수정하여 base64 인코딩 이미지를 직접 저장할 수 있도록 확장했습니다.
* **GIF 파일 업로드 차단**:
  - 프로필 이미지로 애니메이션 이미지(`.gif` 및 `image/gif`)를 업로드하려 할 경우 얼럿을 통해 제한하고 입력을 거부하는 보안 밸리데이션을 프론트엔드에 추가했습니다.
* **사용자 수동 이미지 크롭(Zoom & Pan) 및 캔버스 압축**:
  - 프로필 사진 수정 시 텍스트 형태의 URL 입력을 완전 대체하는 파일 탐색기를 연동했습니다.
  - 이미지 로드 시 180x180 뷰포트에 1:1 크롭박스 형태의 오버레이를 생성하고, 마우스 드래그 및 모바일 터치 스와이프 이벤트를 통해 사용자가 원하는 위치로 직접 이동(Pan)할 수 있게 하였습니다.
  - 배율 슬라이더(1.0x ~ 3.0x Zoom)를 이용해 자유롭게 줌인/줌아웃을 할 수 있습니다.
  - '확인' 버튼을 클릭하면 HTML5 Canvas의 `getBoundingClientRect()` 상대 비율 연산을 거쳐 사용자가 배치한 구도 그대로를 `150x150` 규격으로 정밀 크롭 및 JPEG 0.7 화질로 압축한 Base64 데이터를 생성해 데이터베이스에 무손실 대비 가벼운 용량으로 저장됩니다.
