package com.ecovision.app.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class KecoCarbonResponseDto {
    
    private String pageNo;
    private Integer totalCount;
    private String numOfRows;
    private OpenTable opentable;

    @Getter
    @Setter
    public static class OpenTable {
        private List<Item> row;
    }

    @Getter
    @Setter
    public static class Item {
        @JsonProperty("TRGT_YEAR")
        private String targetYear;
        
        @JsonProperty("DATA_DVSN_CD")
        private String dataDivisionCode;
        
        @JsonProperty("TOB_DVSN_NM")
        private String tobDivisionName;
        
        @JsonProperty("ENGSRC_NM")
        private String energySourceName;
        
        @JsonProperty("USG_NM")
        private String usageName;
        
        @JsonProperty("USEMS_QNTY")
        private Double usemsQuantity;
        
        @JsonProperty("UNIT_NM")
        private String unitName;
    }
}
