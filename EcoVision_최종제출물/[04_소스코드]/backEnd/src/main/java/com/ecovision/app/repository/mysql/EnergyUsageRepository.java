package com.ecovision.app.repository.mysql;

import com.ecovision.app.entity.mysql.EnergyUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnergyUsageRepository extends JpaRepository<EnergyUsage, Long> {
    Optional<EnergyUsage> findByRegionCodeAndUsageYearMonth(String regionCode, String usageYearMonth);
    
    // 특정 지역의 특정 기간 내 데이터 조회 (대시보드 통계용)
    List<EnergyUsage> findByRegionCodeAndUsageYearMonthBetweenOrderByUsageYearMonthAsc(
            String regionCode, String startYearMonth, String endYearMonth);

    // 연도 기반 월별 통합 집계 쿼리
    @org.springframework.data.jpa.repository.Query("SELECT new com.ecovision.app.dto.EnergySummaryResponseDto(" +
            "SUBSTRING(e.usageYearMonth, 5, 2), " +
            "SUM(e.powerUsage), " +
            "SUM(e.carbonEmission)) " +
            "FROM EnergyUsage e " +
            "WHERE e.usageYearMonth LIKE CONCAT(:year, '%') " +
            "AND (:regionCode IS NULL OR e.regionCode = :regionCode) " +
            "GROUP BY SUBSTRING(e.usageYearMonth, 5, 2) " +
            "ORDER BY SUBSTRING(e.usageYearMonth, 5, 2) ASC")
    List<com.ecovision.app.dto.EnergySummaryResponseDto> findMonthlySummaryByYear(
            @org.springframework.data.repository.query.Param("year") String year, 
            @org.springframework.data.repository.query.Param("regionCode") String regionCode);
}
