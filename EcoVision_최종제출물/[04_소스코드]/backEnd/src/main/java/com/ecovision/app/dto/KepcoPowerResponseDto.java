package com.ecovision.app.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class KepcoPowerResponseDto {

    private List<DataItem> data;
    private int totalCount;

    @Getter
    @Setter
    public static class DataItem {
        private String year;
        private String month;
        private String city;
        private String metro;
        private Double powerUsage;
        private Integer houseCnt;
        private Integer bill;
    }
}
