package com.ecovision.app.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class TestController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testConnection() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "EcoVision 백엔드 서버(Spring Boot 3)와 연결 성공!");

        try {
            List<Map<String, Object>> boardList = jdbcTemplate.queryForList("SELECT * FROM board LIMIT 5");
            response.put("data", boardList);
            response.put("dbStatus", "MySQL 'cloud' DB 'board' 테이블 연동 성공!");
        } catch (Exception e) {
            response.put("dbStatus", "MySQL 연결 혹은 board 테이블 조회 실패: " + e.getMessage());
            try {
                List<Map<String, Object>> tBoardList = jdbcTemplate.queryForList("SELECT * FROM t_board LIMIT 5");
                response.put("data", tBoardList);
                response.put("dbStatus", "MySQL 'cloud' DB 't_board' 테이블 연동 성공!");
            } catch (Exception ex) {
                response.put("dbStatus_t_board", "t_board 조회 실패: " + ex.getMessage());
            }
        }
        
        return ResponseEntity.ok(response);
    }
}
