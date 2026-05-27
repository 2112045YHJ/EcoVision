import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import { fetchMypageSummary } from '../api/mypage';
import { Leaf, LogOut, User, ChevronDown, Award } from 'lucide-react';

const Navbar: React.FC = () => {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 백엔드로부터 최신 닉네임, 포인트, 아바타 정보를 가져옵니다.
  const { data: summary } = useQuery({
    queryKey: ['mypageSummary'],
    queryFn: fetchMypageSummary,
    staleTime: 5000, // 5초 동안 신선한 데이터로 간주
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <header className="fixed top-0 left-0 w-full h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 z-50 flex items-center justify-between px-6 transition-all duration-300">
      {/* 로고 영역 */}
      <div className="flex items-center space-x-8">
        <div 
          onClick={() => navigate('/')} 
          className="flex items-center space-x-2 text-eco-green cursor-pointer group"
        >
          <Leaf size={26} className="text-primary group-hover:rotate-12 transition-transform duration-300" strokeWidth={2.5} />
          <span className="text-xl font-black tracking-tight bg-gradient-to-r from-primary to-eco-green bg-clip-text text-transparent">EcoVision</span>
        </div>

        {/* GNB 메뉴 */}
        <nav className="hidden md:flex space-x-6 text-sm font-semibold">
          <button 
            onClick={() => navigate('/dashboard')}
            className={`transition-colors py-1.5 px-3 rounded-lg ${
              isActive('/dashboard') 
                ? 'text-primary bg-green-50/50' 
                : 'text-gray-600 hover:text-primary hover:bg-gray-50'
            }`}
          >
            대시보드
          </button>
          <button 
            onClick={() => navigate('/board')}
            className={`transition-colors py-1.5 px-3 rounded-lg ${
              isActive('/board') 
                ? 'text-primary bg-green-50/50' 
                : 'text-gray-600 hover:text-primary hover:bg-gray-50'
            }`}
          >
            커뮤니티
          </button>
        </nav>
      </div>

      {/* 우측 사용자 프로필 & 드롭다운 */}
      <div className="flex items-center space-x-4 relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center space-x-2.5 px-3 py-1.5 rounded-full hover:bg-gray-50 active:bg-gray-100 transition-all border border-transparent hover:border-gray-100 focus:outline-none"
        >
          {summary?.avatarUrl ? (
            <img 
              src={summary.avatarUrl} 
              alt="avatar" 
              className="w-8 h-8 rounded-full border border-gray-200 object-cover shadow-sm"
            />
          ) : (
            <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center border border-green-100 text-primary">
              <User size={16} />
            </div>
          )}
          <span className="text-sm font-bold text-gray-700 hidden sm:inline-block">
            {summary?.nickname || '사용자'}
          </span>
          <ChevronDown size={14} className={`text-gray-400 transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* 드롭다운 메뉴 (유리 질감 UI 및 애니메이션) */}
        {dropdownOpen && (
          <div className="absolute right-0 top-12 mt-2 w-56 rounded-2xl bg-white/95 backdrop-blur-lg border border-gray-100 shadow-xl py-2.5 animate-fadeIn z-50">
            {/* 상단 웰컴 및 포인트 정보 */}
            <div className="px-4 py-3 border-b border-gray-50">
              <p className="text-xs text-gray-400 font-medium">현재 보유 포인트</p>
              <div className="flex items-center space-x-1.5 mt-1">
                <span className="text-lg">🪙</span>
                <span className="text-lg font-extrabold text-eco-green">
                  {(summary?.totalPoints ?? 0).toLocaleString()}
                </span>
                <span className="text-xs font-bold text-gray-500">P</span>
              </div>
            </div>

            {/* 메뉴 항목 */}
            <div className="p-1.5 space-y-0.5">
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  navigate('/mypage');
                }}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-primary hover:bg-green-50/50 transition-colors text-left"
              >
                <User size={16} />
                <span>마이페이지</span>
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50/50 transition-colors text-left"
              >
                <LogOut size={16} />
                <span>로그아웃</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
