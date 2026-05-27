# EcoVision 플랫폼 유스케이스 다이어그램

탄소중립 데이터 시각화 및 커뮤니티 플랫폼인 **EcoVision**의 주요 기능들을 정의한 유스케이스(Use Case) 다이어그램입니다.

```mermaid
flowchart LR
    %% 액터
    User(((👤 일반 사용자)))
    Admin(((🛠️ 관리자)))

    %% 시스템 경계
    subgraph System ["☁️ EcoVision 플랫폼"]
        direction TB

        subgraph G1 ["📊 대시보드"]
            direction TB
            UC1(["대시보드 데이터 조회"])
            UC2(["차트 임베드 링크 공유"])
            UC2 -. "«extend»" .-> UC1
        end

        subgraph G2 ["💬 커뮤니티"]
            direction TB
            UC_Search(["게시글 검색"])
            UC3(["게시글 조회"])
            UC4(["게시글 작성"])
            UC5(["동적 차트 첨부"])
            UC6(["댓글 작성"])
            
            UC6 -. "«extend»" .-> UC3
            UC5 -. "«extend»" .-> UC4
        end

        subgraph G3 ["🏆 마이페이지 & 랭킹"]
            direction TB
            UC7(["탄소 절감 랭킹 조회"])
            UC9(["마이페이지 (프로필/활동)"])
        end

        subgraph G4 ["🔑 인증 (공통)"]
            UC_Auth(["로그인 / 회원가입"])
        end

        subgraph G5 ["⚙️ 관리자 전용"]
            direction TB
            UC8(["공공데이터 CSV 적재"])
            UC10(["사용자 및 게시물 관리"])
        end

        %% 인증 의존성
        UC4 -. "«include»" .-> UC_Auth
        UC6 -. "«include»" .-> UC_Auth
        UC9 -. "«include»" .-> UC_Auth
    end

    %% 일반 사용자 관계
    User === UC1
    User === UC_Search
    User === UC3
    User === UC4
    User === UC7
    User === UC9

    %% 관리자 관계 (오른쪽 배치)
    UC1 === Admin
    UC8 === Admin
    UC10 === Admin

    %% 노드 스타일링
    classDef actor fill:#fef08a,stroke:#eab308,stroke-width:3px,color:#854d0e,font-weight:bold,font-size:16px;
    classDef usecase fill:#e0f2fe,stroke:#3b82f6,stroke-width:2px,color:#1e3a8a,font-weight:600;
    classDef group fill:#ffffff,stroke:#94a3b8,stroke-width:2px,stroke-dasharray: 5 5,font-weight:bold,color:#475569;
    classDef system fill:#f8fafc,stroke:#cbd5e1,stroke-width:2px,font-weight:bold,font-size:18px;
    
    class User,Admin actor;
    class UC1,UC2,UC3,UC_Search,UC4,UC5,UC6,UC7,UC8,UC9,UC10,UC_Auth usecase;
    class G1,G2,G3,G4,G5 group;
    class System system;
```

## 유스케이스 설명 (Use Case Description)

| 유스케이스 명 | 설명 | 관계 |
|--------------|------|------|
| **로그인 / 회원가입** | 시스템의 개인화 기능(작성, 마이페이지 등)을 사용하기 위해 인증을 수행합니다. | 게시글/댓글 작성, 마이페이지 기능에 포함(Include) |
| **대시보드 데이터 조회 및 필터링** | 지역, 기간, 에너지 유형 등에 따라 탄소/에너지 데이터를 시각화된 차트로 확인합니다. | - |
| **차트 임베드 링크 공유** | 대시보드에서 조회 중인 차트의 동적 링크를 복사하여 외부나 커뮤니티에 공유할 수 있습니다. | `대시보드 조회` 기능을 확장(Extend) |
| **커뮤니티 게시글 조회** | 다른 사용자가 올린 게시글 및 데이터 차트를 열람합니다. | - |
| **게시글 검색** | 특정 키워드나 조건으로 커뮤니티 게시글을 검색합니다. | - |
| **게시글 작성** | 환경 보호 팁이나 데이터 분석 결과를 커뮤니티에 게시물로 등록합니다. | - |
| **동적 차트 본문 첨부** | 복사한 임베드 링크를 게시글 본문에 붙여넣어 인터랙티브 차트를 첨부합니다. | `게시글 작성` 기능을 확장(Extend) |
| **댓글 작성** | 게시글에 대한 의견이나 소통을 위해 댓글을 남깁니다. | `게시글 조회` 기능을 확장(Extend) |
| **탄소 절감 랭킹 조회** | 지역별 혹은 사용자 개인별 탄소 절감 및 활동 포인트 랭킹을 확인합니다. | - |
| **공공데이터(CSV) 수동 적재** | 관리자가 새로운 탄소 배출/절감 데이터를 수동으로 시스템에 업로드합니다. | - |
| **마이페이지 프로필/활동 조회** | 내 누적 탄소 절감량, 활동 포인트, 작성한 게시글 내역을 확인합니다. | - |
| **사용자 및 게시물 관리** | 관리자가 악성 유저 차단 및 부적절한 게시글/댓글을 관리합니다. | - |
