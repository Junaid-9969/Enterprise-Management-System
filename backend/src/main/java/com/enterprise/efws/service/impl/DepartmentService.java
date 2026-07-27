package com.enterprise.efws.service.impl;

import com.enterprise.efws.dto.request.DepartmentRequest;
import com.enterprise.efws.dto.response.DepartmentResponse;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.entity.Department;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.enums.AuditAction;
import com.enterprise.efws.exception.BusinessException;
import com.enterprise.efws.exception.ResourceNotFoundException;
import com.enterprise.efws.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PagedResponse<DepartmentResponse> getAllDepartments(Pageable pageable) {
        Page<Department> page = departmentRepository.findAll(pageable);
        Page<DepartmentResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllActiveDepartments() {
        return departmentRepository.findAllActive()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        return mapToResponse(dept);
    }

    public DepartmentResponse createDepartment(DepartmentRequest request, User currentUser) {
        if (departmentRepository.existsByCode(request.getCode())) {
            throw new BusinessException("Department code already exists: " + request.getCode());
        }
        if (departmentRepository.existsByName(request.getName())) {
            throw new BusinessException("Department name already exists: " + request.getName());
        }

        Department dept = Department.builder()
                .name(request.getName())
                .code(request.getCode().toUpperCase())
                .description(request.getDescription())
                .annualBudget(request.getAnnualBudget() != null ? request.getAnnualBudget() : BigDecimal.ZERO)
                .spentBudget(BigDecimal.ZERO)
                .isActive(true)
                .build();

        Department saved = departmentRepository.save(dept);
        auditLogService.log(AuditAction.CREATE_DEPARTMENT, "Department", saved.getId(),
                "Created department: " + saved.getName(), null, currentUser);

        return mapToResponse(saved);
    }

    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request, User currentUser) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));

        if (!dept.getCode().equals(request.getCode()) && departmentRepository.existsByCode(request.getCode())) {
            throw new BusinessException("Department code already exists: " + request.getCode());
        }

        dept.setName(request.getName());
        dept.setCode(request.getCode().toUpperCase());
        dept.setDescription(request.getDescription());
        if (request.getAnnualBudget() != null) dept.setAnnualBudget(request.getAnnualBudget());

        Department saved = departmentRepository.save(dept);
        auditLogService.log(AuditAction.UPDATE_DEPARTMENT, "Department", saved.getId(),
                "Updated department: " + saved.getName(), null, currentUser);

        return mapToResponse(saved);
    }

    public void toggleDepartmentStatus(Long id, User currentUser) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        dept.setIsActive(!dept.getIsActive());
        departmentRepository.save(dept);
        auditLogService.log(AuditAction.UPDATE_DEPARTMENT, "Department", dept.getId(),
                "Department status toggled to: " + dept.getIsActive(), null, currentUser);
    }

    public DepartmentResponse mapToResponse(Department dept) {
        return DepartmentResponse.builder()
                .id(dept.getId())
                .name(dept.getName())
                .code(dept.getCode())
                .description(dept.getDescription())
                .annualBudget(dept.getAnnualBudget())
                .spentBudget(dept.getSpentBudget())
                .remainingBudget(dept.getRemainingBudget())
                .isActive(dept.getIsActive())
                .employeeCount(dept.getUsers() != null ? dept.getUsers().size() : 0)
                .createdAt(dept.getCreatedAt())
                .build();
    }
}
