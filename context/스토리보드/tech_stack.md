# 🌿 EcoVision 개발 환경 및 기술 스택 (Tech Stack)

안정적이고 확장 가능한 탄소중립 데이터 시각화 플랫폼(EcoVision) 구축을 위한 프론트엔드, 백엔드, DB 및 인프라 기술 스택 정의서입니다.

## 1. 프론트엔드 (Frontend)
- **언어**: TypeScript 5.x
- **프레임워크**: React 19
- **빌드 툴**: Vite
- **상태 관리**:
  - **전역 상태**: Zustand (가벼운 상태 관리)
  - **서버 상태 관리**: React Query (API 통신, 옵티미스틱 업데이트 처리)
- **라우팅**: React Router DOM v6
- **주요 라이브러리**:
  - `Recharts`: 동적 차트(라인/바) 시각화 및 인터랙션
  - `React Quill` & `html-react-parser`: 위지윅 에디터 적용 및 동적 차트 본문 치환 렌더링
  - `react-copy-to-clipboard`: 필터링된 차트 메타데이터 기반 고유 URL 공유 기능
  - `Framer Motion` & `react-countup`: 마이페이지 및 랭킹보드 게이미피케이션 애니메이션
  - `React Hook Form` + `Zod`: 폼 렌더링 최적화 및 유효성 검사
  - `DOMPurify`: XSS 공격 방어
- **스타일링**: Tailwind CSS

## 2. 백엔드 (Backend)
- **언어**: Java 17 (JDK 17)
- **프레임워크**: Spring Boot 3.4.12
- **보안 및 인증**: Spring Security + JWT (무상태 인증 아키텍처)
- **데이터 영속성**: Spring Data JPA / Hibernate
- **외부 통신**: Spring WebClient (또는 RestTemplate)
- **기타 도구**: Swagger (Springdoc OpenAPI), Lombok, Spring Boot Validation

## 3. 데이터베이스 (Database & Cache)
- **메인 RDBMS**: MySQL 8.0.33
  - 회원, 게시글, 댓글, 차트 스냅샷(JSON 타입 활용), 포인트 등 핵심 비즈니스 데이터 및 트랜잭션 관리
- **보조 RDBMS (데이터 웨어하우스)**: Oracle 19g
  - 수십만 건 이상의 '한국전력공사 지역별 전력사용량(CSV)' 원본 데이터 분리 적재 및 복합 인덱스 기반 통계 조회 전용
- **인메모리 스토어**: Redis
  - Refresh Token 저장, 실시간 탄소 랭킹보드(Sorted Set) 집계, 외부 API 조회 결과 단기 캐싱

## 4. 외부 API 및 데이터 연동
- **한국전력공사 오픈 데이터 (CSV)**: 파일 일괄 다운로드 후 Oracle DB에 배치 적재 (Batch 처리)
- **한국환경공단 오픈 API (JSON)**: 온실가스 배출량 실시간 조회 및 Redis 캐싱 연동

## 5. 인프라 및 운영 환경 (Infra & DevOps)
- **클라우드 & 서버**: AWS EC2 (Amazon Linux 2023), Apache Tomcat 10
- **인프라 자동화**: Ansible (서버 프로비저닝 및 환경 구성 자동화)
- **CI/CD 파이프라인**: GitHub Actions (자동 빌드, 테스트, 무중단 배포 연동)
- **버전 관리 및 테스트**: Git / GitHub, Postman