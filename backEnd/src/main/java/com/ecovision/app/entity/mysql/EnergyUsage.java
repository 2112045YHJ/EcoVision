package com.ecovision.app.entity.mysql;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "energy_usages",
    indexes = {
        @Index(name = "idx_region_date", columnList = "region_code, usage_year_month")
    }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class EnergyUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "region_code", nullable = false, length = 20)
    private String regionCode;

    @Column(name = "usage_year_month", nullable = false, length = 6)
    private String usageYearMonth;

    @Column(name = "power_usage", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal powerUsage = BigDecimal.ZERO;

    @Column(name = "carbon_emission", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal carbonEmission = BigDecimal.ZERO;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    // Upsert를 위한 데이터 업데이트 편의 메서드
    public void updateUsageAndEmission(BigDecimal powerUsage, BigDecimal carbonEmission) {
        this.powerUsage = powerUsage;
        this.carbonEmission = carbonEmission;
    }
}
