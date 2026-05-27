package com.ecovision.app.dto;

import com.ecovision.app.entity.mysql.Comment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CommentHistoryResponseDto {
    private Long id;
    private Long postId;
    private String postTitle;
    private String content;
    private LocalDateTime createdAt;

    public static CommentHistoryResponseDto from(Comment comment) {
        return CommentHistoryResponseDto.builder()
                .id(comment.getId())
                .postId(comment.getPost().getId())
                .postTitle(comment.getPost().getTitle())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }
}
