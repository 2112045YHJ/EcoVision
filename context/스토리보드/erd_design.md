# 🌿 EcoVision 데이터베이스 설계서 (ERD & DDL)

본 설계서는 EcoVision 플랫폼의 확장성과 데이터 무결성을 보장하기 위해 10년 차 이상 시니어 DBA 관점에서 작성된 실무용 데이터베이스 스키마입니다. 스프링 부트(Spring Data JPA) 환경과 MySQL 8.0.33 버전에 최적화되어 있습니다.

## 1. 테이블 관계 및 설계 의도 요약

### 1.1 주요 엔티티 관계 (Entity Relationship)
- **Users 1 : N Posts** / **Users 1 : N Comments**
  - 한 명의 회원은 여러 게시글과 댓글을 작성할 수 있습니다.
- **Posts 1 : N Comments**
  - 하나의 게시글에는 여러 개의 댓글이 달릴 수 있습니다.
- **Users N : M Posts (Post_Likes 테이블을 통한 매핑)**
  - 사용자는 여러 게시물에 좋아요를 누를 수 있으며, 게시글 역시 여러 사용자로부터 좋아요를 받을 수 있습니다. 중복 방지를 위해 복합 유니크 제약조건을 설정했습니다.
- **Users 1 : N Point_History**
  - 게이미피케이션 기능을 위해 사용자의 포인트 변동 내역을 1:N으로 추적합니다.
- **Users 1 : N Chart_Snapshots**
  - 사용자가 대시보드에서 생성한 차트 스냅샷(공유 링크)을 저장합니다. (비회원 공유 허용 시 `user_id`는 NULL 허용 가능)

### 1.2 핵심 설계 보완 사항 반영 💡
1. **차트 스냅샷 (`Chart_Snapshots`)**: 공유 URL의 해킹 및 예측을 방지하고 충돌을 막기 위해 PK를 **`UUID(VARCHAR(36))`**로 설정했습니다. 동적으로 변하는 차트 필터 조건은 MySQL 8.0의 강력한 **`JSON` 타입**(`chart_metadata`)을 활용하여 스키마 변경 없이 유연하게 확장 가능하도록 설계했습니다.
2. **공공데이터 테이블 (`Energy_Usages`)**: Oracle 19g에 적재될 대용량 통계 데이터 테이블입니다 (MySQL 문법으로 논리적 모델링). 대시보드에서 빈번하게 발생하는 "특정 지역의 특정 기간" 조회 속도를 극대화하기 위해 `region_code`와 `usage_year_month` 컬럼에 **복합 인덱스(Composite Index: `idx_region_date`)**를 구성했습니다.
3. **논리 삭제 (Soft Delete)**: `Users`, `Posts`, `Comments` 등 핵심 테이블에 물리적 삭제(`DELETE`) 대신 **`deleted_at (TIMESTAMP)`** 컬럼을 두어 실수로 인한 데이터 유실 방지 및 통계적 무결성을 보장합니다.
4. **감사 컬럼 (Audit Columns)**: 모든 테이블에 레코드 생성 시점을 추적하는 `created_at`을 기본(Default `CURRENT_TIMESTAMP`)으로 설정했으며, 정보 변경이 일어나는 엔티티에는 `updated_at` (Default `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`)을 표준화하여 반영했습니다.

---

## 2. MySQL 8.0 DDL Scripts

아래 스크립트를 통해 설계된 데이터베이스 스키마를 즉시 생성할 수 있습니다.

