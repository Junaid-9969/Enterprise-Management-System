package com.enterprise.efws.controller;

import com.enterprise.efws.dto.request.ApprovalRequest;
import com.enterprise.efws.dto.request.FinancialRequestDto;
import com.enterprise.efws.dto.response.ApiResponse;
import com.enterprise.efws.dto.response.FinancialRequestResponse;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.service.impl.FinancialRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/requests")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Financial Requests", description = "Expense, Payment and Budget Request Management")
public class FinancialRequestController {

    private final FinancialRequestService requestService;

    @PostMapping
    @Operation(summary = "Submit a new financial request")
    public ResponseEntity<ApiResponse<FinancialRequestResponse>> createRequest(
            @Valid @RequestBody FinancialRequestDto dto,
            @AuthenticationPrincipal User currentUser) {
        FinancialRequestResponse response = requestService.createRequest(dto, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Request submitted successfully"));
    }

    @GetMapping("/my-requests")
    @Operation(summary = "Get current user's own requests")
    public ResponseEntity<ApiResponse<PagedResponse<FinancialRequestResponse>>> getMyRequests(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PagedResponse<FinancialRequestResponse> response = requestService.getMyRequests(
                currentUser.getId(), PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(response, "Requests fetched"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a specific request by ID")
    public ResponseEntity<ApiResponse<FinancialRequestResponse>> getRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(requestService.getRequestById(id), "Request fetched"));
    }

    @GetMapping("/pending-department-head")
    @PreAuthorize("hasAnyRole('DEPARTMENT_HEAD', 'ADMIN')")
    @Operation(summary = "Get requests pending department head approval")
    public ResponseEntity<ApiResponse<PagedResponse<FinancialRequestResponse>>> getPendingForDeptHead(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PagedResponse<FinancialRequestResponse> response = requestService.getPendingForDepartmentHead(
                PageRequest.of(page, size, Sort.by("createdAt").ascending()));
        return ResponseEntity.ok(ApiResponse.success(response, "Pending department head requests fetched"));
    }

    @GetMapping("/pending-finance")
    @PreAuthorize("hasAnyRole('FINANCE_MANAGER', 'ADMIN')")
    @Operation(summary = "Get requests pending finance manager approval")
    public ResponseEntity<ApiResponse<PagedResponse<FinancialRequestResponse>>> getPendingForFinance(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PagedResponse<FinancialRequestResponse> response = requestService.getPendingForFinanceManager(
                PageRequest.of(page, size, Sort.by("createdAt").ascending()));
        return ResponseEntity.ok(ApiResponse.success(response, "Pending finance requests fetched"));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'FINANCE_MANAGER')")
    @Operation(summary = "Get all requests (Admin/Finance)")
    public ResponseEntity<ApiResponse<PagedResponse<FinancialRequestResponse>>> getAllRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PagedResponse<FinancialRequestResponse> response = requestService.getAllRequests(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(response, "All requests fetched"));
    }

    @PostMapping("/{id}/review/department-head")
    @PreAuthorize("hasAnyRole('DEPARTMENT_HEAD', 'ADMIN')")
    @Operation(summary = "Department Head approves or rejects a request")
    public ResponseEntity<ApiResponse<FinancialRequestResponse>> reviewByDepartmentHead(
            @PathVariable Long id,
            @Valid @RequestBody ApprovalRequest approval,
            @AuthenticationPrincipal User currentUser) {
        FinancialRequestResponse response = requestService.reviewByDepartmentHead(id, approval, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response,
                approval.isApproved() ? "Request approved and forwarded to Finance" : "Request rejected"));
    }

    @PostMapping("/{id}/review/finance")
    @PreAuthorize("hasAnyRole('FINANCE_MANAGER', 'ADMIN')")
    @Operation(summary = "Finance Manager approves or rejects a request")
    public ResponseEntity<ApiResponse<FinancialRequestResponse>> reviewByFinanceManager(
            @PathVariable Long id,
            @Valid @RequestBody ApprovalRequest approval,
            @AuthenticationPrincipal User currentUser) {
        FinancialRequestResponse response = requestService.reviewByFinanceManager(id, approval, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response,
                approval.isApproved() ? "Request fully approved" : "Request rejected by finance"));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Cancel a request (Requester or Admin)")
    public ResponseEntity<ApiResponse<FinancialRequestResponse>> cancelRequest(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        FinancialRequestResponse response = requestService.cancelRequest(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Request cancelled successfully"));
    }
}
