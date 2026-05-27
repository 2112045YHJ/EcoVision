package com.ecovision.app.controller;

import com.ecovision.app.dto.ChartSnapshotRequestDto;
import com.ecovision.app.dto.ChartSnapshotResponseDto;
import com.ecovision.app.service.ChartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/charts")
@RequiredArgsConstructor
public class ChartController {

    private final ChartService chartService;

    @PostMapping("/snapshot")
    public ResponseEntity<ChartSnapshotResponseDto> createSnapshot(@RequestBody ChartSnapshotRequestDto request) {
        return ResponseEntity.ok(chartService.createSnapshot(request));
    }

    @GetMapping("/snapshot/{id}")
    public ResponseEntity<ChartSnapshotResponseDto> getSnapshot(@PathVariable String id) {
        return ResponseEntity.ok(chartService.getSnapshot(id));
    }
}
