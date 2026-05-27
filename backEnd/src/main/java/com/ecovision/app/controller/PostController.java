package com.ecovision.app.controller;

import com.ecovision.app.dto.CommentRequestDto;
import com.ecovision.app.dto.PostRequestDto;
import com.ecovision.app.dto.PostResponseDto;
import com.ecovision.app.security.CustomUserDetails;
import com.ecovision.app.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    @PostMapping
    public ResponseEntity<Long> createPost(
            @RequestBody PostRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        Long postId = postService.createPost(request, userDetails.getUser());
        return ResponseEntity.ok(postId);
    }

    @GetMapping
    public ResponseEntity<Page<PostResponseDto>> getPosts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String searchType,
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(postService.getPosts(category, searchType, keyword, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PostResponseDto> getPostDetails(@PathVariable Long id) {
        return ResponseEntity.ok(postService.getPostDetails(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> updatePost(
            @PathVariable Long id,
            @RequestBody PostRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        postService.updatePost(id, request, userDetails.getUser());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        postService.deletePost(id, userDetails.getUser());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/vote")
    public ResponseEntity<Void> votePost(
            @PathVariable Long id,
            @RequestParam boolean isDislike,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        postService.votePost(id, userDetails.getUser(), isDislike);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<Long> createComment(
            @PathVariable Long id,
            @RequestBody CommentRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        Long commentId = postService.createComment(id, request, userDetails.getUser());
        return ResponseEntity.ok(commentId);
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long commentId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        postService.deleteComment(commentId, userDetails.getUser());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/comments/{commentId}")
    public ResponseEntity<Void> updateComment(
            @PathVariable Long commentId,
            @RequestBody CommentRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        postService.updateComment(commentId, request, userDetails.getUser());
        return ResponseEntity.ok().build();
    }
}
