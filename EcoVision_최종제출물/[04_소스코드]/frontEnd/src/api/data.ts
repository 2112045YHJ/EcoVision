import api from './axios';

export interface EnergySummaryResponseDto {
  month: number;
  totalPowerUsage: number;
  totalCarbonEmission: number;
}

export const fetchEnergySummary = async (year: string, regionCode?: string): Promise<EnergySummaryResponseDto[]> => {
  const params = new URLSearchParams();
  params.append('year', year);
  if (regionCode) {
    params.append('regionCode', regionCode);
  }

  const { data } = await api.get<EnergySummaryResponseDto[]>('/data/summary', { params });
  return data;
};

export interface ChartSnapshotRequestDto {
  year: string;
  regionCode?: string;
}

export interface ChartSnapshotResponseDto {
  id: string;
  year: string;
  regionCode?: string;
}

export const createChartSnapshot = async (request: ChartSnapshotRequestDto): Promise<ChartSnapshotResponseDto> => {
  const { data } = await api.post<ChartSnapshotResponseDto>('/charts/snapshot', request);
  return data;
};

export const fetchChartSnapshot = async (id: string): Promise<ChartSnapshotResponseDto> => {
  const { data } = await api.get<ChartSnapshotResponseDto>(`/charts/snapshot/${id}`);
  return data;
};