```sql
-- 1. Users (회원) 테이블
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '사용자 고유 ID',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '이메일 (로그인 ID)',
    password VARCHAR(255) NOT NULL COMMENT '암호화된 비밀번호',
    nickname VARCHAR(50) NOT NULL UNIQUE COMMENT '커뮤니티 닉네임',
    avatar_url VARCHAR(255) COMMENT '프로필 이미지 URL',
    total_points INT DEFAULT 0 COMMENT '누적 에코 포인트',
    saved_carbon DECIMAL(10,2) DEFAULT 0.00 COMMENT '누적 탄소 절감량 (kg)',
    region VARCHAR(50) COMMENT '소속 지역 (랭킹용)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '가입일시',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    deleted_at TIMESTAMP NULL DEFAULT NULL COMMENT '탈퇴일시 (Soft Delete 적용)'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='회원 정보';

-- 2. Posts (게시글) 테이블
CREATE TABLE posts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '게시글 고유 ID',
    user_id BIGINT NOT NULL COMMENT '작성자 ID',
    category VARCHAR(20) NOT NULL COMMENT '카테고리 (공지, 분석, 팁 등)',
    title VARCHAR(200) NOT NULL COMMENT '게시글 제목',
    content TEXT NOT NULL COMMENT '게시글 본문 (HTML 및 차트 임베드 URL 포함)',
    view_count INT DEFAULT 0 COMMENT '조회수',
    like_count INT DEFAULT 0 COMMENT '좋아요 수',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '작성일시',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    deleted_at TIMESTAMP NULL DEFAULT NULL COMMENT '삭제일시 (Soft Delete 적용)',
    CONSTRAINT fk_posts_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='커뮤니티 게시글';

-- 3. Comments (댓글) 테이블
CREATE TABLE comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '댓글 고유 ID',
    post_id BIGINT NOT NULL COMMENT '대상 게시글 ID',
    user_id BIGINT NOT NULL COMMENT '작성자 ID',
    content VARCHAR(1000) NOT NULL COMMENT '댓글 내용',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '작성일시',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
    deleted_at TIMESTAMP NULL DEFAULT NULL COMMENT '삭제일시 (Soft Delete 적용)',
    CONSTRAINT fk_comments_post_id FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE,
    CONSTRAINT fk_comments_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='게시글 댓글';

-- 4. Post_Likes (게시글 좋아요 이력 - N:M 매핑 테이블)
CREATE TABLE post_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '고유 ID',
    user_id BIGINT NOT NULL COMMENT '좋아요 누른 유저 ID',
    post_id BIGINT NOT NULL COMMENT '좋아요 대상 게시글 ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '좋아요 누른 일시',
    UNIQUE KEY uk_user_post (user_id, post_id) COMMENT '복합 유니크: 유저별 동일 게시글 중복 좋아요 방지',
    CONSTRAINT fk_likes_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_likes_post_id FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='게시글 좋아요 이력';

-- 5. Point_History (포인트 변동 이력 테이블)
CREATE TABLE point_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '고유 ID',
    user_id BIGINT NOT NULL COMMENT '사용자 ID',
    point_amount INT NOT NULL COMMENT '변동 포인트량 (+/-)',
    reason VARCHAR(100) NOT NULL COMMENT '변동 사유 (예: 글 작성, 출석 등)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '발생일시',
    CONSTRAINT fk_points_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='사용자 포인트 획득 및 차감 이력';

-- 6. Chart_Snapshots (차트 스냅샷 테이블 - 핵심 기능 추가)
CREATE TABLE chart_snapshots (
    id VARCHAR(36) PRIMARY KEY COMMENT '공유용 고유 UUID (PK)',
    user_id BIGINT COMMENT '생성한 유저 ID (비회원일 경우 NULL 허용)',
    chart_metadata JSON NOT NULL COMMENT '차트 필터 및 데이터 속성 (JSON 타입)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
    CONSTRAINT fk_snapshots_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공유된 차트 스냅샷 메타데이터';

-- 7. Energy_Usages (공공데이터 테이블 - 보조 RDBMS 논리 모델)
CREATE TABLE energy_usages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '고유 ID',
    region_code VARCHAR(20) NOT NULL COMMENT '법정동/행정동 코드',
    usage_year_month VARCHAR(6) NOT NULL COMMENT '사용 연월 (YYYYMM)',
    power_usage DECIMAL(15,2) NOT NULL COMMENT '전력 사용량',
    carbon_emission DECIMAL(15,2) NOT NULL COMMENT '탄소 배출량 환산치',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '데이터 적재일시',
    INDEX idx_region_date (region_code, usage_year_month) COMMENT '대시보드 통계 조회를 위한 복합 인덱스'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='공공데이터 전력 사용량 통계 (읽기 전용)';
```
