import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchChartSnapshot, fetchEnergySummary } from '../../api/data';
import EnergyChart from './EnergyChart';
import { Loader2, AlertCircle } from 'lucide-react';

interface EmbedChartProps {
  snapshotId: string;
}

const EmbedChart: React.FC<EmbedChartProps> = ({ snapshotId }) => {
  // 1. 스냅샷 메타데이터(조건) 불러오기
  const { data: snapshotData, isLoading: isLoadingSnapshot, isError: isSnapshotError } = useQuery({
    queryKey: ['snapshot', snapshotId],
    queryFn: () => fetchChartSnapshot(snapshotId),
    staleTime: Infinity, // 스냅샷 조건은 변하지 않음
  });

  // 2. 조건에 맞는 실제 데이터 불러오기 (스냅샷 데이터를 성공적으로 가져온 후에만 실행)
  const { data: energyData, isLoading: isLoadingEnergy, isError: isEnergyError } = useQuery({
    queryKey: ['energySummary', snapshotData?.year, snapshotData?.regionCode],
    queryFn: () => fetchEnergySummary(snapshotData!.year, snapshotData?.regionCode),
    enabled: !!snapshotData, // snapshotData가 있을 때만 쿼리 실행
    staleTime: 5 * 60 * 1000,
  });

  const isLoading = isLoadingSnapshot || isLoadingEnergy;
  const isError = isSnapshotError || isEnergyError;

  if (isLoading) {
    return (
      <div className="w-full h-[400px] bg-gray-50 rounded-xl border border-gray-200 flex flex-col items-center justify-center text-gray-500 my-6">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
        <span className="text-sm font-medium">차트 데이터를 불러오는 중입니다...</span>
      </div>
    );
  }

  if (isError || !energyData) {
    return (
      <div className="w-full h-[400px] bg-red-50 rounded-xl border border-red-100 flex flex-col items-center justify-center text-red-500 my-6">
        <AlertCircle className="w-8 h-8 mb-2" />
        <span className="text-sm font-medium">차트를 불러올 수 없습니다. 유효하지 않은 스냅샷입니다.</span>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-gray-200 p-6 my-6">
      <div className="mb-4 pb-4 border-b border-gray-100 flex justify-between items-end">
        <div>
          <h3 className="text-lg font-bold text-gray-800">전력 사용량 분석 차트</h3>
          <p className="text-sm text-gray-500">
            기준: {snapshotData.year}년 {snapshotData.regionCode ? `- ${snapshotData.regionCode}` : '- 전국'}
          </p>
        </div>
        <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-md font-mono">
          Snapshot
        </span>
      </div>
      <EnergyChart data={energyData} />
    </div>
  );
};

export default EmbedChart;
