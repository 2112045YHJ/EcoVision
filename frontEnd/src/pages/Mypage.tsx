import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { 
  fetchMypageSummary, 
  fetchPointHistory, 
  fetchUserPosts, 
  fetchUserComments, 
  updateProfile 
} from '../api/mypage';
import { 
  User, 
  Mail, 
  Award, 
  FileText, 
  MessageSquare, 
  Calendar, 
  Edit3, 
  X, 
  ChevronRight, 
  Leaf, 
  Coins,
  Loader2,
  CheckCircle2
} from 'lucide-react';

const Mypage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'activity' | 'points'>('activity');
  const [pointPage, setPointPage] = useState(0);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editNickname, setEditNickname] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 이미지 수동 자르기 관련 refs & states
  const viewportRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imgAspect, setImgAspect] = useState<number | null>(null);

  // 1. 프로필 요약 정보 로드
  const { data: summary, isLoading: isSummaryLoading } = useQuery({
    queryKey: ['mypageSummary'],
    queryFn: fetchMypageSummary,
  });

  // 2. 포인트 이력 로드 (페이징)
  const { data: pointHistoryData, isLoading: isPointsLoading } = useQuery({
    queryKey: ['pointHistory', pointPage],
    queryFn: () => fetchPointHistory(pointPage, 8),
    enabled: activeTab === 'points',
  });

  // 3. 내가 쓴 게시글 로드
  const { data: myPosts, isLoading: isPostsLoading } = useQuery({
    queryKey: ['myPosts'],
    queryFn: fetchUserPosts,
    enabled: activeTab === 'activity',
  });

  // 4. 내가 쓴 댓글 로드
  const { data: myComments, isLoading: isCommentsLoading } = useQuery({
    queryKey: ['myComments'],
    queryFn: fetchUserComments,
    enabled: activeTab === 'activity',
  });

  // 프로필 수정 Mutation
  const updateProfileMutation = useMutation({
    mutationFn: () => updateProfile(editNickname, editAvatarUrl || undefined),
    onSuccess: () => {
      // Zustand 스토어 및 리액트 쿼리 동기화
      updateUser({ nickname: editNickname });
      queryClient.invalidateQueries({ queryKey: ['mypageSummary'] });
      
      setToastMessage('프로필이 성공적으로 수정되었습니다.');
      setIsEditModalOpen(false);
      setTimeout(() => setToastMessage(null), 3000);
    },
    onError: (error: any) => {
      console.error(error);
      alert(error.response?.data?.message || '프로필 수정에 실패했습니다. 닉네임 중복 여부를 확인해 주세요.');
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // gif 확장자 및 MIME 타입 체크
    const fileName = file.name.toLowerCase();
    if (fileName.endsWith('.gif') || file.type === 'image/gif') {
      alert('GIF 이미지는 프로필 사진으로 등록할 수 없습니다.');
      e.target.value = ''; // Reset input
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCropImageSrc(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // 동일한 파일의 재선택도 감지할 수 있도록 초기화
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - cropOffset.x, y: e.clientY - cropOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setCropOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX - cropOffset.x, y: touch.clientY - cropOffset.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    setCropOffset({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y
    });
  };

  const handleCropImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setZoom(1);
    const aspect = img.naturalWidth / img.naturalHeight;
    setImgAspect(aspect);
    
    // 180x180 뷰포트에 맞춘 초기 중앙 배치 계산
    if (aspect > 1) {
      const displayedWidth = aspect * 180;
      setCropOffset({ x: (180 - displayedWidth) / 2, y: 0 });
    } else {
      const displayedHeight = 180 / aspect;
      setCropOffset({ x: 0, y: (180 - displayedHeight) / 2 });
    }
  };

  const handleApplyCrop = () => {
    if (!imageRef.current || !viewportRef.current) return;
    const imgEl = imageRef.current;
    const viewEl = viewportRef.current;

    const rect = imgEl.getBoundingClientRect();
    const viewRect = viewEl.getBoundingClientRect();

    // 뷰포트 대비 이미지의 스크린 상대적 오프셋 및 렌더링된 크기 구하기
    const x = rect.left - viewRect.left;
    const y = rect.top - viewRect.top;
    const w = rect.width;
    const h = rect.height;

    const canvas = document.createElement('canvas');
    canvas.width = 150;
    canvas.height = 150;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // 180px 뷰포트에서 150px 캔버스로의 리사이즈 비율 계산
      const ratio = 150 / 180;

      // 흰색 캔버스 초기 배경
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 150, 150);

      // 사용자가 맞춘 위치와 줌 비율대로 이미지 그리기
      ctx.drawImage(imgEl, x * ratio, y * ratio, w * ratio, h * ratio);

      // 0.7 압축율로 JPEG 인코딩
      const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
      setEditAvatarUrl(compressedBase64);
      setCropImageSrc(null); // 자르기 워크스페이스 해제
    }
  };

  const handleOpenEditModal = () => {
    if (summary) {
      setEditNickname(summary.nickname);
      setEditAvatarUrl(summary.avatarUrl || '');
      setIsEditModalOpen(true);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editNickname.trim()) {
      alert('닉네임을 입력해 주세요.');
      return;
    }
    updateProfileMutation.mutate();
  };

  if (isSummaryLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="text-gray-500 font-medium">프로필을 불러오는 중입니다...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50/30 via-white to-blue-50/20 pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-xl animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="max-w-4xl mx-auto space-y-8">
        {/* 프로필 카드 영역 (유리 질감) */}
        <div className="backdrop-blur-md bg-white/70 border border-gray-200/50 rounded-3xl shadow-lg p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {/* 아바타 이미지 */}
            <div className="relative group">
              {summary?.avatarUrl ? (
                <img 
                  src={summary.avatarUrl} 
                  alt="Avatar" 
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                />
              ) : (
                <div className="w-24 h-24 bg-green-50 text-primary border-4 border-white shadow-md rounded-full flex items-center justify-center">
                  <User size={48} />
                </div>
              )}
              <button 
                onClick={handleOpenEditModal}
                className="absolute bottom-0 right-0 bg-primary hover:bg-primary-dark text-white p-2 rounded-full shadow-md transition-transform hover:scale-110"
              >
                <Edit3 size={14} />
              </button>
            </div>

            {/* 인포 */}
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center justify-center sm:justify-start gap-2">
                <span>{summary?.nickname}</span>
                <span className="text-xs bg-primary/10 text-primary font-bold px-2.5 py-0.5 rounded-full">Eco Member</span>
              </h2>
              <p className="text-sm text-gray-500 flex items-center justify-center sm:justify-start gap-1.5">
                <Mail size={14} />
                <span>{summary?.email}</span>
              </p>
            </div>
          </div>

          {/* 게이미피케이션 지표 정보 */}
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto min-w-[280px]">
            {/* 포인트 보드 */}
            <div className="bg-white/80 border border-gray-100 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-50 text-alert-amber rounded-xl flex items-center justify-center">
                <Coins size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold">보유 포인트</p>
                <p className="text-lg font-black text-gray-800 mt-0.5">
                  {(summary?.totalPoints ?? 0).toLocaleString()} <span className="text-xs text-gray-500 font-normal">P</span>
                </p>
              </div>
            </div>

            {/* 탄소배출 절감 지표 */}
            <div className="bg-white/80 border border-gray-100 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 text-eco-green rounded-xl flex items-center justify-center">
                <Leaf size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold">탄소 절감량</p>
                <p className="text-lg font-black text-gray-800 mt-0.5">
                  {(summary?.savedCarbon ?? 0).toLocaleString()} <span className="text-xs text-gray-500 font-normal">kg</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 탭 구조 */}
        <div className="space-y-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('activity')}
              className={`py-3.5 px-6 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'activity'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <FileText size={16} />
              내가 쓴 글 및 댓글
            </button>
            <button
              onClick={() => setActiveTab('points')}
              className={`py-3.5 px-6 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'points'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Award size={16} />
              포인트 획득 내역
            </button>
          </div>

          {/* 탭 1: 활동 내역 (게시물/댓글) */}
          {activeTab === 'activity' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 내가 쓴 게시물 */}
              <div className="bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-3">
                  <FileText size={18} className="text-primary" />
                  <span>작성한 게시글 ({myPosts?.length ?? 0})</span>
                </h3>

                {isPostsLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : myPosts && myPosts.length > 0 ? (
                  <ul className="divide-y divide-gray-50 max-h-[350px] overflow-y-auto pr-1">
                    {myPosts.map((post) => (
                      <li 
                        key={post.id}
                        onClick={() => navigate(`/board/${post.id}`)}
                        className="py-3 hover:bg-green-50/30 px-2 rounded-lg cursor-pointer transition-colors flex items-center justify-between gap-3 group"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800 group-hover:text-primary transition-colors truncate">
                            {post.title}
                          </p>
                          <span className="text-xs text-gray-400 font-medium mt-1 block">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <ChevronRight size={14} className="text-gray-300 group-hover:text-primary transition-colors" />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    아직 작성한 게시글이 없습니다.
                  </div>
                )}
              </div>

              {/* 내가 쓴 댓글 */}
              <div className="bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 space-y-4 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-3">
                  <MessageSquare size={18} className="text-eco-green" />
                  <span>작성한 댓글 ({myComments?.length ?? 0})</span>
                </h3>

                {isCommentsLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : myComments && myComments.length > 0 ? (
                  <ul className="divide-y divide-gray-50 max-h-[350px] overflow-y-auto pr-1">
                    {myComments.map((comment) => (
                      <li 
                        key={comment.id}
                        onClick={() => navigate(`/board/${comment.postId}`)}
                        className="py-3 hover:bg-green-50/30 px-2 rounded-lg cursor-pointer transition-colors flex items-center justify-between gap-3 group"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800 group-hover:text-eco-green transition-colors truncate">
                            {comment.content}
                          </p>
                          <span className="text-xs text-gray-400 font-medium mt-1 block truncate">
                            원문: {comment.postTitle} • {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <ChevronRight size={14} className="text-gray-300 group-hover:text-eco-green transition-colors" />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    아직 작성한 댓글이 없습니다.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 탭 2: 포인트 획득 내역 */}
          {activeTab === 'points' && (
            <div className="bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-3">
                <Award size={18} className="text-alert-amber" />
                <span>포인트 변동 타임라인</span>
              </h3>

              {isPointsLoading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : pointHistoryData && pointHistoryData.content.length > 0 ? (
                <div className="space-y-4">
                  <div className="relative border-l-2 border-gray-100 ml-3 space-y-6 py-2">
                    {pointHistoryData.content.map((history) => (
                      <div key={history.id} className="relative pl-6">
                        {/* 타임라인 노드 */}
                        <div className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                          history.amount > 0 ? 'bg-primary' : 'bg-red-500'
                        }`}></div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white/50 border border-gray-100 rounded-xl p-3 shadow-sm hover:shadow transition-shadow">
                          <div>
                            <p className="text-sm font-bold text-gray-800">{history.description}</p>
                            <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-1">
                              <Calendar size={12} />
                              <span>{new Date(history.createdAt).toLocaleString()}</span>
                            </div>
                          </div>
                          <span className={`text-sm font-extrabold px-3 py-1 rounded-full ${
                            history.amount > 0 
                              ? 'bg-green-50 text-primary' 
                              : 'bg-red-50 text-red-600'
                          }`}>
                            {history.amount > 0 ? `+${history.amount}` : history.amount} P
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 페이징 네비게이션 */}
                  {pointHistoryData.totalPages > 1 && (
                    <div className="flex justify-center gap-2 pt-4">
                      <button
                        onClick={() => setPointPage(p => Math.max(0, p - 1))}
                        disabled={pointPage === 0}
                        className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-500 disabled:opacity-50 hover:bg-gray-50"
                      >
                        이전
                      </button>
                      <span className="px-3 py-1.5 text-sm text-gray-600 font-semibold">
                        {pointPage + 1} / {pointHistoryData.totalPages}
                      </span>
                      <button
                        onClick={() => setPointPage(p => Math.min(pointHistoryData.totalPages - 1, p + 1))}
                        disabled={pointPage >= pointHistoryData.totalPages - 1}
                        className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-500 disabled:opacity-50 hover:bg-gray-50"
                      >
                        다음
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-16 text-gray-400 text-sm">
                  포인트 획득 내역이 존재하지 않습니다.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 프로필 수정 모달 */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 max-w-md w-full overflow-hidden animate-zoomIn">
            {cropImageSrc ? (
              /* 자르기 화면 (Cropping Screen) */
              <div className="p-6 space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-bold text-gray-900">프로필 사진 자르기</h3>
                  <p className="text-xs text-gray-400 mt-1">드래그하여 원하는 위치를 맞추고 슬라이더로 크기를 조절하세요.</p>
                </div>

                {/* 뷰포트 영역 */}
                <div className="flex justify-center py-2">
                  <div 
                    ref={viewportRef}
                    className="w-[180px] h-[180px] rounded-full overflow-hidden border-2 border-primary bg-gray-50 relative shadow-inner cursor-move select-none"
                    style={{ touchAction: 'none' }}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={() => setIsDragging(false)}
                    onMouseLeave={() => setIsDragging(false)}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={() => setIsDragging(false)}
                  >
                    <img
                      ref={imageRef}
                      src={cropImageSrc}
                      alt="To Crop"
                      onLoad={handleCropImageLoad}
                      className="max-w-none pointer-events-none absolute top-0 left-0"
                      style={{
                        width: imgAspect && imgAspect > 1 ? 'auto' : '180px',
                        height: imgAspect && imgAspect > 1 ? '180px' : 'auto',
                        transform: `translate(${cropOffset.x}px, ${cropOffset.y}px) scale(${zoom})`,
                        transformOrigin: 'center center',
                      }}
                    />
                  </div>
                </div>

                {/* 슬라이더 제어 */}
                <div className="space-y-2 px-2">
                  <div className="flex justify-between text-2xs text-gray-400 font-bold">
                    <span>1.0x (축소)</span>
                    <span>3.0x (확대)</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.01"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>

                {/* 액션 버튼 */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCropImageSrc(null)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 font-semibold text-sm text-gray-600 transition-colors"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyCrop}
                    className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors"
                  >
                    확인
                  </button>
                </div>
              </div>
            ) : (
              /* 일반 프로필 수정 폼 */
              <>
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-5 border-b border-gray-50">
                  <h3 className="text-lg font-bold text-gray-900">프로필 수정</h3>
                  <button 
                    onClick={() => setIsEditModalOpen(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSaveProfile} className="p-6 space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-600">닉네임</label>
                    <input 
                      type="text" 
                      value={editNickname}
                      onChange={(e) => setEditNickname(e.target.value)}
                      placeholder="새로운 닉네임을 입력하세요"
                      maxLength={15}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-gray-800"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-600">프로필 사진</label>
                    <div className="flex items-center gap-4 bg-gray-50/50 p-3 rounded-2xl border border-gray-100">
                      {editAvatarUrl ? (
                        <img 
                          src={editAvatarUrl} 
                          alt="Preview" 
                          className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-green-50 text-primary rounded-full flex items-center justify-center border border-green-100 shrink-0">
                          <User size={28} />
                        </div>
                      )}
                      <div className="flex-1 space-y-1.5">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          id="avatar-file-input"
                        />
                        <div className="flex gap-2">
                          <label 
                            htmlFor="avatar-file-input"
                            className="inline-block px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-2xs font-bold text-gray-700 cursor-pointer transition-colors shadow-sm"
                          >
                            사진 변경 (GIF 제외)
                          </label>
                          {editAvatarUrl && (
                            <button
                              type="button"
                              onClick={() => setEditAvatarUrl('')}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-2xs font-bold transition-colors"
                            >
                              사진 제거
                            </button>
                          )}
                        </div>
                        <p className="text-2xs text-gray-400">JPEG, PNG 등 지원 (직접 자르기 & 압축 적용)</p>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setIsEditModalOpen(false)}
                      className="flex-1 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 font-semibold text-sm text-gray-600 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={updateProfileMutation.isPending}
                      className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5"
                    >
                      {updateProfileMutation.isPending && <Loader2 size={16} className="animate-spin" />}
                      저장하기
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Mypage;
