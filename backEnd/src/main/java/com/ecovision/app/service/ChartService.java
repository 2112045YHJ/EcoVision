package com.ecovision.app.service;

import com.ecovision.app.dto.ChartSnapshotRequestDto;
import com.ecovision.app.dto.ChartSnapshotResponseDto;
import com.ecovision.app.entity.mysql.ChartSnapshot;
import com.ecovision.app.repository.mysql.ChartSnapshotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChartService {

    private final ChartSnapshotRepository chartSnapshotRepository;

    @Transactional
    public ChartSnapshotResponseDto createSnapshot(ChartSnapshotRequestDto requestDto) {
        ChartSnapshot snapshot = ChartSnapshot.builder()
                .year(requestDto.getYear())
                .regionCode(requestDto.getRegionCode())
                .build();
        
        ChartSnapshot saved = chartSnapshotRepository.save(snapshot);
        
        return ChartSnapshotResponseDto.builder()
                .id(saved.getId().toString())
                .year(saved.getYear())
                .regionCode(saved.getRegionCode())
                .build();
    }

    @Transactional(readOnly = true)
    public ChartSnapshotResponseDto getSnapshot(String id) {
        ChartSnapshot snapshot = chartSnapshotRepository.findById(UUID.fromString(id))
                .orElseThrow(() -> new IllegalArgumentException("Invalid snapshot ID"));
        
        return ChartSnapshotResponseDto.builder()
                .id(snapshot.getId().toString())
                .year(snapshot.getYear())
                .regionCode(snapshot.getRegionCode())
                .build();
    }
}
