import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { Leaf, LogOut, BarChart3, Users, Zap } from 'lucide-react';

export default function Home() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-bg-base font-sans pt-24">
      {/* 메인 컨텐츠 영역 */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            탄소 중립 달성을 위한 첫 걸음
          </h1>
          <p className="text-gray-500 max-w-2xl mx-auto">
            공공데이터포털의 에너지 소비 데이터를 기반으로 지역별 탄소 배출 현황을 시각화하고, 수요반응(DR) 시뮬레이션을 통해 효율적인 에너지 절약 목표를 달성해보세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div 
            onClick={() => navigate('/dashboard')}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="w-12 h-12 bg-green-50 text-eco-green rounded-xl flex items-center justify-center mb-4 group-hover:bg-eco-green group-hover:text-white transition-colors">
              <BarChart3 size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">탄소 배출 대시보드</h3>
            <p className="text-sm text-gray-500">데이터를 분석하고 나만의 커스텀 차트 스냅샷을 생성하세요.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="w-12 h-12 bg-blue-50 text-trust-blue rounded-xl flex items-center justify-center mb-4 group-hover:bg-trust-blue group-hover:text-white transition-colors">
              <Zap size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">DR 시뮬레이터</h3>
            <p className="text-sm text-gray-500">실시간 전력 수요 데이터 기반으로 절감 목표를 설정하세요.</p>
          </div>

          <div 
            onClick={() => navigate('/board')}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="w-12 h-12 bg-amber-50 text-alert-amber rounded-xl flex items-center justify-center mb-4 group-hover:bg-alert-amber group-hover:text-white transition-colors">
              <Users size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">커뮤니티 및 팁 공유</h3>
            <p className="text-sm text-gray-500">에너지 절약 노하우를 나누고 포인트 랭킹에 도전하세요.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
