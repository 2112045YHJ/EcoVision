package com.ecovision.app.scheduler;

import com.ecovision.app.service.DataCollectionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Slf4j
@Component
@RequiredArgsConstructor
public class EnergyDataBatchJob {

    private final DataCollectionService dataCollectionService;

    // 매월 1일 새벽 3시에 이전 달 데이터를 수집하는 배치 스케줄러 (Cron)
    @Scheduled(cron = "0 0 3 1 * ?")
    public void collectMonthlyData() {
        log.info("Starting Energy Data Batch Job...");

        // 현재 기준 이전 달 계산
        LocalDate prevMonth = LocalDate.now().minusMonths(1);
        String targetYear = String.valueOf(prevMonth.getYear());
        String targetMonth = prevMonth.format(DateTimeFormatter.ofPattern("MM"));

        log.info("Target Period: {}년 {}월", targetYear, targetMonth);

        // 1. 한국전력공사 전력사용량 API 수집
        dataCollectionService.fetchAndSaveKepcoPowerData(targetYear, targetMonth);

        // 2. 한국환경공단 탄소배출량 API 수집 (임시 배제)
        // dataCollectionService.fetchAndSaveKecoCarbonData(targetYear);

        log.info("Finished Energy Data Batch Job.");
    }

    // 개발 중 테스트를 위해 애플리케이션 시작 후 10초 뒤 1회 실행하는 스케줄러

    @Scheduled(initialDelay = 10000, fixedDelay = Long.MAX_VALUE)
    public void testCollect() {
        log.info("[TEST] Starting Initial Data Collection for 2020-2025 (Monthly power data)...");
        for (int year = 2020; year <= 2025; year++) {
            for (int month = 1; month <= 12; month++) {
                String yearStr = String.valueOf(year);
                String monthStr = String.format("%02d", month);
                dataCollectionService.fetchAndSaveKepcoPowerData(yearStr, monthStr);
            }
        }
        log.info("[TEST] Finished Initial Data Collection.");
    }
}
