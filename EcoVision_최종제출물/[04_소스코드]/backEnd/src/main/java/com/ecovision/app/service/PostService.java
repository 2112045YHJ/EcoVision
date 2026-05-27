package com.ecovision.app.service;

import com.ecovision.app.dto.CommentRequestDto;
import com.ecovision.app.dto.CommentResponseDto;
import com.ecovision.app.dto.PostRequestDto;
import com.ecovision.app.dto.PostResponseDto;
import com.ecovision.app.entity.mysql.Comment;
import com.ecovision.app.entity.mysql.Post;
import com.ecovision.app.entity.mysql.PostLike;
import com.ecovision.app.entity.mysql.User;
import com.ecovision.app.entity.mysql.Category;
import com.ecovision.app.entity.mysql.Role;
import com.ecovision.app.entity.mysql.PointHistory;
import com.ecovision.app.repository.mysql.CommentRepository;
import com.ecovision.app.repository.mysql.PostLikeRepository;
import com.ecovision.app.repository.mysql.PostRepository;
import com.ecovision.app.repository.mysql.UserRepository;
import com.ecovision.app.repository.mysql.PointHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final CommentRepository commentRepository;
    private final PostLikeRepository postLikeRepository;
    private final UserRepository userRepository;
    private final PointHistoryRepository pointHistoryRepository;

    @Transactional
    public Long createPost(PostRequestDto requestDto, User author) {
        Category category = Category.GENERAL;
        if (requestDto.getCategory() != null) {
            try {
                category = Category.valueOf(requestDto.getCategory().toUpperCase());
            } catch (IllegalArgumentException e) {
                category = Category.GENERAL;
            }
        }

        if (category == Category.NOTICE && author.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Only admin can create notice posts.");
        }

        User persistentAuthor = userRepository.findById(author.getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        Post post = Post.builder()
                .title(requestDto.getTitle())
                .content(requestDto.getContent())
                .category(category)
                .author(persistentAuthor)
                .userId(persistentAuthor.getId()) // DB 레거시 user_id 컬럼 충족
                .build();
        
        Long postId = postRepository.save(post).getId();

        // 게시글 작성 포인트 (+100 점) 지급
        persistentAuthor.addPoints(100);
        userRepository.save(persistentAuthor);
        pointHistoryRepository.save(PointHistory.builder()
                .user(persistentAuthor)
                .amount(100)
                .description("게시글 작성")
                .build());

        return postId;
    }

    @Transactional(readOnly = true)
    public Page<PostResponseDto> getPosts(String categoryStr, String searchType, String keyword, Pageable pageable) {
        // 검색어 최소 길이 검증 (공백 제외 최소 2글자)
        if (keyword != null && !keyword.trim().isEmpty()) {
            String stripped = keyword.replaceAll("\\s+", "");
            if (stripped.length() < 2) {
                throw new IllegalArgumentException("검색어는 공백을 제외하고 2글자 이상 입력해야 합니다.");
            }
        }

        Category category = null;
        if (categoryStr != null && !categoryStr.trim().isEmpty() && !categoryStr.equalsIgnoreCase("ALL")) {
            try {
                category = Category.valueOf(categoryStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                // 무시
            }
        }

        // 검색어나 카테고리 필터가 하나라도 있으면 Specification 사용
        if ((category != null) || (keyword != null && !keyword.trim().isEmpty())) {
            Specification<Post> spec = buildSearchSpecification(category, searchType, keyword);
            return postRepository.findAll(spec, pageable).map(PostResponseDto::from);
        }

        return postRepository.findAllWithAuthor(pageable).map(PostResponseDto::from);
    }

    private Specification<Post> buildSearchSpecification(Category category, String searchType, String keyword) {
        return (root, query, cb) -> {
            if (query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("author", jakarta.persistence.criteria.JoinType.LEFT);
            }

            jakarta.persistence.criteria.Predicate predicate = cb.conjunction();

            if (category != null) {
                predicate = cb.and(predicate, cb.equal(root.get("category"), category));
            }

            if (keyword != null && !keyword.trim().isEmpty()) {
                String trimmed = keyword.trim();
                String[] words = trimmed.split("\\s+");

                if (searchType == null || searchType.trim().isEmpty() || searchType.equalsIgnoreCase("ALL")) {
                    // 전체: 각 단어가 (제목, 내용, 작성자 닉네임) 중 하나에 포함되어야 함 (AND)
                    for (String word : words) {
                        String pattern = "%" + word + "%";
                        jakarta.persistence.criteria.Predicate wordPredicate = cb.or(
                            cb.like(root.get("title"), pattern),
                            cb.like(root.get("content"), pattern),
                            cb.like(root.get("author").get("nickname"), pattern)
                        );
                        predicate = cb.and(predicate, wordPredicate);
                    }
                } else if (searchType.equalsIgnoreCase("TITLE_CONTENT")) {
                    // 제목/내용
                    for (String word : words) {
                        String pattern = "%" + word + "%";
                        jakarta.persistence.criteria.Predicate wordPredicate = cb.or(
                            cb.like(root.get("title"), pattern),
                            cb.like(root.get("content"), pattern)
                        );
                        predicate = cb.and(predicate, wordPredicate);
                    }
                } else if (searchType.equalsIgnoreCase("TITLE")) {
                    // 제목
                    for (String word : words) {
                        String pattern = "%" + word + "%";
                        predicate = cb.and(predicate, cb.like(root.get("title"), pattern));
                    }
                } else if (searchType.equalsIgnoreCase("CONTENT")) {
                    // 내용
                    for (String word : words) {
                        String pattern = "%" + word + "%";
                        predicate = cb.and(predicate, cb.like(root.get("content"), pattern));
                    }
                } else if (searchType.equalsIgnoreCase("AUTHOR")) {
                    // 글쓴이
                    for (String word : words) {
                        String pattern = "%" + word + "%";
                        predicate = cb.and(predicate, cb.like(root.get("author").get("nickname"), pattern));
                    }
                }
            }

            return predicate;
        };
    }

    @Transactional
    public PostResponseDto getPostDetails(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invalid post ID"));
        
        // 조회수 증가
        post.increaseViewCount();
        
        // 댓글 목록 조회
        List<CommentResponseDto> comments = commentRepository.findByPostIdOrderByCreatedAtAsc(id)
                .stream()
                .map(CommentResponseDto::from)
                .collect(Collectors.toList());
        
        return PostResponseDto.from(post, comments);
    }

    @Transactional
    public void updatePost(Long id, PostRequestDto requestDto, User user) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invalid post ID"));
        
        if (!post.getAuthor().getId().equals(user.getId())) {
            throw new IllegalStateException("Only the author can modify the post");
        }

        Category newCategory = Category.GENERAL;
        if (requestDto.getCategory() != null) {
            try {
                newCategory = Category.valueOf(requestDto.getCategory().toUpperCase());
            } catch (IllegalArgumentException e) {
                newCategory = Category.GENERAL;
            }
        }

        if (newCategory == Category.NOTICE && user.getRole() != Role.ADMIN) {
            throw new org.springframework.security.access.AccessDeniedException("Only admin can assign notice category to posts.");
        }
        
        post.update(requestDto.getTitle(), requestDto.getContent(), newCategory);
    }

    @Transactional
    public void deletePost(Long id, User user) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invalid post ID"));
        
        if (!post.getAuthor().getId().equals(user.getId())) {
            throw new IllegalStateException("Only the author can delete the post");
        }
        
        postRepository.delete(post);
    }

    @Transactional
    public void votePost(Long postId, User user, boolean isDislike) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid post ID"));
        
        User voter = userRepository.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        User author = userRepository.findById(post.getAuthor().getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        boolean isOwnPost = voter.getId().equals(author.getId());
        Optional<PostLike> postLikeOpt = postLikeRepository.findByUserAndPost(voter, post);
        
        if (postLikeOpt.isPresent()) {
            PostLike existingLike = postLikeOpt.get();
            if (existingLike.isDislike() == isDislike) {
                // 동일한 버튼 다시 클릭 -> 추천/비추천 취소
                postLikeRepository.delete(existingLike);
                if (isDislike) {
                    post.decreaseDislikeCount();
                } else {
                    post.decreaseLikeCount();
                    // 추천 취소 시 포인트 복구 및 회수 (본인 글 제외)
                    if (!isOwnPost) {
                        voter.addPoints(1);
                        userRepository.save(voter);
                        pointHistoryRepository.save(PointHistory.builder()
                                .user(voter)
                                .amount(1)
                                .description("추천 취소")
                                .build());

                        author.addPoints(-5);
                        userRepository.save(author);
                        pointHistoryRepository.save(PointHistory.builder()
                                .user(author)
                                .amount(-5)
                                .description("추천 취소로 인한 회수")
                                .build());
                    }
                }
            } else {
                // 다른 버튼 클릭 -> 추천 <-> 비추천 전환
                existingLike.setDislike(isDislike);
                postLikeRepository.save(existingLike);
                if (isDislike) {
                    post.decreaseLikeCount();
                    post.increaseDislikeCount();
                    // 추천 -> 비추천 전환 (추천 취소에 해당하므로 포인트 복구 및 회수)
                    if (!isOwnPost) {
                        voter.addPoints(1);
                        userRepository.save(voter);
                        pointHistoryRepository.save(PointHistory.builder()
                                .user(voter)
                                .amount(1)
                                .description("추천 취소 (비추천 전환)")
                                .build());

                        author.addPoints(-5);
                        userRepository.save(author);
                        pointHistoryRepository.save(PointHistory.builder()
                                .user(author)
                                .amount(-5)
                                .description("추천 취소로 인한 회수 (비추천 전환)")
                                .build());
                    }
                } else {
                    post.decreaseDislikeCount();
                    post.increaseLikeCount();
                    // 비추천 -> 추천 전환 (추천 시도에 해당하므로 포인트 차감 및 가산)
                    if (!isOwnPost) {
                        voter.addPoints(-1);
                        userRepository.save(voter);
                        pointHistoryRepository.save(PointHistory.builder()
                                .user(voter)
                                .amount(-1)
                                .description("추천 시도 (비추천 전환)")
                                .build());

                        author.addPoints(5);
                        userRepository.save(author);
                        pointHistoryRepository.save(PointHistory.builder()
                                .user(author)
                                .amount(5)
                                .description("추천 받음 (비추천 전환)")
                                .build());
                    }
                }
            }
        } else {
            // 새로 추천/비추천
            PostLike newLike = PostLike.builder()
                    .user(voter)
                    .post(post)
                    .isDislike(isDislike)
                    .build();
            postLikeRepository.save(newLike);
            if (isDislike) {
                post.increaseDislikeCount();
            } else {
                post.increaseLikeCount();
                // 새로 추천 시 포인트 차감 및 가산 (본인 글 제외)
                if (!isOwnPost) {
                    voter.addPoints(-1);
                    userRepository.save(voter);
                    pointHistoryRepository.save(PointHistory.builder()
                            .user(voter)
                            .amount(-1)
                            .description("추천 시도")
                            .build());

                    author.addPoints(5);
                    userRepository.save(author);
                    pointHistoryRepository.save(PointHistory.builder()
                            .user(author)
                            .amount(5)
                            .description("추천 받음")
                            .build());
                }
            }
        }
    }

    @Transactional
    public Long createComment(Long postId, CommentRequestDto requestDto, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid post ID"));
        
        User persistentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        Comment comment = Comment.builder()
                .post(post)
                .user(persistentUser)
                .content(requestDto.getContent())
                .build();
        
        Long commentId = commentRepository.save(comment).getId();

        // 댓글 작성 포인트 (+30 점) 지급
        persistentUser.addPoints(30);
        userRepository.save(persistentUser);
        pointHistoryRepository.save(PointHistory.builder()
                .user(persistentUser)
                .amount(30)
                .description("댓글 작성")
                .build());

        return commentId;
    }

    @Transactional
    public void deleteComment(Long commentId, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid comment ID"));
        
        if (!comment.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Only the comment author can delete it");
        }
        
        commentRepository.delete(comment);
    }

    @Transactional
    public void updateComment(Long commentId, CommentRequestDto requestDto, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid comment ID"));
        
        if (!comment.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("Only the comment author can modify it");
        }
        
        comment.setContent(requestDto.getContent());
    }
}
