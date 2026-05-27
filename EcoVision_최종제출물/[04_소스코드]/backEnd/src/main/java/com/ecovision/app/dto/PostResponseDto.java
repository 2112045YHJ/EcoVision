package com.ecovision.app.dto;

import com.ecovision.app.entity.mysql.Post;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostResponseDto {
    private Long id;
    private String title;
    private String content;
    private String category;
    private String authorNickname;
    private Long authorId;
    private Integer viewCount;
    private Integer likeCount;
    private Integer dislikeCount;
    private Integer commentCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CommentResponseDto> comments;

    public static PostResponseDto from(Post post) {
        return PostResponseDto.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .category(post.getCategory() == null ? "GENERAL" : post.getCategory().name())
                .authorNickname(post.getAuthor().getNickname())
                .authorId(post.getAuthor().getId())
                .viewCount(post.getViewCount() == null ? 0 : post.getViewCount())
                .likeCount(post.getLikeCount() == null ? 0 : post.getLikeCount())
                .dislikeCount(post.getDislikeCount() == null ? 0 : post.getDislikeCount())
                .commentCount(post.getComments() != null ? post.getComments().size() : 0)
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .build();
    }

    public static PostResponseDto from(Post post, List<CommentResponseDto> comments) {
        PostResponseDto dto = from(post);
        dto.setComments(comments);
        return dto;
    }
}
