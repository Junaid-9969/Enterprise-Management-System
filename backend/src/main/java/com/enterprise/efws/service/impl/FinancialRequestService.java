package com.enterprise.efws.service.impl;

import com.enterprise.efws.dto.request.ApprovalRequest;
import com.enterprise.efws.dto.request.FinancialRequestDto;
import com.enterprise.efws.dto.response.DocumentResponse;
import com.enterprise.efws.dto.response.FinancialRequestResponse;
import com.enterprise.efws.dto.response.PagedResponse;
import com.enterprise.efws.entity.Department;
import com.enterprise.efws.entity.FinancialRequest;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.enums.*;
import com.enterprise.efws.exception.BusinessException;
import com.enterprise.efws.exception.ResourceNotFoundException;
import com.enterprise.efws.exception.UnauthorizedException;
import com.enterprise.efws.repository.FinancialRequestRepository;
import com.enterprise.efws.util.ReferenceNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class FinancialRequestService {

    private final FinancialRequestRepository requestRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;
    private final ReferenceNumberGenerator referenceNumberGenerator;

    public FinancialRequestResponse createRequest(FinancialRequestDto dto, User requester) {
        Department department = requester.getDepartment();
        if (department == null) {
            throw new BusinessException("You must be assigned to a department to submit requests.");
        }

        FinancialRequest request = FinancialRequest.builder()
                .referenceNumber(referenceNumberGenerator.generate(dto.getRequestType()))
                .title(dto.getTitle())
                .description(dto.getDescription())
                .requestType(dto.getRequestType())
                .status(RequestStatus.PENDING_DEPARTMENT_HEAD)
                .priority(dto.getPriority() != null ? dto.getPriority() : Priority.MEDIUM)
                .amount(dto.getAmount())
                .currency(dto.getCurrency() != null ? dto.getCurrency() : "USD")
                .category(dto.getCategory())
                .vendorName(dto.getVendorName())
                .paymentDueDate(dto.getPaymentDueDate())
                .expenseDate(dto.getExpenseDate())
                .requester(requester)
                .department(department)
                .build();

        FinancialRequest saved = requestRepository.save(request);

        auditLogService.log(AuditAction.CREATE_REQUEST, "FinancialRequest", saved.getId(),
                "Request created: " + saved.getReferenceNumber() + " for $" + saved.getAmount(),
                null, requester);

        notificationService.send(requester,
                "Request Submitted Successfully",
                "Your request " + saved.getReferenceNumber() + " has been submitted and is pending department head approval.",
                NotificationType.REQUEST_SUBMITTED, saved.getId(), "FinancialRequest");

        log.info("Financial request created: {} by {}", saved.getReferenceNumber(), requester.getEmail());
        return mapToResponse(saved);
    }

    @Transactional
    public FinancialRequestResponse reviewByDepartmentHead(Long requestId, ApprovalRequest approval, User reviewer) {
        FinancialRequest request = getRequestOrThrow(requestId);

        if (request.getStatus() != RequestStatus.PENDING_DEPARTMENT_HEAD) {
            throw new BusinessException("Request is not pending department head review. Current status: " + request.getStatus());
        }

        if (!reviewer.getRole().equals(Role.DEPARTMENT_HEAD) && !reviewer.getRole().equals(Role.ADMIN)) {
            throw new UnauthorizedException("Only Department Heads can perform this action.");
        }

        request.setDepartmentHeadReviewer(reviewer);
        request.setDepartmentHeadReviewedAt(LocalDateTime.now());
        request.setDepartmentHeadComment(approval.getComment());

        if (approval.isApproved()) {
            request.setStatus(RequestStatus.PENDING_FINANCE_MANAGER);
            notificationService.send(request.getRequester(),
                    "Request Approved by Department Head",
                    "Your request " + request.getReferenceNumber() + " has been approved by Department Head and is now pending Finance Manager review.",
                    NotificationType.REQUEST_APPROVED, request.getId(), "FinancialRequest");
        } else {
            request.setStatus(RequestStatus.REJECTED);
            request.setRejectionReason(approval.getRejectionReason());
            notificationService.send(request.getRequester(),
                    "Request Rejected by Department Head",
                    "Your request " + request.getReferenceNumber() + " has been rejected. Reason: " + approval.getRejectionReason(),
                    NotificationType.REQUEST_REJECTED, request.getId(), "FinancialRequest");
        }

        FinancialRequest saved = requestRepository.save(request);

        auditLogService.log(
                approval.isApproved() ? AuditAction.APPROVE_REQUEST : AuditAction.REJECT_REQUEST,
                "FinancialRequest", saved.getId(),
                (approval.isApproved() ? "Approved" : "Rejected") + " by Department Head: " + reviewer.getEmail(),
                null, reviewer);

        return mapToResponse(saved);
    }

    @Transactional
    public FinancialRequestResponse reviewByFinanceManager(Long requestId, ApprovalRequest approval, User reviewer) {
        FinancialRequest request = getRequestOrThrow(requestId);

        if (request.getStatus() != RequestStatus.PENDING_FINANCE_MANAGER) {
            throw new BusinessException("Request is not pending finance manager review. Current status: " + request.getStatus());
        }

        if (!reviewer.getRole().equals(Role.FINANCE_MANAGER) && !reviewer.getRole().equals(Role.ADMIN)) {
            throw new UnauthorizedException("Only Finance Managers can perform this action.");
        }

        request.setFinanceManagerReviewer(reviewer);
        request.setFinanceManagerReviewedAt(LocalDateTime.now());
        request.setFinanceManagerComment(approval.getComment());

        if (approval.isApproved()) {
            request.setStatus(RequestStatus.APPROVED);
            // Update department spending
            Department dept = request.getDepartment();
            if (dept != null) {
                dept.setSpentBudget(dept.getSpentBudget().add(request.getAmount()));
            }
            notificationService.send(request.getRequester(),
                    "Request Fully Approved",
                    "Your request " + request.getReferenceNumber() + " for $" + request.getAmount() + " has been fully approved.",
                    NotificationType.REQUEST_APPROVED, request.getId(), "FinancialRequest");
        } else {
            request.setStatus(RequestStatus.REJECTED);
            request.setRejectionReason(approval.getRejectionReason());
            notificationService.send(request.getRequester(),
                    "Request Rejected by Finance Manager",
                    "Your request " + request.getReferenceNumber() + " has been rejected by Finance. Reason: " + approval.getRejectionReason(),
                    NotificationType.REQUEST_REJECTED, request.getId(), "FinancialRequest");
        }

        FinancialRequest saved = requestRepository.save(request);

        auditLogService.log(
                approval.isApproved() ? AuditAction.APPROVE_REQUEST : AuditAction.REJECT_REQUEST,
                "FinancialRequest", saved.getId(),
                (approval.isApproved() ? "Approved" : "Rejected") + " by Finance Manager: " + reviewer.getEmail(),
                null, reviewer);

        return mapToResponse(saved);
    }

    @Transactional
    public FinancialRequestResponse cancelRequest(Long requestId, User requester) {
        FinancialRequest request = getRequestOrThrow(requestId);

        if (!request.getRequester().getId().equals(requester.getId()) && !requester.getRole().equals(Role.ADMIN)) {
            throw new UnauthorizedException("You can only cancel your own requests.");
        }

        if (request.getStatus() == RequestStatus.APPROVED) {
            throw new BusinessException("Cannot cancel an already approved request.");
        }

        request.setStatus(RequestStatus.CANCELLED);
        FinancialRequest saved = requestRepository.save(request);

        auditLogService.log(AuditAction.CANCEL_REQUEST, "FinancialRequest", saved.getId(),
                "Request cancelled: " + saved.getReferenceNumber(), null, requester);

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<FinancialRequestResponse> getMyRequests(Long userId, Pageable pageable) {
        Page<FinancialRequest> page = requestRepository.findByRequesterId(userId, pageable);
        Page<FinancialRequestResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<FinancialRequestResponse> getPendingForDepartmentHead(Pageable pageable) {
        Page<FinancialRequest> page = requestRepository.findByStatus(RequestStatus.PENDING_DEPARTMENT_HEAD, pageable);
        Page<FinancialRequestResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<FinancialRequestResponse> getPendingForFinanceManager(Pageable pageable) {
        Page<FinancialRequest> page = requestRepository.findByStatus(RequestStatus.PENDING_FINANCE_MANAGER, pageable);
        Page<FinancialRequestResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public PagedResponse<FinancialRequestResponse> getAllRequests(Pageable pageable) {
        Page<FinancialRequest> page = requestRepository.findAll(pageable);
        Page<FinancialRequestResponse> responsePage = page.map(this::mapToResponse);
        return PagedResponse.of(responsePage);
    }

    @Transactional(readOnly = true)
    public FinancialRequestResponse getRequestById(Long id) {
        return mapToResponse(getRequestOrThrow(id));
    }

    private FinancialRequest getRequestOrThrow(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FinancialRequest", "id", id));
    }

    public FinancialRequestResponse mapToResponse(FinancialRequest r) {
        List<DocumentResponse> docs = r.getDocuments() != null
                ? r.getDocuments().stream().map(d -> DocumentResponse.builder()
                        .id(d.getId()).fileName(d.getFileName())
                        .originalName(d.getOriginalName()).fileType(d.getFileType())
                        .fileSize(d.getFileSize()).createdAt(d.getCreatedAt()).build())
                        .collect(Collectors.toList())
                : List.of();

        return FinancialRequestResponse.builder()
                .id(r.getId())
                .referenceNumber(r.getReferenceNumber())
                .title(r.getTitle())
                .description(r.getDescription())
                .requestType(r.getRequestType())
                .status(r.getStatus())
                .priority(r.getPriority())
                .amount(r.getAmount())
                .currency(r.getCurrency())
                .category(r.getCategory())
                .vendorName(r.getVendorName())
                .paymentDueDate(r.getPaymentDueDate())
                .expenseDate(r.getExpenseDate())
                .isHighValue(r.getIsHighValue())
                .departmentHeadComment(r.getDepartmentHeadComment())
                .departmentHeadReviewedAt(r.getDepartmentHeadReviewedAt())
                .financeManagerComment(r.getFinanceManagerComment())
                .financeManagerReviewedAt(r.getFinanceManagerReviewedAt())
                .rejectionReason(r.getRejectionReason())
                .requesterId(r.getRequester().getId())
                .requesterName(r.getRequester().getFullName())
                .requesterEmail(r.getRequester().getEmail())
                .departmentId(r.getDepartment() != null ? r.getDepartment().getId() : null)
                .departmentName(r.getDepartment() != null ? r.getDepartment().getName() : null)
                .departmentHeadReviewerName(r.getDepartmentHeadReviewer() != null ? r.getDepartmentHeadReviewer().getFullName() : null)
                .financeManagerReviewerName(r.getFinanceManagerReviewer() != null ? r.getFinanceManagerReviewer().getFullName() : null)
                .documents(docs)
                .createdAt(r.getCreatedAt())
                .updatedAt(r.getUpdatedAt())
                .build();
    }
}
