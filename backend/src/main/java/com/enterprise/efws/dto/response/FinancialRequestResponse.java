package com.enterprise.efws.dto.response;

import com.enterprise.efws.enums.Priority;
import com.enterprise.efws.enums.RequestStatus;
import com.enterprise.efws.enums.RequestType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialRequestResponse {
    private Long id;
    private String referenceNumber;
    private String title;
    private String description;
    private RequestType requestType;
    private RequestStatus status;
    private Priority priority;
    private BigDecimal amount;
    private String currency;
    private String category;
    private String vendorName;
    private LocalDate paymentDueDate;
    private LocalDate expenseDate;
    private Boolean isHighValue;
    private String departmentHeadComment;
    private LocalDateTime departmentHeadReviewedAt;
    private String financeManagerComment;
    private LocalDateTime financeManagerReviewedAt;
    private String rejectionReason;
    private Long requesterId;
    private String requesterName;
    private String requesterEmail;
    private Long departmentId;
    private String departmentName;
    private String departmentHeadReviewerName;
    private String financeManagerReviewerName;
    private List<DocumentResponse> documents;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
