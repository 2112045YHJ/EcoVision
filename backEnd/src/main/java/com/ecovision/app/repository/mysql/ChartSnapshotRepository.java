package com.ecovision.app.repository.mysql;

import com.ecovision.app.entity.mysql.ChartSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ChartSnapshotRepository extends JpaRepository<ChartSnapshot, UUID> {
}
