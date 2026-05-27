package com.ecovision.app.service;

import com.ecovision.app.dto.*;
import com.ecovision.app.entity.mysql.User;
import com.ecovision.app.repository.mysql.CommentRepository;
import com.ecovision.app.repository.mysql.PointHistoryRepository;
import com.ecovision.app.repository.mysql.PostRepository;
import com.ecovision.app.repository.mysql.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MypageService {

    private final UserRepository userRepository;
    private final PointHistoryRepository pointHistoryRepository;
    private final PostRepository postRepository;
    private final CommentRepository commentRepository;

    @Transactional(readOnly = true)
    public MypageSummaryResponseDto getMypageSummary(User user) {
        User persistentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        return MypageSummaryResponseDto.builder()
                .nickname(persistentUser.getNickname())
                .totalPoints(persistentUser.getTotalPoints() == null ? 0 : persistentUser.getTotalPoints())
                .avatarUrl(persistentUser.getAvatarUrl())
                .email(persistentUser.getEmail())
                .savedCarbon(persistentUser.getSavedCarbon())
                .build();
    }

    @Transactional(readOnly = true)
    public Page<PointHistoryResponseDto> getPointHistory(User user, Pageable pageable) {
        User persistentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        return pointHistoryRepository.findAllByUserOrderByCreatedAtDesc(persistentUser, pageable)
                .map(PointHistoryResponseDto::from);
    }

    @Transactional(readOnly = true)
    public List<PostResponseDto> getUserPosts(User user) {
        return postRepository.findAllByAuthorIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(PostResponseDto::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CommentHistoryResponseDto> getUserComments(User user) {
        return commentRepository.findAllByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(CommentHistoryResponseDto::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateProfile(User user, ProfileUpdateRequestDto requestDto) {
        User persistentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        // 닉네임이 변경된 경우 중복 확인
        if (requestDto.getNickname() != null && !requestDto.getNickname().equals(persistentUser.getNickname())) {
            if (userRepository.existsByNickname(requestDto.getNickname())) {
                throw new IllegalArgumentException("이미 사용 중인 닉네임입니다.");
            }
        }

        persistentUser.updateProfile(requestDto.getNickname(), requestDto.getAvatarUrl());
        userRepository.save(persistentUser);
    }
}
