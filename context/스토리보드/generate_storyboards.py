import os

output_dir = r"c:\java_devel\semi\storyboards"
os.makedirs(output_dir, exist_ok=True)

html_template = """<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<title>Storyboard - {page_code}</title>
<style>
    body {{ font-family: 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif; margin: 0; padding: 20px; background: #e9ecef; }}
    .storyboard-container {{ max-width: 1400px; margin: 0 auto; background: #fff; border: 2px solid #212529; display: flex; flex-direction: column; }}
    .header {{ display: flex; border-bottom: 2px solid #212529; }}
    .header-left {{ flex: 7; border-right: 2px solid #212529; display: flex; flex-direction: column; }}
    .header-right {{ flex: 3; display: flex; flex-direction: column; }}
    .header-row {{ display: flex; border-bottom: 1px solid #dee2e6; flex: 1; }}
    .header-row:last-child {{ border-bottom: none; }}
    .header-label {{ width: 120px; background: #f8f9fa; padding: 10px; font-weight: bold; border-right: 1px solid #dee2e6; text-align: center; display: flex; align-items: center; justify-content: center; }}
    .header-value {{ flex: 1; padding: 10px; display: flex; align-items: center; }}
    
    .content {{ display: flex; flex: 1; min-height: 700px; }}
    .wireframe-area {{ flex: 7; padding: 40px; border-right: 2px solid #212529; position: relative; background: #f1f3f5; display: flex; justify-content: center; align-items: center; }}
    .description-area {{ flex: 3; display: flex; flex-direction: column; }}
    
    .desc-header {{ background: #f8f9fa; padding: 15px; font-weight: bold; text-align: center; border-bottom: 1px solid #dee2e6; }}
    .desc-concept {{ padding: 20px; border-bottom: 2px solid #212529; background: #e3f2fd; font-size: 14px; line-height: 1.5; }}
    .desc-table {{ width: 100%; border-collapse: collapse; font-size: 14px; margin: 0; }}
    .desc-table th, .desc-table td {{ border-bottom: 1px solid #dee2e6; padding: 15px; text-align: left; vertical-align: top; }}
    .desc-table th {{ width: 40px; text-align: center; border-right: 1px solid #dee2e6; background: #f8f9fa; font-weight: bold; }}
    
    .wf-window {{ background: #fff; border: 2px solid #ced4da; border-radius: 4px; width: 100%; max-width: 800px; height: 100%; box-shadow: 0 4px 6px rgba(0,0,0,0.05); overflow: hidden; display: flex; flex-direction: column; position: relative; }}
    .wf-browser-header {{ background: #e9ecef; height: 30px; border-bottom: 1px solid #ced4da; display: flex; align-items: center; padding: 0 10px; gap: 5px; }}
    .wf-dot {{ width: 10px; height: 10px; border-radius: 50%; background: #adb5bd; }}
    .wf-body {{ padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 20px; overflow-y: auto; position: relative; }}
    
    .marker {{ display: inline-flex; justify-content: center; align-items: center; width: 24px; height: 24px; background: #e03131; color: white; border-radius: 50%; font-weight: bold; font-size: 14px; position: absolute; z-index: 10; transform: translate(-50%, -50%); box-shadow: 0 2px 4px rgba(0,0,0,0.2); }}
    
    .ui-box {{ background: #e9ecef; border: 1px solid #ced4da; display: flex; justify-content: center; align-items: center; color: #495057; font-size: 14px; text-align: center; border-radius: 4px; }}
</style>
</head>
<body>
<div class="storyboard-container">
    <div class="header">
        <div class="header-left">
            <div class="header-row">
                <div class="header-label">Navigation</div>
                <div class="header-value">EcoVision > {nav_path}</div>
            </div>
            <div class="header-row">
                <div class="header-label">Title</div>
                <div class="header-value" style="font-weight:bold; font-size: 18px;">{title}</div>
            </div>
        </div>
        <div class="header-right">
            <div class="header-row">
                <div class="header-label">Page Code</div>
                <div class="header-value">{page_code}</div>
            </div>
            <div class="header-row">
                <div class="header-label">Subject</div>
                <div class="header-value">EcoVision 기획 SB</div>
            </div>
        </div>
    </div>
    
    <div class="content">
        <div class="wireframe-area">
            <div class="wf-window">
                <div class="wf-browser-header">
                    <div class="wf-dot"></div><div class="wf-dot"></div><div class="wf-dot"></div>
                </div>
                {wireframe_html}
            </div>
        </div>
        <div class="description-area">
            <div class="desc-header">Screen Description</div>
            <div class="desc-concept">
                <strong>Concept:</strong><br/>
                {concept}
            </div>
            <table class="desc-table">
                {desc_rows}
            </table>
        </div>
    </div>
</div>
</body>
</html>
"""

