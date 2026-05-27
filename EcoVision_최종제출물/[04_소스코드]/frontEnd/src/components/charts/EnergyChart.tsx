import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import type { EnergySummaryResponseDto } from '../../api/data';

interface EnergyChartProps {
  data: EnergySummaryResponseDto[];
}

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100">
        <p className="font-bold text-gray-800 mb-2">{label}월</p>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-2 mb-1">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-gray-600 font-medium">
              {entry.name}:
            </span>
            <span className="text-sm font-bold text-gray-800">
              {entry.value?.toLocaleString()}
              <span className="text-xs font-normal text-gray-500 ml-1">
                kWh
              </span>
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const EnergyChart: React.FC<EnergyChartProps> = ({ data }) => {
  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}월`}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            dy={10}
          />
          <YAxis
            yAxisId="left"
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => value.toLocaleString()}
            tick={{ fill: '#6b7280', fontSize: 12 }}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="top"
            height={36}
            iconType="circle"
            wrapperStyle={{ paddingBottom: '20px' }}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="totalPowerUsage"
            name="전력 사용량"
            stroke="#2E7D32"
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#2E7D32' }}
            activeDot={{ r: 6, strokeWidth: 0, fill: '#2E7D32' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EnergyChart;
