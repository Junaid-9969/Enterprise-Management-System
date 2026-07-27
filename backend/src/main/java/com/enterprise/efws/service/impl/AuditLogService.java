package com.enterprise.efws.service.impl;

import com.enterprise.efws.dto.response.AuditLogResponse;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.entity.AuditLog;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.enums.AuditAction;
import com.enterprise.efws.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(AuditAction action, String entityType, Long entityId,
                    String description, String ipAddress, User performedBy) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .action(action)
                    .entityType(entityType)
                    .entityId(entityId)
                    .description(description)
                    .ipAddress(ipAddress)
                    .performedBy(performedBy)
                    .build();
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            log.error("Failed to save audit log: {}", e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public PagedResponse<AuditLogResponse> getAll(Pageable pageable) {
        Page<AuditLog> page = auditLogRepository.findAll(pageable);
        Page<AuditLogResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<AuditLogResponse> getByUser(Long userId, Pageable pageable) {
        Page<AuditLog> page = auditLogRepository.findByPerformedById(userId, pageable);
        Page<AuditLogResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    private AuditLogResponse mapToResponse(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .description(log.getDescription())
                .ipAddress(log.getIpAddress())
                .performedAt(log.getPerformedAt())
                .performedById(log.getPerformedBy() != null ? log.getPerformedBy().getId() : null)
                .performedByName(log.getPerformedBy() != null ? log.getPerformedBy().getFullName() : "SYSTEM")
                .performedByEmail(log.getPerformedBy() != null ? log.getPerformedBy().getEmail() : null)
                .build();
    }
}
