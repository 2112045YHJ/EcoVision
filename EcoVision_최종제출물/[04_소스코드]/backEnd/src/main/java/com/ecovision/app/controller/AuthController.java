package com.ecovision.app.controller;

import com.ecovision.app.dto.AuthResponseDto;
import com.ecovision.app.dto.LoginRequestDto;
import com.ecovision.app.dto.SignupRequestDto;
import com.ecovision.app.security.JwtTokenProvider;
import com.ecovision.app.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/signup")
    public ResponseEntity<String> signup(@Valid @RequestBody SignupRequestDto requestDto) {
        authService.signup(requestDto);
        return ResponseEntity.ok("회원가입이 완료되었습니다.");
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody LoginRequestDto requestDto, HttpServletResponse response) {
        String[] tokens = authService.login(requestDto);
        String accessToken = tokens[0];
        String refreshToken = tokens[1];
        String nickname = tokens[2];
        Long id = Long.parseLong(tokens[3]);

        // Refresh Token을 HttpOnly 쿠키로 설정
        Cookie cookie = new Cookie("refreshToken", refreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(false); // 로컬 테스트 환경이므로 false (운영에서는 true 권장)
        cookie.setPath("/");
        cookie.setMaxAge((int) (jwtTokenProvider.getRefreshTokenExpireTime() / 1000));
        
        response.addCookie(cookie);

        AuthResponseDto authResponse = AuthResponseDto.builder()
                .accessToken(accessToken)
                .message("로그인 성공")
                .email(requestDto.getEmail())
                .nickname(nickname)
                .id(id)
                .build();

        return ResponseEntity.ok(authResponse);
    }
}
