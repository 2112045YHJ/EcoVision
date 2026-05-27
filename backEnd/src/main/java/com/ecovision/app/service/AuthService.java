package com.ecovision.app.service;

import com.ecovision.app.dto.LoginRequestDto;
import com.ecovision.app.dto.SignupRequestDto;
import com.ecovision.app.entity.mysql.PointHistory;
import com.ecovision.app.entity.mysql.Role;
import com.ecovision.app.entity.mysql.User;
import com.ecovision.app.repository.mysql.PointHistoryRepository;
import com.ecovision.app.repository.mysql.UserRepository;
import com.ecovision.app.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PointHistoryRepository pointHistoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final StringRedisTemplate redisTemplate;

    @Transactional
    public void signup(SignupRequestDto requestDto) {
        if (userRepository.existsByEmail(requestDto.getEmail())) {
            throw new IllegalArgumentException("이미 사용중인 이메일입니다.");
        }

        User user = User.builder()
                .email(requestDto.getEmail())
                .password(passwordEncoder.encode(requestDto.getPassword()))
                .nickname(requestDto.getNickname())
                .role(Role.USER)
                .build();

        userRepository.save(user);
    }

    @Transactional
    public String[] login(LoginRequestDto requestDto) {
        User user = userRepository.findByEmail(requestDto.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("가입되지 않은 이메일입니다."));

        if (!passwordEncoder.matches(requestDto.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("잘못된 비밀번호입니다.");
        }

        // 하루 1회 로그인 포인트 지급 로직
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        boolean alreadyLoggedToday = pointHistoryRepository.existsByUserAndDescriptionAndCreatedAtGreaterThanEqual(user, "로그인", startOfDay);
        if (!alreadyLoggedToday) {
            user.addPoints(10);
            userRepository.save(user);
            pointHistoryRepository.save(PointHistory.builder()
                    .user(user)
                    .amount(10)
                    .description("로그인")
                    .build());
        }

        String accessToken = jwtTokenProvider.createAccessToken(user.getEmail(), user.getRole().name());
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getEmail());

        // Redis에 Refresh Token 저장 (Key: email, Value: refreshToken)
        redisTemplate.opsForValue().set(
                user.getEmail(),
                refreshToken,
                jwtTokenProvider.getRefreshTokenExpireTime(),
                TimeUnit.MILLISECONDS
        );

        return new String[]{accessToken, refreshToken, user.getNickname(), String.valueOf(user.getId())};
    }
}
