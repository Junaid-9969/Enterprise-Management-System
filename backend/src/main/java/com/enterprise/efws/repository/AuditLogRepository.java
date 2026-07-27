package com.enterprise.efws.repository;

import com.enterprise.efws.entity.AuditLog;
import com.enterprise.efws.enums.AuditAction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    Page<AuditLog> findByPerformedById(Long userId, Pageable pageable);

    Page<AuditLog> findByEntityTypeAndEntityId(String entityType, Long entityId, Pageable pageable);

    List<AuditLog> findByActionAndPerformedAtBetween(AuditAction action, LocalDateTime start, LocalDateTime end);

    Page<AuditLog> findByPerformedAtBetween(LocalDateTime start, LocalDateTime end, Pageable pageable);
}
