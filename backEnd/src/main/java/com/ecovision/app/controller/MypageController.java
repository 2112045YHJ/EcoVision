package com.ecovision.app.controller;

import com.ecovision.app.dto.*;
import com.ecovision.app.security.CustomUserDetails;
import com.ecovision.app.service.MypageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mypage")
@RequiredArgsConstructor
public class MypageController {

    private final MypageService mypageService;

    @GetMapping("/summary")
    public ResponseEntity<MypageSummaryResponseDto> getMypageSummary(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(mypageService.getMypageSummary(userDetails.getUser()));
    }

    @GetMapping("/points")
    public ResponseEntity<Page<PointHistoryResponseDto>> getPointHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(mypageService.getPointHistory(userDetails.getUser(), pageable));
    }

    @GetMapping("/posts")
    public ResponseEntity<List<PostResponseDto>> getUserPosts(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(mypageService.getUserPosts(userDetails.getUser()));
    }

    @GetMapping("/comments")
    public ResponseEntity<List<CommentHistoryResponseDto>> getUserComments(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(mypageService.getUserComments(userDetails.getUser()));
    }

    @PutMapping("/profile")
    public ResponseEntity<java.util.Map<String, Object>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody ProfileUpdateRequestDto requestDto) {
        mypageService.updateProfile(userDetails.getUser(), requestDto);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("success", true);
        response.put("message", "프로필이 성공적으로 수정되었습니다.");
        return ResponseEntity.ok(response);
    }
}