pages_data = [
    {
        "file": "storyboard_01_main.html",
        "nav_path": "메인",
        "title": "화면 1: 메인 랜딩 페이지",
        "page_code": "EV-01",
        "concept": "서비스의 핵심 가치를 전달하고, 사용자를 대시보드와 커뮤니티로 자연스럽게 유도하는 첫인상 화면.",
        "wireframe_html": """
            <div class="wf-body">
                <span class="marker" style="top: 50px; left: 10px;">1</span>
                <div style="display: flex; justify-content: space-between; height: 40px; margin-bottom: 20px; border-bottom: 2px solid #ccc; padding-bottom:10px;">
                    <div class="ui-box" style="width: 120px; font-weight: bold;">EcoVision</div>
                    <div style="display: flex; gap: 10px;">
                        <div class="ui-box" style="width: 80px; border:none; background:transparent;">대시보드</div>
                        <div class="ui-box" style="width: 80px; border:none; background:transparent;">커뮤니티</div>
                        <div class="ui-box" style="width: 80px; border:none; background:transparent;">랭킹</div>
                        <div class="ui-box" style="width: 80px; border-radius: 20px; border: 1px solid #333; background: #fff;">로그인</div>
                    </div>
                </div>
                <span class="marker" style="top: 200px; left: 10px;">2</span>
                <div class="ui-box" style="height: 400px; flex-direction: column; gap: 20px; background: #f8f9fa;">
                    <h2 style="font-size: 28px; margin: 0;">데이터로 그리는 탄소중립의 미래</h2>
                    <p style="color: #666; margin: 0;">당신의 작은 관심이 큰 변화를 만듭니다.</p>
                    <div class="ui-box" style="width: 300px; height: 150px; background: #e3fafc; border: 2px dashed #0b7285;">3D 애니메이션 / 데이터 시각화 그래픽</div>
                    <span class="marker" style="top: 320px; left: 250px;">3</span>
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <div class="ui-box" style="width: 200px; height: 50px; background: #4dabf7; color: white; font-weight: bold; border-radius: 25px;">내 지역 전력량 확인하기</div>
                        <div class="ui-box" style="width: 180px; height: 50px; background: #fff; font-weight: bold; border-radius: 25px;">커뮤니티 참여하기</div>
                    </div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "GNB (Global Navigation Bar)<br/>- 로고, 주요 메뉴(대시보드, 커뮤니티, 랭킹) 및 로그인 버튼 배치"),
            ("2", "Hero Section<br/>- 시선을 사로잡는 타이틀과 3D 지구본/차트 애니메이션 배치"),
            ("3", "CTA 버튼<br/>- 서비스의 주요 기능으로 바로 진입할 수 있는 Call to Action 버튼")
        ]
    },
    {
        "file": "storyboard_02_login.html",
        "nav_path": "로그인",
        "title": "화면 2: 로그인 및 회원가입",
        "page_code": "EV-02",
        "concept": "커뮤니티 활동 및 개인화된 데이터 저장을 위한 사용자 인증 처리 화면.",
        "wireframe_html": """
            <div class="wf-body" style="justify-content: center; align-items: center; background: #f8f9fa;">
                <span class="marker" style="top: 150px; left: 180px;">1</span>
                <div class="ui-box" style="width: 400px; height: 450px; background: #fff; flex-direction: column; padding: 40px; gap: 15px; box-shadow: 0 10px 15px rgba(0,0,0,0.1); border:none;">
                    <h3 style="margin: 0 0 20px 0; font-size: 24px;">로그인</h3>
                    <div class="ui-box" style="width: 100%; height: 50px; justify-content: flex-start; padding-left: 15px; border-radius: 4px; color: #adb5bd;">이메일 주소</div>
                    <div class="ui-box" style="width: 100%; height: 50px; justify-content: flex-start; padding-left: 15px; border-radius: 4px; color: #adb5bd;">비밀번호</div>
                    <div style="width: 100%; text-align: left; color: #e03131; font-size: 12px; display: none;">* 이메일 형식이 올바르지 않습니다.</div>
                    
                    <span class="marker" style="top: 280px; left: 180px;">2</span>
                    <div class="ui-box" style="width: 100%; height: 50px; background: #4dabf7; color: white; margin-top: 10px; font-weight: bold; font-size: 16px; border-radius: 4px;">로그인</div>
                    
                    <div style="display: flex; align-items: center; width: 100%; margin: 15px 0;">
                        <hr style="flex:1; border:0; border-top: 1px solid #eee;"><span style="padding: 0 10px; color:#adb5bd; font-size: 12px;">또는</span><hr style="flex:1; border:0; border-top: 1px solid #eee;">
                    </div>
                    
                    <div style="display: flex; gap: 10px; width: 100%;">
                        <div class="ui-box" style="flex: 1; height: 45px; background: #fee500; color: #3c1e1e; border: none; font-weight: bold; border-radius: 4px;">카카오 로그인</div>
                        <div class="ui-box" style="flex: 1; height: 45px; background: #fff; border: 1px solid #ced4da; font-weight: bold; border-radius: 4px;">구글 로그인</div>
                    </div>
                    
                    <span class="marker" style="top: 420px; left: 180px;">3</span>
                    <div style="margin-top: 20px; font-size: 13px; color: #495057;">계정이 없으신가요? <span style="font-weight: bold; text-decoration: underline; cursor: pointer;">회원가입</span></div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "이메일 / 비밀번호 입력 필드<br/>- 유효성 검사 실패 시 하단에 붉은색 경고 텍스트 즉각 표시 (React Hook Form 활용)"),
            ("2", "로그인 및 SNS 연동 버튼<br/>- 메인 로그인 및 소셜 Oauth2 로그인 지원 (Spring Security JWT 발급)"),
            ("3", "회원가입 링크<br/>- 미가입 사용자를 회원가입 페이지로 유도")
        ]
    },
    {
        "file": "storyboard_03_dashboard.html",
        "nav_path": "대시보드",
        "title": "화면 3: 데이터 대시보드",
        "page_code": "EV-03",
        "concept": "공공데이터 API를 활용하여 전력 사용량 및 온실가스 배출량을 시각적으로 분석하는 화면.",
        "wireframe_html": """
            <div class="wf-body">
                <span class="marker" style="top: 30px; left: 10px;">1</span>
                <div class="ui-box" style="width: 100%; height: 70px; justify-content: flex-start; padding: 0 20px; gap: 15px; background: #fff;">
                    <div class="ui-box" style="width: 150px; height: 40px; background:#fff; display: flex; justify-content: space-between; padding: 0 15px;">서울특별시 <span>▼</span></div>
                    <div class="ui-box" style="width: 150px; height: 40px; background:#fff; display: flex; justify-content: space-between; padding: 0 15px;">강남구 <span>▼</span></div>
                    <div class="ui-box" style="width: 220px; height: 40px; background:#fff; display: flex; justify-content: space-between; padding: 0 15px;">2023.01 ~ 2023.12 <span>📅</span></div>
                    <div style="flex:1;"></div>
                    <div class="ui-box" style="width: 180px; height: 40px; background:#e9ecef; border-radius: 20px; border:none; padding: 3px;">
                        <div class="ui-box" style="width: 50%; height: 100%; background:#fff; border-radius: 17px; border:none; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">전력량</div>
                        <div style="width: 50%; text-align:center; color:#888;">온실가스</div>
                    </div>
                </div>
                
                <div style="display: flex; flex: 1; gap: 20px; margin-top: 10px;">
                    <span class="marker" style="top: 200px; left: 10px;">2</span>
                    <div class="ui-box" style="flex: 7; height: 100%; background: #fff; flex-direction: column; align-items: flex-start; padding: 30px; position: relative;">
                        <h3 style="margin-top: 0;">2023년 강남구 월별 전력 사용량 추이</h3>
                        <div style="width: 100%; flex: 1; border-bottom: 2px solid #ced4da; border-left: 2px solid #ced4da; position: relative; margin-top: 20px;">
                            <!-- Mock Recharts -->
                            <svg width="100%" height="100%">
                                <!-- Y Axis -->
                                <text x="10" y="20" fill="#adb5bd" font-size="12">15M</text>
                                <text x="10" y="100" fill="#adb5bd" font-size="12">10M</text>
                                <text x="10" y="180" fill="#adb5bd" font-size="12">5M</text>
                                <!-- Grid -->
                                <line x1="40" y1="20" x2="100%" y2="20" stroke="#f1f3f5" stroke-dasharray="5,5" />
                                <line x1="40" y1="100" x2="100%" y2="100" stroke="#f1f3f5" stroke-dasharray="5,5" />
                                <line x1="40" y1="180" x2="100%" y2="180" stroke="#f1f3f5" stroke-dasharray="5,5" />
                                <!-- Line -->
                                <polyline points="40,250 150,150 250,180 400,80 550,40" style="fill:none;stroke:#4dabf7;stroke-width:4" />
                                <circle cx="400" cy="80" r="6" fill="#fff" stroke="#4dabf7" stroke-width="3" />
                                <!-- Tooltip Mock -->
                                <rect x="350" y="20" width="100" height="40" rx="4" fill="#333" />
                                <text x="400" y="45" fill="#fff" font-size="12" text-anchor="middle">8월: 12.3M kWh</text>
                            </svg>
                        </div>
                    </div>
                    
                    <div style="flex: 3; display: flex; flex-direction: column; gap: 15px;">
                        <span class="marker" style="top: 120px; left: 580px;">3</span>
                        <div class="ui-box" style="width: 100%; height: 120px; background: #fff; flex-direction: column; align-items: flex-start; padding: 20px; box-sizing: border-box;">
                            <div style="font-size:13px; color:#888;">전년 대비 전력 증감률</div>
                            <div style="font-size:32px; color:#e03131; font-weight:bold; margin-top: 10px;">+ 5.2% ▲</div>
                            <div style="font-size:11px; color:#888; margin-top: 5px;">여름철 냉방 수요 급증 원인</div>
                        </div>
                        <div class="ui-box" style="width: 100%; height: 120px; background: #fff; flex-direction: column; align-items: flex-start; padding: 20px; box-sizing: border-box;">
                            <div style="font-size:13px; color:#888;">예상 탄소 배출량</div>
                            <div style="font-size:32px; color:#333; font-weight:bold; margin-top: 10px;">4,210 tCO2</div>
                        </div>
                        <div style="flex:1;"></div>
                        <div class="ui-box" style="width: 100%; height: 50px; background: #fff; cursor:pointer; font-weight: bold; border-color: #4dabf7; color: #4dabf7;">🔗 현재 차트 공유하기</div>
                    </div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "상단 필터바<br/>- 지역, 기간, 데이터 유형 선택 (해당 조건이 API 파라미터 및 임베드 URL State로 매핑됨)"),
            ("2", "메인 데이터 뷰어<br/>- 선택된 데이터에 따라 Recharts 라인/바 차트 렌더링. 마우스 호버 시 상세 툴팁 노출"),
            ("3", "요약 수치 및 공유 버튼<br/>- 주요 인사이트를 요약한 카드 컴포넌트 및 [차트 공유하기] 버튼을 통한 모달 호출")
        ]
    },
    {
        "file": "storyboard_04_share_modal.html",
        "nav_path": "대시보드 > 공유 모달",
        "title": "화면 4: 차트 임베드 공유 모달",
        "page_code": "EV-04",
        "concept": "특정 필터 조건의 차트를 다른 곳에 공유하기 위해 고유 URL을 클립보드에 복사하는 기능.",
        "wireframe_html": """
            <div class="wf-body" style="background: rgba(0,0,0,0.6); justify-content: center; align-items: center; position: absolute; top:0; left:0; width:100%; height:100%; z-index: 100; padding:0; margin:0;">
                <div class="ui-box" style="width: 550px; height: 420px; background: #fff; flex-direction: column; padding: 30px; position: relative; border:none; box-shadow: 0 20px 25px rgba(0,0,0,0.15); border-radius: 8px;">
                    <div style="position: absolute; top: 20px; right: 25px; cursor:pointer; font-size: 20px; color: #888;">✕</div>
                    <h3 style="margin: 0 0 25px 0; align-self: flex-start;">차트 공유하기</h3>
                    
                    <span class="marker" style="top: 120px; left: 130px;">1</span>
                    <div class="ui-box" style="width: 100%; height: 180px; background: #f8f9fa; margin-bottom: 25px; flex-direction: column; border: 1px solid #dee2e6;">
                        <div style="font-size: 12px; color: #888; margin-bottom: 10px;">프리뷰: 2023년 강남구 월별 전력 사용량</div>
                        <svg width="60%" height="60%">
                            <polyline points="0,80 50,40 100,50 150,20 200,10" style="fill:none;stroke:#4dabf7;stroke-width:3" />
                        </svg>
                    </div>
                    
                    <div style="align-self: flex-start; font-size: 13px; font-weight: bold; margin-bottom: 10px;">임베드 URL (게시글 본문에 붙여넣으세요)</div>
                    <div style="display: flex; width: 100%; gap: 10px;">
                        <span class="marker" style="top: 330px; left: 130px;">2</span>
                        <div class="ui-box" style="flex: 1; height: 45px; background: #f1f3f5; justify-content: flex-start; padding: 0 15px; font-size: 13px; color: #495057; overflow: hidden; border: 1px solid #ced4da; text-align: left;">
                            https://ecovision.com/embed/chart?region=seoul&gu=gangnam&type=power&year=2023
                        </div>
                        <span class="marker" style="top: 330px; left: 500px;">3</span>
                        <div class="ui-box" style="width: 90px; height: 45px; background: #4dabf7; color: white; font-weight: bold; cursor: pointer; border:none;">복사</div>
                    </div>
                    
                    <div style="margin-top: 15px; font-size: 12px; color: #4b89dc; display: flex; align-items: center; gap: 5px;">
                        <span style="display:inline-block; width:16px; height:16px; background:#4b89dc; color:#fff; border-radius:50%; text-align:center; line-height:16px;">✓</span> 클립보드에 복사되었습니다!
                    </div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "차트 썸네일 프리뷰<br/>- 공유될 차트의 현재 상태를 시각적으로 미리 확인하여 사용자의 확신을 부여"),
            ("2", "고유 URL 표시창<br/>- 현재 필터 상태(지역, 종류 등)가 Query Parameter 등으로 인코딩된 읽기 전용 URL 제공"),
            ("3", "클립보드 복사 버튼<br/>- 클릭 시 `react-copy-to-clipboard` 라이브러리를 통해 URL 복사 및 하단 성공 피드백(Toast) 제공")
        ]
    },
    {
        "file": "storyboard_05_community_list.html",
        "nav_path": "커뮤니티 > 목록",
        "title": "화면 5: 커뮤니티 게시글 목록",
        "page_code": "EV-05",
        "concept": "사용자들이 탄소 절감 팁이나 데이터 분석 결과를 공유하고 소통하는 커뮤니티 메인 목록 화면.",
        "wireframe_html": """
            <div class="wf-body" style="background: #fff;">
                <h2 style="margin: 0 0 20px 0;">Eco 커뮤니티</h2>
                
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #212529; padding-bottom: 15px; margin-bottom: 20px;">
                    <span class="marker" style="top: 90px; left: 20px;">1</span>
                    <div style="display: flex; gap: 20px; font-weight: bold; font-size: 16px;">
                        <div style="color: #4dabf7; border-bottom: 3px solid #4dabf7; padding-bottom: 12px; margin-bottom: -15px; cursor: pointer;">전체</div>
                        <div style="color: #888; cursor: pointer;">공지사항</div>
                        <div style="color: #888; cursor: pointer;">데이터 분석</div>
                        <div style="color: #888; cursor: pointer;">절감 팁</div>
                    </div>
                    
                    <span class="marker" style="top: 90px; left: 550px;">2</span>
                    <div style="display: flex; gap: 10px;">
                        <div class="ui-box" style="width: 250px; height: 40px; background:#fff; justify-content:space-between; padding:0 15px; border-radius: 20px;">
                            <span style="color:#adb5bd;">관심있는 주제를 검색해보세요</span>
                            <span>🔍</span>
                        </div>
                        <div class="ui-box" style="width: 100px; height: 40px; background:#4dabf7; color:white; border-radius: 20px; border:none; font-weight:bold;">✍️ 글쓰기</div>
                    </div>
                </div>
                
                <span class="marker" style="top: 200px; left: 20px;">3</span>
                <div style="display: flex; flex-direction: column; width: 100%;">
                    <!-- Header -->
                    <div style="display: flex; padding: 15px 10px; border-bottom: 1px solid #dee2e6; color: #888; font-size: 14px; text-align: center;">
                        <div style="width: 60px;">번호</div>
                        <div style="flex: 1; text-align: left; padding-left: 20px;">제목</div>
                        <div style="width: 100px;">작성자</div>
                        <div style="width: 100px;">작성일</div>
                        <div style="width: 80px;">조회수</div>
                    </div>
                    
                    <!-- Items -->
                    <div style="display: flex; padding: 20px 10px; border-bottom: 1px solid #f1f3f5; font-size: 15px; text-align: center; align-items: center;">
                        <div style="width: 60px; color:#888;">102</div>
                        <div style="flex: 1; text-align: left; padding-left: 20px; cursor:pointer;">
                            <span style="color:#e03131; font-weight:bold; font-size:13px; margin-right:10px;">[데이터 분석]</span>
                            <span style="font-weight:bold;">서울시 강남구 전력 사용량 분석 결과 공유합니다</span>
                            <span style="background: #e3fafc; color: #0b7285; font-size: 11px; padding: 3px 6px; border-radius: 4px; margin-left: 10px;">📊 차트 첨부</span>
                        </div>
                        <div style="width: 100px;">EcoUser</div>
                        <div style="width: 100px; color:#888;">10.25</div>
                        <div style="width: 80px; color:#888;">241</div>
                    </div>
                    <div style="display: flex; padding: 20px 10px; border-bottom: 1px solid #f1f3f5; font-size: 15px; text-align: center; align-items: center;">
                        <div style="width: 60px; color:#888;">101</div>
                        <div style="flex: 1; text-align: left; padding-left: 20px;">
                            <span style="color:#2f9e44; font-weight:bold; font-size:13px; margin-right:10px;">[절감 팁]</span>
                            <span>사무실에서 실천할 수 있는 대기전력 차단 팁 5가지</span>
                        </div>
                        <div style="width: 100px;">GreenMe</div>
                        <div style="width: 100px; color:#888;">10.24</div>
                        <div style="width: 80px; color:#888;">120</div>
                    </div>
                </div>
                
                <span class="marker" style="top: 480px; left: 350px;">4</span>
                <div style="display: flex; justify-content: center; gap: 8px; margin-top: 40px;">
                    <div class="ui-box" style="width: 36px; height: 36px; background:#fff; border: 1px solid #ced4da; cursor:pointer;">&lt;</div>
                    <div class="ui-box" style="width: 36px; height: 36px; background:#4dabf7; color:white; border: none; font-weight:bold;">1</div>
                    <div class="ui-box" style="width: 36px; height: 36px; background:#fff; border: 1px solid #ced4da; cursor:pointer;">2</div>
                    <div class="ui-box" style="width: 36px; height: 36px; background:#fff; border: 1px solid #ced4da; cursor:pointer;">3</div>
                    <div class="ui-box" style="width: 36px; height: 36px; background:#fff; border: 1px solid #ced4da; cursor:pointer;">&gt;</div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "카테고리 탭<br/>- 공지, 데이터 분석, 절감 팁 등 성격에 따른 게시글 필터링 제공"),
            ("2", "검색 및 글쓰기 버튼<br/>- 키워드 기반 게시글 검색 및 신규 게시글 작성을 위한 진입점"),
            ("3", "게시글 리스트<br/>- 본문에 동적 차트가 임베드된 글의 경우 리스트 제목 옆에 [📊 차트 첨부] 뱃지를 달아 가시성 확보"),
            ("4", "페이지네이션<br/>- Spring Data JPA Pageable 객체 기반의 서버사이드 Offset 페이징 처리")
        ]
    },
    {
        "file": "storyboard_06_post_editor.html",
        "nav_path": "커뮤니티 > 글쓰기",
        "title": "화면 6: 게시글 작성 에디터",
        "page_code": "EV-06",
        "concept": "React Quill 위지윅 에디터를 통해 서식이 있는 텍스트와 동적 차트 URL을 입력받는 작성 화면.",
        "wireframe_html": """
            <div class="wf-body" style="background: #fff;">
                <h2 style="margin: 0 0 20px 0;">게시글 작성</h2>
                
                <div style="display: flex; gap: 15px; margin-bottom: 20px;">
                    <div class="ui-box" style="width: 200px; height: 50px; background:#fff; justify-content:space-between; padding: 0 15px; font-weight:bold; position: relative;">
                        <span class="marker" style="top: 12px; left: 12px;">1</span>
                        [데이터 분석] <span>▼</span>
                    </div>
                    <div class="ui-box" style="flex: 1; height: 50px; background:#fff; justify-content:flex-start; padding: 0 15px; color: #adb5bd;">제목을 입력하세요 (예: 23년 하반기 전력 분석)</div>
                </div>
                
                <div style="display: flex; flex-direction: column; border: 1px solid #ced4da; border-radius: 4px; flex: 1;">
                    <!-- Toolbar -->
                    <div style="background: #f8f9fa; border-radius: 4px 4px 0 0; border-bottom: 1px solid #ced4da; padding: 15px; display: flex; gap: 20px; align-items: center; position: relative;">
                        <span class="marker" style="top: 12px; left: 12px;">2</span>
                        <div style="display: flex; gap: 10px; font-weight:bold;">
                            <span style="cursor:pointer;">B</span> <span style="font-style:italic; cursor:pointer;">I</span> <span style="text-decoration:underline; cursor:pointer;">U</span>
                        </div>
                        <div style="width: 1px; height: 20px; background: #ced4da;"></div>
                        <div style="display: flex; gap: 15px; font-size: 14px; color: #495057;">
                            <span style="cursor:pointer;">단락 ▼</span> <span style="cursor:pointer;">글꼴 ▼</span>
                        </div>
                        <div style="width: 1px; height: 20px; background: #ced4da;"></div>
                        <div style="display: flex; gap: 15px;">
                            <span style="cursor:pointer;">🔗 링크</span> <span style="cursor:pointer;">📷 사진</span> <span style="cursor:pointer; color:#4dabf7; font-weight:bold;">📊 Eco 차트 첨부</span>
                        </div>
                    </div>
                    
                    <!-- Editor Area -->
                    <div style="background: #fff; flex: 1; padding: 30px; min-height: 250px; font-size: 16px; line-height: 1.6; position: relative; border-radius: 0 0 4px 4px;">
                        <span class="marker" style="top: 12px; left: 12px;">3</span>
                        <p>안녕하세요, 이번 달 전력 사용량 데이터를 공유합니다.</p>
                        <p>아래 차트는 대시보드에서 복사해 온 URL 입니다. 프리뷰에서 차트로 변환되는지 확인해보세요!</p>
                        <p><br/></p>
                        <p style="color: #4dabf7; text-decoration: underline;">https://ecovision.com/embed/chart?region=seoul&type=power</p>
                    </div>
                </div>
                
                <div style="display: flex; justify-content: flex-end; gap: 15px; margin-top: 30px;">
                    <div class="ui-box" style="width: 120px; height: 50px; background:#f8f9fa; font-weight:bold; position: relative;">
                        <span class="marker" style="top: 12px; left: 12px;">4</span>
                        임시저장
                    </div>
                    <div class="ui-box" style="width: 120px; height: 50px; background:#495057; color:white; font-weight:bold;">프리뷰 보기</div>
                    <div class="ui-box" style="width: 120px; height: 50px; background:#4dabf7; color:white; font-weight:bold; border:none;">등록하기</div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "제목 및 카테고리<br/>- 게시글의 성격과 제목을 결정하는 필수 메타데이터 입력 필드"),
            ("2", "리치 텍스트 툴바<br/>- React Quill 기반의 서식 도구. 'Eco 차트 첨부' 툴팁을 통해 URL 붙여넣기 가이드 제공"),
            ("3", "본문 에디터 영역<br/>- 사용자가 텍스트를 작성하고, 클립보드에 복사해둔 'EcoVision 차트 URL'을 붙여넣는 메인 영역"),
            ("4", "액션 버튼<br/>- 작성 중인 글을 임시저장하거나, [프리뷰 보기]를 눌러 차트가 정상적으로 렌더링되는지 확인")
        ]
    },
    {
        "file": "storyboard_07_preview.html",
        "nav_path": "커뮤니티 > 글쓰기 > 프리뷰",
        "title": "화면 7: 동적 차트 본문 임베딩 프리뷰",
        "page_code": "EV-07",
        "concept": "정규식을 통해 본문 내 URL 패턴을 감지하여 인터랙티브 차트 컴포넌트로 치환하여 보여주는 화면.",
        "wireframe_html": """
            <div class="wf-body" style="background: #fff; padding: 40px;">
                <div style="background:#fff3cd; border: 1px solid #ffe69c; color: #664d03; padding: 15px; text-align:center; font-weight:bold; margin-bottom: 30px; border-radius: 4px;">
                    👀 작성 전 프리뷰 모드입니다. 타인에게 보여질 실제 상세 화면과 동일합니다.
                </div>
                
                <h1 style="margin: 0 0 15px 0; font-size: 28px;">[데이터 분석] 서울시 강남구 전력 사용량 분석 결과 공유합니다</h1>
                <div style="color: #888; font-size: 14px; margin-bottom: 30px; border-bottom: 1px solid #dee2e6; padding-bottom: 20px;">
                    작성자: EcoUser | 작성일: 2023.10.25 (미등록)
                </div>
                
                <div style="font-size: 16px; line-height: 1.8; color: #333;">
                    <span class="marker" style="top: 250px; left: 20px;">2</span>
                    안녕하세요, 이번 달 전력 사용량 데이터를 공유합니다.<br/>
                    아래 차트는 대시보드에서 복사해 온 데이터입니다. 직접 마우스를 올려서 상세 수치를 확인해보세요!<br/><br/>
                    
                    <span class="marker" style="top: 380px; left: 20px;">1</span>
                    <div class="ui-box" style="width: 100%; padding: 20px; background: #fff; flex-direction: column; border: 2px solid #4dabf7; border-radius: 8px; margin: 30px 0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                        <div style="width: 100%; display: flex; justify-content: space-between; margin-bottom: 15px;">
                            <span style="font-weight:bold; color:#4dabf7;">EcoVision Live Chart</span>
                            <span style="font-size: 12px; color: #888;">2023.01 ~ 2023.12 | 서울특별시 강남구</span>
                        </div>
                        <div style="width: 100%; height: 250px; border-bottom: 1px solid #dee2e6; border-left: 1px solid #dee2e6; position: relative;">
                             <!-- Chart Mock -->
                             <svg width="100%" height="100%">
                                <polyline points="20,200 120,150 220,180 320,80 420,40" style="fill:none;stroke:#4dabf7;stroke-width:3" />
                                <circle cx="320" cy="80" r="6" fill="#4dabf7" />
                                <rect x="280" y="20" width="80" height="30" rx="4" fill="#333" />
                                <text x="320" y="40" fill="#fff" font-size="12" text-anchor="middle">Hovered</text>
                             </svg>
                        </div>
                    </div>
                    
                    차트를 보시면 알겠지만 작년 대비 눈에 띄게 증가했습니다. 절전이 시급합니다!
                </div>
                
                <div style="display: flex; justify-content: center; gap: 20px; margin-top: 60px;">
                    <span class="marker" style="top: 700px; left: 300px;">3</span>
                    <div class="ui-box" style="width: 180px; height: 55px; background:#fff; font-weight:bold; font-size:16px;">수정으로 돌아가기</div>
                    <div class="ui-box" style="width: 180px; height: 55px; background:#4dabf7; color:white; font-weight:bold; border:none; font-size:16px;">최종 등록하기</div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "렌더링된 동적 차트<br/>- React 내에서 정규식을 이용해 `<a>` 태그 내의 특정 패턴 URL을 감지, 커스텀 `<EmbedChart />` 컴포넌트로 치환 렌더링"),
            ("2", "본문 텍스트 렌더링<br/>- `DOMPurify` 라이브러리로 XSS 공격을 방지(Sanitizing)하며 안전하게 HTML을 렌더링"),
            ("3", "최종 액션 버튼<br/>- 렌더링 상태 검토 후 글을 수정 화면으로 되돌리거나 백엔드로 POST 요청하여 최종 발행")
        ]
    },
    {
        "file": "storyboard_08_post_detail.html",
        "nav_path": "커뮤니티 > 상세 보기",
        "title": "화면 8: 게시글 상세 보기 및 댓글",
        "page_code": "EV-08",
        "concept": "발행된 게시글을 열람하고 React Query를 활용하여 실시간으로 댓글을 소통하는 화면.",
        "wireframe_html": """
            <div class="wf-body" style="background: #fff; padding: 40px;">
                <div style="position: relative; padding: 10px; margin-left: -10px;">
                    <span class="marker" style="top: 12px; left: 12px;">1</span>
                    <h1 style="margin: 0 0 15px 0; font-size: 28px; padding-left: 20px;">[데이터 분석] 서울시 강남구 전력 사용량 분석 결과 공유합니다</h1>
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #dee2e6; padding-bottom: 20px; margin-bottom: 30px; padding-left: 20px;">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <div class="ui-box" style="width: 40px; height: 40px; border-radius: 50%; background: #e9ecef;">👤</div>
                            <div>
                                <div style="font-weight: bold; font-size: 14px;">EcoUser</div>
                                <div style="color: #888; font-size: 12px;">2023.10.25 14:30</div>
                            </div>
                        </div>
                        <div style="color: #888; font-size: 14px;">조회 241 · 댓글 12</div>
                    </div>
                </div>
                
                <div style="font-size: 16px; line-height: 1.8; color: #333; min-height: 200px;">
                    안녕하세요, 이번 달 전력 사용량 데이터를 공유합니다.<br/>
                    <div class="ui-box" style="width: 100%; height: 250px; background: #f8f9fa; border: 1px solid #ced4da; border-radius: 8px; margin: 30px 0; position: relative;">
                        <span class="marker" style="top: 12px; left: 12px;">2</span>
                        [인터랙티브 Recharts 렌더링 영역 - 줌/툴팁 활성화]
                    </div>
                    차트를 보시면 알겠지만 작년 대비 눈에 띄게 증가했습니다. 절전이 시급합니다!
                </div>
                
                <div style="display:flex; justify-content:center; gap: 15px; margin: 40px 0 30px 0;">
                    <div class="ui-box" style="width: 100px; height: 45px; border-radius: 25px; border: 1px solid #ced4da; background:#fff; font-weight:bold; cursor:pointer;">❤️ 15</div>
                    <div class="ui-box" style="width: 100px; height: 45px; border-radius: 25px; border: 1px solid #ced4da; background:#fff; font-weight:bold; cursor:pointer;">🔗 공유</div>
                </div>
                
                <div style="border-top: 2px solid #212529; padding-top: 30px;">
                    <h3 style="margin-top: 0;">댓글 12</h3>
                    
                    <div style="display: flex; gap: 15px; margin-bottom: 40px; align-items: flex-start;">
                        <div class="ui-box" style="width: 40px; height: 40px; border-radius: 50%; background: #e9ecef; position: relative;">
                            <span class="marker" style="top: 12px; left: 12px;">3</span>
                            나
                        </div>
                        <div style="flex: 1; border: 1px solid #ced4da; border-radius: 8px; overflow: hidden;">
                            <textarea style="width: 100%; height: 80px; border: none; padding: 15px; box-sizing: border-box; resize: none; font-family: inherit;" placeholder="타인을 존중하는 댓글을 남겨주세요."></textarea>
                            <div style="background: #f8f9fa; padding: 10px 15px; display: flex; justify-content: flex-end; border-top: 1px solid #ced4da;">
                                <div class="ui-box" style="width: 80px; height: 35px; background:#4dabf7; color:white; border:none; font-weight:bold; border-radius: 4px;">등록</div>
                            </div>
                        </div>
                    </div>
                    
                    <div style="display: flex; flex-direction: column; gap: 20px;">
                        <!-- Comment Item -->
                        <div style="display:flex; gap: 15px; align-items:flex-start;">
                            <div class="ui-box" style="width: 40px; height: 40px; border-radius: 50%; position: relative;">
                                <span class="marker" style="top: 12px; left: 12px;">4</span>
                                G
                            </div>
                            <div style="flex:1;">
                                <div style="display: flex; align-items: baseline; gap: 10px; margin-bottom: 5px;">
                                    <span style="font-weight:bold; font-size:14px;">GreenMe</span>
                                    <span style="color:#888; font-size:12px;">1분 전</span>
                                </div>
                                <div style="font-size: 15px; color: #333; line-height: 1.5;">좋은 분석 감사합니다! 참고해서 이번 달 절전 목표를 세워야겠어요.</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "게시글 헤더 & 본문<br/>- 작성자 정보, 작성일시 등 기본 정보 표시. 본문은 정제된 HTML 형태로 렌더링"),
            ("2", "인터랙티브 임베디드 차트<br/>- 단순 이미지가 아닌, 툴팁 확인 및 특정 기간 줌(Zoom)이 가능한 Recharts 컴포넌트 실제 동작"),
            ("3", "댓글 입력창<br/>- 댓글 등록 시 React Query의 낙관적 업데이트(Optimistic Update)를 적용해 서버 대기시간 없이 내 댓글이 즉시 UI에 렌더링됨"),
            ("4", "댓글 리스트<br/>- Spring Data JPA의 연관관계(Post 1:N Comment)를 통해 불러온 댓글 목록을 최신순 렌더링")
        ]
    },
    {
        "file": "storyboard_09_mypage.html",
        "nav_path": "마이페이지",
        "title": "화면 9: 마이페이지",
        "page_code": "EV-09",
        "concept": "사용자의 활동 내역과 환경 기여도(포인트, 절감량)를 시각화하여 보여주는 프로필 화면.",
        "wireframe_html": """
            <div class="wf-body" style="flex-direction: row; gap: 30px; align-items: flex-start;">
                <span class="marker" style="top: 50px; left: 10px;">1</span>
                <!-- Left Profile Card -->
                <div class="ui-box" style="width: 280px; flex-direction: column; padding: 40px 20px; background:#fff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border: 1px solid #dee2e6;">
                    <div class="ui-box" style="width: 120px; height: 120px; border-radius: 50%; margin-bottom: 20px; font-size: 40px; background:#e9ecef; border:none;">👤</div>
                    <h2 style="margin: 0 0 5px 0;">EcoUser 님</h2>
                    <div style="color: #adb5bd; font-size: 14px; margin-bottom: 30px;">user@example.com</div>
                    
                    <div style="width: 100%; border-top: 1px solid #f1f3f5; padding-top: 20px; text-align: left; margin-bottom: 30px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <span style="color:#888; font-size:14px;">가입일</span>
                            <span style="font-weight:bold; font-size:14px;">2023.01.15</span>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span style="color:#888; font-size:14px;">소속 지역</span>
                            <span style="font-weight:bold; font-size:14px;">서울특별시 강남구</span>
                        </div>
                    </div>
                    <div class="ui-box" style="width: 100%; height: 45px; background:#f8f9fa; font-weight:bold; border-radius: 4px; cursor:pointer;">프로필 관리</div>
                </div>
                
                <!-- Right Content Area -->
                <div style="flex: 1; display: flex; flex-direction: column; gap: 30px;">
                    <span class="marker" style="top: 50px; left: 350px;">2</span>
                    <!-- Stats Dashboard -->
                    <div style="display: flex; gap: 20px;">
                        <div class="ui-box" style="flex: 1; height: 130px; background:#e3fafc; border:1px solid #3bc9db; border-radius: 8px; flex-direction: column; padding: 20px; align-items: flex-start; justify-content: center;">
                            <div style="font-size:14px; color:#0b7285; font-weight:bold; margin-bottom: 10px;">내 누적 탄소 절감량 🌱</div>
                            <div style="font-size:36px; font-weight:bold; color:#0b7285; display:flex; align-items:baseline; gap:5px;">
                                <span style="font-family:monospace;">124</span> <span style="font-size: 18px;">kg</span>
                            </div>
                        </div>
                        <div class="ui-box" style="flex: 1; height: 130px; background:#fff; border:1px solid #dee2e6; border-radius: 8px; flex-direction: column; padding: 20px; align-items: flex-start; justify-content: center;">
                            <div style="font-size:14px; color:#495057; font-weight:bold; margin-bottom: 10px;">활동 포인트 🏆</div>
                            <div style="font-size:36px; font-weight:bold; color:#333; display:flex; align-items:baseline; gap:5px;">
                                <span style="font-family:monospace;">1,200</span> <span style="font-size: 18px;">P</span>
                            </div>
                        </div>
                        <div class="ui-box" style="flex: 1; height: 130px; background:#fff; border:1px solid #dee2e6; border-radius: 8px; flex-direction: column; padding: 20px; align-items: flex-start; justify-content: center;">
                            <div style="font-size:14px; color:#495057; font-weight:bold; margin-bottom: 10px;">커뮤니티 지수 📈</div>
                            <div style="font-size:36px; font-weight:bold; color:#333;">Lv. 4</div>
                        </div>
                    </div>
                    
                    <span class="marker" style="top: 250px; left: 350px;">3</span>
                    <!-- History Tabs & List -->
                    <div class="ui-box" style="width: 100%; flex: 1; background:#fff; flex-direction: column; justify-content:flex-start; border-radius: 8px; border: 1px solid #dee2e6; overflow:hidden; min-height: 350px;">
                        <div style="display: flex; width: 100%; background: #f8f9fa; border-bottom: 1px solid #dee2e6;">
                            <div style="padding: 20px; font-weight:bold; font-size: 15px; border-bottom: 3px solid #4dabf7; background: #fff; cursor:pointer;">작성한 게시글 (5)</div>
                            <div style="padding: 20px; color:#888; font-size: 15px; cursor:pointer;">작성한 댓글 (12)</div>
                            <div style="padding: 20px; color:#888; font-size: 15px; cursor:pointer;">스크랩한 차트 (3)</div>
                        </div>
                        <div style="width: 100%; padding: 0; display: flex; flex-direction:column;">
                            <div style="padding: 20px 30px; border-bottom: 1px solid #f1f3f5; text-align:left; display: flex; justify-content:space-between; align-items:center;">
                                <span style="font-size: 15px; color:#333;">[데이터 분석] 서울시 강남구 전력 사용량 분석 결과 공유합니다</span>
                                <span style="font-size: 13px; color:#adb5bd;">2023.10.25</span>
                            </div>
                            <div style="padding: 20px 30px; border-bottom: 1px solid #f1f3f5; text-align:left; display: flex; justify-content:space-between; align-items:center;">
                                <span style="font-size: 15px; color:#333;">[절감 팁] 우리 동네 에너지 절약 챌린지 후기</span>
                                <span style="font-size: 13px; color:#adb5bd;">2023.10.20</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "프로필 정보<br/>- JWT/Zustand 연동을 통해 로드된 유저 기본 정보 및 아바타 노출"),
            ("2", "활동 요약 대시보드<br/>- 페이지 진입 시 숫자 0에서 목표 수치까지 빠르게 올라가는 카운트업 애니메이션(`react-countup`) 적용하여 성취감 부여"),
            ("3", "히스토리 탭 및 리스트<br/>- Spring Data JPA를 통해 유저 식별자 기준으로 집계된 게시글/댓글/스크랩 내역을 탭 형태로 분류하여 조회")
        ]
    },
    {
        "file": "storyboard_10_leaderboard.html",
        "nav_path": "랭킹",
        "title": "화면 10: 탄소 절감 랭킹보드",
        "page_code": "EV-10",
        "concept": "게이미피케이션(Gamification) 요소를 도입하여 사용자와 지역 간의 선의의 경쟁을 유도하는 화면.",
        "wireframe_html": """
            <div class="wf-body" style="background:#f8f9fa; position: relative; padding-bottom: 80px;">
                <h2 style="text-align: center; margin: 10px 0 30px 0; font-size: 28px;">🏆 명예의 전당</h2>
                
                <div style="display: flex; justify-content: center; margin-bottom: 50px;">
                    <span class="marker" style="top: 80px; left: 350px;">1</span>
                    <div style="display: flex; background:#e9ecef; border-radius: 25px; padding: 5px;">
                        <div class="ui-box" style="width: 120px; height: 40px; background:#fff; border-radius: 20px; font-weight:bold; border:none; box-shadow:0 2px 4px rgba(0,0,0,0.1); font-size: 15px;">👤 개인 랭킹</div>
                        <div class="ui-box" style="width: 120px; height: 40px; background:transparent; border:none; color: #888; font-size: 15px; cursor: pointer;">🗺️ 지역 랭킹</div>
                    </div>
                </div>
                
                <span class="marker" style="top: 200px; left: 100px;">2</span>
                <!-- Podium -->
                <div style="display: flex; justify-content: center; align-items: flex-end; gap: 30px; height: 180px; margin-bottom: 50px;">
                    <!-- 2nd -->
                    <div style="display: flex; flex-direction: column; align-items: center;">
                        <div style="font-weight:bold; margin-bottom:5px; color:#495057;">User2</div>
                        <div class="ui-box" style="width: 60px; height: 60px; border-radius: 50%; margin-bottom:15px; background: #fff;">👤</div>
                        <div class="ui-box" style="width: 110px; height: 80px; background:#ced4da; color:white; font-size:32px; font-weight:bold; border:none; border-radius: 8px 8px 0 0;">2</div>
                    </div>
                    <!-- 1st -->
                    <div style="display: flex; flex-direction: column; align-items: center;">
                        <div style="font-size:36px; margin-bottom:0; line-height:1;">👑</div>
                        <div style="font-weight:bold; margin-bottom:5px; color:#333;">User1</div>
                        <div class="ui-box" style="width: 70px; height: 70px; border-radius: 50%; border:3px solid #ffd43b; margin-bottom:15px; background: #fff;">👤</div>
                        <div class="ui-box" style="width: 120px; height: 120px; background:#ffd43b; color:white; font-size:40px; font-weight:bold; border:none; border-radius: 8px 8px 0 0; box-shadow: 0 -5px 15px rgba(255,212,59,0.3);">1</div>
                    </div>
                    <!-- 3rd -->
                    <div style="display: flex; flex-direction: column; align-items: center;">
                        <div style="font-weight:bold; margin-bottom:5px; color:#495057;">User3</div>
                        <div class="ui-box" style="width: 60px; height: 60px; border-radius: 50%; margin-bottom:15px; background: #fff;">👤</div>
                        <div class="ui-box" style="width: 110px; height: 60px; background:#f08c00; color:white; font-size:28px; font-weight:bold; border:none; border-radius: 8px 8px 0 0;">3</div>
                    </div>
                </div>
                
                <span class="marker" style="top: 480px; left: 100px;">3</span>
                <!-- List -->
                <div style="display: flex; flex-direction: column; gap: 10px; padding: 0 40px;">
                    <div class="ui-box" style="height: 60px; background:#fff; justify-content: flex-start; padding: 0 30px; border-radius:8px; border:none; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                        <span style="width: 50px; font-weight:bold; font-size: 18px; color:#888;">4</span>
                        <div class="ui-box" style="width: 40px; height: 40px; border-radius:50%; margin:0 20px; background: #e9ecef; border:none;">U</div>
                        <span style="flex:1; text-align:left; font-size: 16px; font-weight:bold;">GreenEarth</span>
                        <span style="font-weight:bold; font-size: 16px; color: #4dabf7;">8,400 P</span>
                    </div>
                    <div class="ui-box" style="height: 60px; background:#fff; justify-content: flex-start; padding: 0 30px; border-radius:8px; border:none; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                        <span style="width: 50px; font-weight:bold; font-size: 18px; color:#888;">5</span>
                        <div class="ui-box" style="width: 40px; height: 40px; border-radius:50%; margin:0 20px; background: #e9ecef; border:none;">T</div>
                        <span style="flex:1; text-align:left; font-size: 16px; font-weight:bold;">TreeLover</span>
                        <span style="font-weight:bold; font-size: 16px; color: #4dabf7;">8,120 P</span>
                    </div>
                </div>
                
                <span class="marker" style="top: 650px; left: 100px;">4</span>
                <!-- Floating My Rank -->
                <div class="ui-box" style="position: absolute; bottom: 0; left: 0; width: 100%; height: 80px; background:rgba(33, 37, 41, 0.95); color:white; justify-content: flex-start; padding: 0 70px; box-sizing: border-box; border-radius: 0 0 4px 4px; border:none; backdrop-filter: blur(5px);">
                    <span style="width: 50px; font-weight:bold; font-size: 24px; color:#4dabf7;">42</span>
                    <div class="ui-box" style="width: 40px; height: 40px; border-radius:50%; margin:0 20px; background:#fff; color:#333; border:none;">나</div>
                    <span style="flex:1; text-align:left; font-size: 16px; font-weight:bold;">EcoUser (나)</span>
                    <span style="font-weight:bold; font-size: 18px; color: #ffd43b;">1,200 P</span>
                </div>
            </div>
        """,
        "desc_rows": [
            ("1", "조회 기준 토글<br/>- '개인별 누적 포인트'와 '지역별 누적 포인트'를 동적으로 스위칭하여 조회"),
            ("2", "상위 랭커 포디움(Podium)<br/>- 1~3위를 시각적으로 돋보이게 단상 형태로 상단에 배치하여 명예 보상감 제공"),
            ("3", "전체 랭킹 리스트<br/>- 4위 이하의 전체 유저 목록. React Query를 활용해 폴링(Polling) 및 페이징/무한스크롤 처리"),
            ("4", "내 순위 플로팅 바<br/>- 화면을 스크롤해도 하단에 고정(Sticky)되어 현재 나의 랭킹 위치와 점수를 지속적으로 확인 가능")
        ]
    }
]

for p in pages_data:
    html_content = html_template.format(
        page_code=p['page_code'],
        nav_path=p['nav_path'],
        title=p['title'],
        concept=p['concept'],
        wireframe_html=p['wireframe_html'],
        desc_rows="".join(f"<tr><th>{r[0]}</th><td>{r[1]}</td></tr>" for r in p['desc_rows'])
    )
    with open(os.path.join(output_dir, p['file']), 'w', encoding='utf-8') as f:
        f.write(html_content)

print(f"Successfully generated {len(pages_data)} storyboard HTML files in {output_dir}")
