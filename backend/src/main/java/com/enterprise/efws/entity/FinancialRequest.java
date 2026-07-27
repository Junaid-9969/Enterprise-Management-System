package com.enterprise.efws.entity;

import com.enterprise.efws.enums.Priority;
import com.enterprise.efws.enums.RequestStatus;
import com.enterprise.efws.enums.RequestType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "financial_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialRequest extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_number", nullable = false, unique = true, length = 30)
    private String referenceNumber;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "description", nullable = false, length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "request_type", nullable = false)
    private RequestType requestType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private RequestStatus status = RequestStatus.PENDING_DEPARTMENT_HEAD;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Column(name = "amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "currency", length = 3)
    @Builder.Default
    private String currency = "USD";

    @Column(name = "category", length = 100)
    private String category;

    @Column(name = "vendor_name", length = 200)
    private String vendorName;

    @Column(name = "payment_due_date")
    private LocalDate paymentDueDate;

    @Column(name = "expense_date")
    private LocalDate expenseDate;

    @Column(name = "department_head_comment", length = 1000)
    private String departmentHeadComment;

    @Column(name = "department_head_reviewed_at")
    private LocalDateTime departmentHeadReviewedAt;

    @Column(name = "finance_manager_comment", length = 1000)
    private String financeManagerComment;

    @Column(name = "finance_manager_reviewed_at")
    private LocalDateTime financeManagerReviewedAt;

    @Column(name = "rejection_reason", length = 1000)
    private String rejectionReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private User requester;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_head_id")
    private User departmentHeadReviewer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "finance_manager_id")
    private User financeManagerReviewer;

    @OneToMany(mappedBy = "request", cascade = CascadeType.ALL, fetch = FetchType.LAZY, orphanRemoval = true)
    @Builder.Default
    private List<Document> documents = new ArrayList<>();

    @Column(name = "is_high_value")
    @Builder.Default
    private Boolean isHighValue = false;

    private static final BigDecimal HIGH_VALUE_THRESHOLD = new BigDecimal("10000");

    @PrePersist
    @PreUpdate
    private void checkHighValue() {
        this.isHighValue = amount != null && amount.compareTo(HIGH_VALUE_THRESHOLD) >= 0;
    }
}
