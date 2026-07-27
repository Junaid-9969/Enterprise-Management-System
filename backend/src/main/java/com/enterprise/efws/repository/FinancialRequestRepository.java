package com.enterprise.efws.repository;

import com.enterprise.efws.entity.FinancialRequest;
import com.enterprise.efws.enums.RequestStatus;
import com.enterprise.efws.enums.RequestType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FinancialRequestRepository extends JpaRepository<FinancialRequest, Long>,
        JpaSpecificationExecutor<FinancialRequest> {

    Optional<FinancialRequest> findByReferenceNumber(String referenceNumber);

    Page<FinancialRequest> findByRequesterId(Long requesterId, Pageable pageable);

    Page<FinancialRequest> findByRequesterIdAndStatus(Long requesterId, RequestStatus status, Pageable pageable);

    Page<FinancialRequest> findByDepartmentId(Long departmentId, Pageable pageable);

    Page<FinancialRequest> findByStatus(RequestStatus status, Pageable pageable);

    Page<FinancialRequest> findByStatusIn(List<RequestStatus> statuses, Pageable pageable);

    long countByRequesterId(Long requesterId);

    long countByRequesterIdAndStatus(Long requesterId, RequestStatus status);

    long countByStatus(RequestStatus status);

    long countByStatusIn(List<RequestStatus> statuses);

    @Query("SELECT SUM(r.amount) FROM FinancialRequest r WHERE r.requester.id = :userId AND r.status = 'APPROVED'")
    BigDecimal sumApprovedAmountByUser(@Param("userId") Long userId);

    @Query("SELECT SUM(r.amount) FROM FinancialRequest r WHERE r.department.id = :deptId AND r.status = 'APPROVED'")
    BigDecimal sumApprovedAmountByDepartment(@Param("deptId") Long deptId);

    @Query("SELECT r.department.name, SUM(r.amount) FROM FinancialRequest r " +
           "WHERE r.status = 'APPROVED' AND r.createdAt BETWEEN :start AND :end " +
           "GROUP BY r.department.name ORDER BY SUM(r.amount) DESC")
    List<Object[]> getDepartmentSpendingSummary(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT MONTH(r.createdAt), SUM(r.amount) FROM FinancialRequest r " +
           "WHERE r.status = 'APPROVED' AND YEAR(r.createdAt) = :year " +
           "GROUP BY MONTH(r.createdAt) ORDER BY MONTH(r.createdAt)")
    List<Object[]> getMonthlySpending(@Param("year") int year);

    @Query("SELECT r.requestType, COUNT(r) FROM FinancialRequest r " +
           "WHERE r.createdAt BETWEEN :start AND :end GROUP BY r.requestType")
    List<Object[]> getRequestTypeDistribution(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT r.status, COUNT(r) FROM FinancialRequest r " +
           "WHERE r.createdAt BETWEEN :start AND :end GROUP BY r.status")
    List<Object[]> getStatusDistribution(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT r FROM FinancialRequest r WHERE r.department.id = :deptId " +
           "AND r.status IN ('PENDING_DEPARTMENT_HEAD', 'PENDING_FINANCE_MANAGER') " +
           "ORDER BY r.createdAt DESC")
    List<FinancialRequest> findPendingByDepartment(@Param("deptId") Long deptId);

    List<FinancialRequest> findByDepartmentIdAndRequestType(Long departmentId, RequestType requestType);
}
