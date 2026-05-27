package com.ecovision.app.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MypageSummaryResponseDto {
    private String nickname;
    private int totalPoints;
    private String avatarUrl;
    private String email;
    private BigDecimal savedCarbon;
}
