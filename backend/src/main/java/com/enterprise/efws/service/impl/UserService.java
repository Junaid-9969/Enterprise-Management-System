package com.enterprise.efws.service.impl;

import com.enterprise.efws.dto.request.RegisterRequest;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.dto.response.UserResponse;
import com.enterprise.efws.entity.Department;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.enums.AuditAction;
import com.enterprise.efws.enums.Role;
import com.enterprise.efws.exception.BusinessException;
import com.enterprise.efws.exception.ResourceNotFoundException;
import com.enterprise.efws.repository.DepartmentRepository;
import com.enterprise.efws.repository.UserRepository;
import com.enterprise.efws.util.ReferenceNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final ReferenceNumberGenerator referenceNumberGenerator;

    @Transactional(readOnly = true)
    public PagedResponse<UserResponse> getAllUsers(Pageable pageable) {
        Page<User> page = userRepository.findAll(pageable);
        Page<UserResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return mapToResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return mapToResponse(user);
    }

    public UserResponse createUser(RegisterRequest request, User currentUser) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already registered: " + request.getEmail());
        }

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : Role.EMPLOYEE)
                .employeeId(referenceNumberGenerator.generateEmployeeId())
                .phone(request.getPhone())
                .department(department)
                .isActive(true)
                .isEmailVerified(true)
                .build();

        User saved = userRepository.save(user);
        auditLogService.log(AuditAction.CREATE_USER, "User", saved.getId(),
                "Created user: " + saved.getEmail(), null, currentUser);

        return mapToResponse(saved);
    }

    public UserResponse updateUser(Long id, RegisterRequest request, User currentUser) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        if (!user.getEmail().equals(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already in use: " + request.getEmail());
        }

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));
            user.setDepartment(dept);
        }

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        if (request.getRole() != null) user.setRole(request.getRole());
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User saved = userRepository.save(user);
        auditLogService.log(AuditAction.UPDATE_USER, "User", saved.getId(),
                "Updated user: " + saved.getEmail(), null, currentUser);

        return mapToResponse(saved);
    }

    public void toggleUserStatus(Long id, User currentUser) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        if (user.getId().equals(currentUser.getId())) {
            throw new BusinessException("Cannot deactivate your own account");
        }

        user.setIsActive(!user.getIsActive());
        userRepository.save(user);

        auditLogService.log(AuditAction.UPDATE_USER, "User", user.getId(),
                "User status toggled to: " + user.getIsActive(), null, currentUser);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getUsersByDepartment(Long departmentId) {
        return userRepository.findByDepartmentId(departmentId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getUsersByRole(Role role) {
        return userRepository.findByRole(role)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole())
                .employeeId(user.getEmployeeId())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .isActive(user.getIsActive())
                .isEmailVerified(user.getIsEmailVerified())
                .lastLoginAt(user.getLastLoginAt())
                .departmentId(user.getDepartment() != null ? user.getDepartment().getId() : null)
                .departmentName(user.getDepartment() != null ? user.getDepartment().getName() : null)
                .createdAt(user.getCreatedAt())
                .build();
    }
}
