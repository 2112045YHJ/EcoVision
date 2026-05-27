import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { fetchEnergySummary, createChartSnapshot } from '../api/data';
import EnergyChart from '../components/charts/EnergyChart';
import { BarChart3, Leaf, Zap, Share2, CheckCircle2 } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<string>('2025');
  const [selectedRegion, setSelectedRegion] = useState<string>(''); // 빈 문자열이면 전국
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { data: summaryData, isLoading, isError } = useQuery({
    queryKey: ['energySummary', selectedYear, selectedRegion],
    queryFn: () => fetchEnergySummary(selectedYear, selectedRegion || undefined),
    staleTime: 5 * 60 * 1000, // 5분 동안 캐시 유지
    gcTime: 30 * 60 * 1000,   // 30분 동안 가비지 컬렉션 유예 (cacheTime 대신 gcTime 사용)
  });

  const shareMutation = useMutation({
    mutationFn: () => createChartSnapshot({ year: selectedYear, regionCode: selectedRegion || undefined }),
    onSuccess: (data) => {
      const embedUrl = `${window.location.origin}/embed/${data.id}`;
      navigator.clipboard.writeText(embedUrl).then(() => {
        setToastMessage('차트 스냅샷 URL이 클립보드에 복사되었습니다!');
        setTimeout(() => setToastMessage(null), 3000);
      });
    },
    onError: () => {
      alert('스냅샷 생성에 실패했습니다.');
    }
  });

  const totalPower = summaryData?.reduce((sum, item) => sum + (item.totalPowerUsage || 0), 0) || 0;
  const totalCarbon = summaryData?.reduce((sum, item) => sum + (item.totalCarbonEmission || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-xl animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Filters */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 backdrop-blur-md bg-white/70 p-6 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-2 cursor-pointer hover:text-primary transition-colors" onClick={() => window.history.back()}>
              ← 홈으로 돌아가기
            </div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="text-primary w-6 h-6" />
              에너지 전력 대시보드
            </h1>
            <p className="text-sm text-gray-500 mt-1">지역별 월별 전력 사용량 추이 분석</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={() => shareMutation.mutate()}
              disabled={shareMutation.isPending}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-xl shadow-sm transition-colors font-medium disabled:opacity-50 w-full sm:w-auto"
            >
              <Share2 className="w-4 h-4" />
              {shareMutation.isPending ? '생성 중...' : '공유하기'}
            </button>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-gray-700 font-medium"
            >
              <option value="2025">2025년</option>
              <option value="2024">2024년</option>
              <option value="2023">2023년</option>
              <option value="2022">2022년</option>
              <option value="2021">2021년</option>
              <option value="2020">2020년</option>
            </select>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-gray-700 font-medium"
            >
              <option value="">전국 (모든 지역)</option>
              <option value="서울특별시 중구">서울특별시 중구</option>
              <option value="서울특별시 강남구">서울특별시 강남구</option>
              {/* 추가 지역 옵션 가능 */}
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-6">
          {isLoading ? (
            <div className="h-32 bg-gray-200 animate-pulse rounded-2xl"></div>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-transform hover:-translate-y-1 duration-300">
              <div className="p-4 bg-green-50 rounded-xl">
                <Zap className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">연간 총 전력 사용량</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {totalPower.toLocaleString(undefined, { maximumFractionDigits: 0 })} <span className="text-sm font-normal text-gray-500">kWh</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Main Chart Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-6 px-2">월별 전력 사용량 추이</h2>
          {isLoading ? (
            <div className="w-full h-[400px] bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">
              <span className="text-gray-400 font-medium">데이터를 불러오는 중입니다...</span>
            </div>
          ) : isError ? (
            <div className="w-full h-[400px] flex items-center justify-center rounded-xl border border-red-100 bg-red-50">
              <span className="text-red-500 font-medium">데이터를 불러오는 데 실패했습니다.</span>
            </div>
          ) : summaryData && summaryData.length > 0 ? (
            <EnergyChart data={summaryData} />
          ) : (
            <div className="w-full h-[400px] flex items-center justify-center rounded-xl border border-gray-100 bg-gray-50">
              <span className="text-gray-500 font-medium">해당 조건에 일치하는 데이터가 없습니다.</span>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
};

export default Dashboard;
