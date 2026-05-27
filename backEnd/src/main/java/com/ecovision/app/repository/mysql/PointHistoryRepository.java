package com.ecovision.app.repository.mysql;

import com.ecovision.app.entity.mysql.PointHistory;
import com.ecovision.app.entity.mysql.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface PointHistoryRepository extends JpaRepository<PointHistory, Long> {
    Page<PointHistory> findAllByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    boolean existsByUserAndDescriptionAndCreatedAtGreaterThanEqual(User user, String description, LocalDateTime startOfDay);
}
