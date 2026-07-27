package com.enterprise.efws.controller;

import com.enterprise.efws.dto.response.ApiResponse;
import com.enterprise.efws.dto.response.AuditLogResponse;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.service.impl.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/audit-logs")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Audit Logs", description = "System audit log management (Admin only)")
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping
    @Operation(summary = "Get all audit logs")
    public ResponseEntity<ApiResponse<PagedResponse<AuditLogResponse>>> getAllLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<AuditLogResponse> response = auditLogService.getAll(
                PageRequest.of(page, size, Sort.by("performedAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(response, "Audit logs fetched"));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Get audit logs by user")
    public ResponseEntity<ApiResponse<PagedResponse<AuditLogResponse>>> getLogsByUser(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<AuditLogResponse> response = auditLogService.getByUser(userId,
                PageRequest.of(page, size, Sort.by("performedAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(response, "User audit logs fetched"));
    }
}
