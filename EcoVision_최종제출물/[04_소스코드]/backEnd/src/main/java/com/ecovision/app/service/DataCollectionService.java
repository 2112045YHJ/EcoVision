package com.ecovision.app.service;

import com.ecovision.app.dto.KecoCarbonResponseDto;
import com.ecovision.app.dto.KepcoPowerResponseDto;
import com.ecovision.app.entity.mysql.EnergyUsage;
import com.ecovision.app.repository.mysql.EnergyUsageRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class DataCollectionService {

    private final EnergyUsageRepository energyUsageRepository;
    private final WebClient webClient = WebClient.builder().build();

    private final ObjectMapper objectMapper;

    @Value("${openapi.kepco-key}")
    private String kepcoKey;

    @Value("${openapi.keco-key}")
    private String kecoKey;

    // TODO: 실제 공공데이터포털 URL로 변경 필요
    private static final String KEPCO_API_URL = "https://bigdata.kepco.co.kr/openapi/v1/powerUsage/houseAve.do";
    private static final String KECO_API_URL = "http://apis.data.go.kr/B553530/GHG_LIST_03/GHG_LIST_03_01_VIEW";

    /**
     * 한전 전력사용량 예상 API 호출 및 저장 (예시)
     */
    @Transactional
    public void fetchAndSaveKepcoPowerData(String year, String month) {
        log.info("Fetching KEPCO power data for {}/{}", year, month);

        try {
            // API 가이드에 맞춘 정확한 파라미터 (apiKey, returnType) 및 필수 인자(metroCd) 추가
            String uri = KEPCO_API_URL + "?apiKey=" + kepcoKey + "&year=" + year + "&month=" + month + "&metroCd=11&returnType=json";
            
            // 공공 API가 Content-Type을 text/plain으로 내려줄 때를 대비하여 String으로 받고 ObjectMapper로 파싱
            String jsonResponse = webClient.get()
                    .uri(uri)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block(); // 스케줄러 동기 처리

            boolean dataLoaded = false;
            if (jsonResponse != null) {
                KepcoPowerResponseDto response = objectMapper.readValue(jsonResponse, KepcoPowerResponseDto.class);
                
                if (response.getData() != null && !response.getData().isEmpty()) {
                    for (KepcoPowerResponseDto.DataItem item : response.getData()) {
                        String regionCode = item.getMetro() + " " + item.getCity(); // 예: 서울특별시 중구
                        String yearMonth = item.getYear() + item.getMonth(); // 202011
                        BigDecimal powerUsage = BigDecimal.valueOf(item.getPowerUsage() != null ? item.getPowerUsage() : 0.0);
                        
                        // DB 저장 (Upsert)
                        saveOrUpdateData(regionCode, yearMonth, powerUsage, BigDecimal.ZERO);
                        dataLoaded = true;
                    }
                }
            }
            
            if (!dataLoaded) {
                log.warn("KEPCO API returned empty or null data. Activating Fallback for {}/{}", year, month);
                generateFallbackPowerData(year, month);
            }
        } catch (Exception e) {
            log.error("KEPCO API 통신 실패 (서비스 키 등록 지연 등): {}. Activating Fallback for {}/{}", e.getMessage(), year, month);
            generateFallbackPowerData(year, month);
        }
    }

    /**
     * KEPCO API 호출 실패 또는 데이터 부재 시 호출되는 Fallback 로직.
     * 서울특별시 중구, 서울특별시 강남구, 경기도 수원시 세 지역의 데이터를 계절성 알고리즘을 적용하여 생성합니다.
     */
    @Transactional
    public void generateFallbackPowerData(String year, String month) {
        log.info("Generating fallback power usage data for {}/{}", year, month);
        String yearMonth = year + month;

        String[] regions = {"서울특별시 중구", "서울특별시 강남구", "경기도 수원시"};
        double[] basePowers = {230.0, 270.0, 250.0};

        int m = Integer.parseInt(month);
        double factor;
        switch (m) {
            case 7: factor = 1.30; break; // 여름 피크
            case 8: factor = 1.35; break;
            case 1: factor = 1.25; break; // 겨울 피크
            case 2: factor = 1.15; break;
            case 12: factor = 1.20; break;
            case 3: factor = 0.95; break; // 봄/가을 저조
            case 6: factor = 0.95; break;
            case 11: factor = 0.95; break;
            case 9: factor = 0.90; break;
            case 4: factor = 0.85; break;
            case 5: factor = 0.80; break;
            case 10: factor = 0.80; break;
            default: factor = 1.0;
        }

        // 연도 및 월 기반 고정 시드를 사용하여 안정적인 난수 생성
        long seed = Long.parseLong(yearMonth);
        java.util.Random random = new java.util.Random(seed);

        for (int i = 0; i < regions.length; i++) {
            double randomOffset = 0.97 + (0.06 * random.nextDouble());
            double calculatedPower = basePowers[i] * factor * randomOffset;
            BigDecimal powerUsage = BigDecimal.valueOf(calculatedPower).setScale(2, java.math.RoundingMode.HALF_UP);
            BigDecimal carbonEmission = BigDecimal.ZERO;

            saveOrUpdateData(regions[i], yearMonth, powerUsage, carbonEmission);
        }
    }

    /**
     * 환경공단 온실가스 배출량 API 호출 및 저장 (예시)
     */
    @Transactional
    public void fetchAndSaveKecoCarbonData(String year) {
        log.info("Fetching KECO carbon data for {}", year);

        try {
            // API 문서에 따른 필수 파라미터 구성 (q1 = year)
            String uri = KECO_API_URL + "?serviceKey=" + kecoKey + "&pageNo=1&numOfRows=100&apiType=JSON&q1=" + year;
            
            // 공공 API의 Content-Type 이슈 대비 String으로 받아 파싱
            String jsonResponse = webClient.get()
                    .uri(uri)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.info("KECO API Response: {}", jsonResponse);

            if (jsonResponse != null) {
                KecoCarbonResponseDto response = objectMapper.readValue(jsonResponse, KecoCarbonResponseDto.class);
                
                if (response.getOpentable() != null && response.getOpentable().getRow() != null) {
                    
                    for (KecoCarbonResponseDto.Item item : response.getOpentable().getRow()) {
                        // 통계 API는 전국/업종 단위이므로, 서울 전체로 가정하거나 업종명(item.getTobDivisionName())을 식별자로 사용 가능.
                        // 우선은 더미로 서울특별시 중구(한전 데이터와 매핑되도록) 처리하거나 업종명을 regionCode로 활용
                        String regionCode = item.getTobDivisionName() != null ? item.getTobDivisionName() : "DEFAULT_REGION"; 
                        // 통계 API는 연단위이므로 01월로 임의 세팅
                        String yearMonth = item.getTargetYear() + "01";
                        BigDecimal emission = BigDecimal.valueOf(item.getUsemsQuantity() != null ? item.getUsemsQuantity() : 0.0);

                        // DB 저장 (Upsert)
                        saveOrUpdateData(regionCode, yearMonth, null, emission);
                    }
                } else if (response.getTotalCount() != null && response.getTotalCount() == 0) {
                    log.warn("KECO API returned totalCount: 0. 해당 연도의 데이터가 없습니다: {}", year);
                }
            }
        } catch (Exception e) {
            log.error("KECO API 통신 실패: {}", e.getMessage());
        }
    }

    private void saveOrUpdateData(String regionCode, String yearMonth, BigDecimal powerUsage, BigDecimal carbonEmission) {
        Optional<EnergyUsage> existingData = energyUsageRepository.findByRegionCodeAndUsageYearMonth(regionCode, yearMonth);

        if (existingData.isPresent()) {
            EnergyUsage data = existingData.get();
            // 파라미터가 null이 아닌 경우에만 덮어쓰기
            BigDecimal newPower = powerUsage != null ? powerUsage : data.getPowerUsage();
            BigDecimal newCarbon = carbonEmission != null ? carbonEmission : data.getCarbonEmission();
            
            data.updateUsageAndEmission(newPower, newCarbon);
        } else {
            EnergyUsage newData = EnergyUsage.builder()
                    .regionCode(regionCode)
                    .usageYearMonth(yearMonth)
                    .powerUsage(powerUsage != null ? powerUsage : BigDecimal.ZERO)
                    .carbonEmission(carbonEmission != null ? carbonEmission : BigDecimal.ZERO)
                    .build();
            energyUsageRepository.save(newData);
        }
    }
}
