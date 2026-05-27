package com.ecovision.app.controller;

import com.ecovision.app.entity.mysql.EnergyUsage;
import com.ecovision.app.repository.mysql.EnergyUsageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/data")
@RequiredArgsConstructor
public class DataController {

    private final EnergyUsageRepository energyUsageRepository;

    /**
     * 프론트엔드 대시보드 렌더링용 온실가스/전력 통계 데이터 조회 API
     * 예: /api/data/greenhouse?regionCode=서울특별시 강남구&startYearMonth=202301&endYearMonth=202312
     */
    @GetMapping("/greenhouse")
    public ResponseEntity<List<EnergyUsage>> getGreenhouseData(
            @RequestParam String regionCode,
            @RequestParam String startYearMonth,
            @RequestParam String endYearMonth) {

        List<EnergyUsage> dataList = energyUsageRepository
                .findByRegionCodeAndUsageYearMonthBetweenOrderByUsageYearMonthAsc(
                        regionCode, startYearMonth, endYearMonth);

        return ResponseEntity.ok(dataList);
    }

    /**
     * 프론트엔드 대시보드 렌더링용 연도별 통합 집계 데이터 조회 API
     * 예: /api/data/summary?year=2021&regionCode=서울특별시 중구
     */
    @GetMapping("/summary")
    public ResponseEntity<List<com.ecovision.app.dto.EnergySummaryResponseDto>> getEnergySummary(
            @RequestParam String year,
            @RequestParam(required = false) String regionCode) {
        
        List<com.ecovision.app.dto.EnergySummaryResponseDto> summary = energyUsageRepository.findMonthlySummaryByYear(year, regionCode);
        return ResponseEntity.ok(summary);
    }
}
