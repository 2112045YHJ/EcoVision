package com.ecovision.app.repository.mysql;

import com.ecovision.app.entity.mysql.Post;
import com.ecovision.app.entity.mysql.PostLike;
import com.ecovision.app.entity.mysql.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PostLikeRepository extends JpaRepository<PostLike, Long> {
    Optional<PostLike> findByUserAndPost(User user, Post post);
    Optional<PostLike> findByUserIdAndPostId(Long userId, Long postId);
}
