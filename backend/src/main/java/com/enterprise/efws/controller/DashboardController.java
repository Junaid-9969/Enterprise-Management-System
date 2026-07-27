package com.enterprise.efws.controller;

import com.enterprise.efws.dto.response.ApiResponse;
import com.enterprise.efws.dto.response.DashboardStatsResponse;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.service.impl.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Dashboard", description = "Role-based dashboard statistics and analytics")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/employee")
    @Operation(summary = "Employee dashboard stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getEmployeeDashboard(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getEmployeeDashboard(currentUser), "Dashboard data fetched"));
    }

    @GetMapping("/finance")
    @PreAuthorize("hasAnyRole('FINANCE_MANAGER', 'ADMIN')")
    @Operation(summary = "Finance Manager dashboard stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getFinanceDashboard() {
        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getFinanceDashboard(), "Finance dashboard fetched"));
    }

    @GetMapping("/department-head")
    @PreAuthorize("hasAnyRole('DEPARTMENT_HEAD', 'ADMIN')")
    @Operation(summary = "Department Head dashboard stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getDepartmentHeadDashboard(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getDepartmentHeadDashboard(currentUser), "Dept dashboard fetched"));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin dashboard stats")
    public ResponseEntity<ApiResponse<DashboardStatsResponse>> getAdminDashboard() {
        return ResponseEntity.ok(ApiResponse.success(
                dashboardService.getAdminDashboard(), "Admin dashboard fetched"));
    }
}
