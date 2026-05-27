package com.ecovision.app.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EnergySummaryResponseDto {
    private int month; // 1 ~ 12
    private BigDecimal totalPowerUsage; // kWh
    private BigDecimal totalCarbonEmission; // tCO2eq

    public EnergySummaryResponseDto(String monthStr, BigDecimal totalPowerUsage, BigDecimal totalCarbonEmission) {
        this.month = Integer.parseInt(monthStr);
        this.totalPowerUsage = totalPowerUsage != null ? totalPowerUsage : BigDecimal.ZERO;
        this.totalCarbonEmission = totalCarbonEmission != null ? totalCarbonEmission : BigDecimal.ZERO;
    }
}
