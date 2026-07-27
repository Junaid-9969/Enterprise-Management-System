package com.enterprise.efws.controller;

import com.enterprise.efws.dto.request.DepartmentRequest;
import com.enterprise.efws.dto.response.ApiResponse;
import com.enterprise.efws.dto.response.DepartmentResponse;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.service.impl.DepartmentService;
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

import java.util.List;

@RestController
@RequestMapping("/departments")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Department Management", description = "Manage company departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    @GetMapping
    @Operation(summary = "Get all departments (paginated)")
    public ResponseEntity<ApiResponse<PagedResponse<DepartmentResponse>>> getAllDepartments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PagedResponse<DepartmentResponse> response = departmentService.getAllDepartments(
                PageRequest.of(page, size, Sort.by("name").ascending()));
        return ResponseEntity.ok(ApiResponse.success(response, "Departments fetched"));
    }

    @GetMapping("/active")
    @Operation(summary = "Get all active departments (list)")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getActiveDepartments() {
        return ResponseEntity.ok(ApiResponse.success(
                departmentService.getAllActiveDepartments(), "Active departments fetched"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get department by ID")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getDepartmentById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getDepartmentById(id), "Department fetched"));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new department (Admin only)")
    public ResponseEntity<ApiResponse<DepartmentResponse>> createDepartment(
            @Valid @RequestBody DepartmentRequest request,
            @AuthenticationPrincipal User currentUser) {
        DepartmentResponse response = departmentService.createDepartment(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Department created successfully"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update department (Admin only)")
    public ResponseEntity<ApiResponse<DepartmentResponse>> updateDepartment(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequest request,
            @AuthenticationPrincipal User currentUser) {
        DepartmentResponse response = departmentService.updateDepartment(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response, "Department updated successfully"));
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Toggle department active status (Admin only)")
    public ResponseEntity<ApiResponse<Void>> toggleStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        departmentService.toggleDepartmentStatus(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Department status updated"));
    }
}
