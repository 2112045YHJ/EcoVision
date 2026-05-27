package com.ecovision.app.repository.mysql;

import com.ecovision.app.entity.mysql.Post;
import com.ecovision.app.entity.mysql.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long>, JpaSpecificationExecutor<Post> {
    
    // N+1 문제를 방지하기 위해 fetch join 사용 (countQuery 별도 지정으로 페이징 오류 방지)
    @Query(value = "SELECT p FROM Post p JOIN FETCH p.author ORDER BY p.createdAt DESC",
           countQuery = "SELECT COUNT(p) FROM Post p")
    Page<Post> findAllWithAuthor(Pageable pageable);

    @Query(value = "SELECT p FROM Post p JOIN FETCH p.author WHERE p.category = :category ORDER BY p.createdAt DESC",
           countQuery = "SELECT COUNT(p) FROM Post p WHERE p.category = :category")
    Page<Post> findAllByCategoryWithAuthor(@Param("category") Category category, Pageable pageable);

    List<Post> findAllByAuthorIdOrderByCreatedAtDesc(Long authorId);
}
