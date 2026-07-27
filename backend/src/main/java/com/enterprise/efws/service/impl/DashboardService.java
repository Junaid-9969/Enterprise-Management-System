package com.enterprise.efws.service.impl;

import com.enterprise.efws.dto.response.DashboardStatsResponse;
import com.enterprise.efws.dto.response.FinancialRequestResponse;
import com.enterprise.efws.entity.User;
import com.enterprise.efws.enums.RequestStatus;
import com.enterprise.efws.repository.DepartmentRepository;
import com.enterprise.efws.repository.FinancialRequestRepository;
import com.enterprise.efws.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class DashboardService {

    private final FinancialRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final FinancialRequestService requestService;

    public DashboardStatsResponse getEmployeeDashboard(User user) {
        long total = requestRepository.countByRequesterId(user.getId());
        long pending = requestRepository.countByRequesterIdAndStatus(user.getId(), RequestStatus.PENDING_DEPARTMENT_HEAD)
                     + requestRepository.countByRequesterIdAndStatus(user.getId(), RequestStatus.PENDING_FINANCE_MANAGER);
        long approved = requestRepository.countByRequesterIdAndStatus(user.getId(), RequestStatus.APPROVED);
        long rejected = requestRepository.countByRequesterIdAndStatus(user.getId(), RequestStatus.REJECTED);
        BigDecimal approvedAmount = requestRepository.sumApprovedAmountByUser(user.getId());

        List<FinancialRequestResponse> recent = requestRepository
                .findByRequesterId(user.getId(), PageRequest.of(0, 5))
                .getContent().stream().map(requestService::mapToResponse).collect(Collectors.toList());

        return DashboardStatsResponse.builder()
                .totalRequests(total)
                .pendingRequests(pending)
                .approvedRequests(approved)
                .rejectedRequests(rejected)
                .approvedAmount(approvedAmount != null ? approvedAmount : BigDecimal.ZERO)
                .recentRequests(recent)
                .monthlySpendingChart(getMonthlySpendingChart())
                .requestStatusChart(getStatusChart())
                .build();
    }

    public DashboardStatsResponse getFinanceDashboard() {
        long pendingFinance = requestRepository.countByStatus(RequestStatus.PENDING_FINANCE_MANAGER);
        long totalApproved = requestRepository.countByStatus(RequestStatus.APPROVED);
        long totalRejected = requestRepository.countByStatus(RequestStatus.REJECTED);

        List<FinancialRequestResponse> recent = requestRepository
                .findByStatus(RequestStatus.PENDING_FINANCE_MANAGER, PageRequest.of(0, 5))
                .getContent().stream().map(requestService::mapToResponse).collect(Collectors.toList());

        return DashboardStatsResponse.builder()
                .pendingRequests(pendingFinance)
                .pendingFinanceApprovals(pendingFinance)
                .approvedRequests(totalApproved)
                .rejectedRequests(totalRejected)
                .recentRequests(recent)
                .monthlySpendingChart(getMonthlySpendingChart())
                .departmentSpendingChart(getDepartmentSpendingChart())
                .requestStatusChart(getStatusChart())
                .requestTypeChart(getTypeChart())
                .build();
    }

    public DashboardStatsResponse getDepartmentHeadDashboard(User user) {
        Long deptId = user.getDepartment() != null ? user.getDepartment().getId() : null;

        long pendingDept = requestRepository.countByStatus(RequestStatus.PENDING_DEPARTMENT_HEAD);

        BigDecimal deptBudget = BigDecimal.ZERO;
        BigDecimal deptSpent = BigDecimal.ZERO;
        if (deptId != null) {
            deptSpent = requestRepository.sumApprovedAmountByDepartment(deptId);
            if (user.getDepartment().getAnnualBudget() != null) {
                deptBudget = user.getDepartment().getAnnualBudget();
            }
        }

        List<FinancialRequestResponse> recent = requestRepository
                .findByStatus(RequestStatus.PENDING_DEPARTMENT_HEAD, PageRequest.of(0, 5))
                .getContent().stream().map(requestService::mapToResponse).collect(Collectors.toList());

        return DashboardStatsResponse.builder()
                .pendingDeptApprovals(pendingDept)
                .pendingRequests(pendingDept)
                .departmentBudget(deptBudget)
                .departmentSpent(deptSpent != null ? deptSpent : BigDecimal.ZERO)
                .departmentRemaining(deptBudget.subtract(deptSpent != null ? deptSpent : BigDecimal.ZERO))
                .recentRequests(recent)
                .monthlySpendingChart(getMonthlySpendingChart())
                .requestStatusChart(getStatusChart())
                .build();
    }

    public DashboardStatsResponse getAdminDashboard() {
        long totalUsers = userRepository.countActiveUsers();
        long totalDepts = departmentRepository.count();
        long activeDepts = departmentRepository.findByIsActive(true).size();
        long pendingAll = requestRepository.countByStatusIn(
                List.of(RequestStatus.PENDING_DEPARTMENT_HEAD, RequestStatus.PENDING_FINANCE_MANAGER));
        long totalApproved = requestRepository.countByStatus(RequestStatus.APPROVED);
        long totalRejected = requestRepository.countByStatus(RequestStatus.REJECTED);

        List<FinancialRequestResponse> recent = requestRepository
                .findAll(PageRequest.of(0, 5)).getContent()
                .stream().map(requestService::mapToResponse).collect(Collectors.toList());

        return DashboardStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalDepartments(totalDepts)
                .activeDepartments(activeDepts)
                .pendingRequests(pendingAll)
                .approvedRequests(totalApproved)
                .rejectedRequests(totalRejected)
                .recentRequests(recent)
                .monthlySpendingChart(getMonthlySpendingChart())
                .departmentSpendingChart(getDepartmentSpendingChart())
                .requestStatusChart(getStatusChart())
                .requestTypeChart(getTypeChart())
                .build();
    }

    private List<Map<String, Object>> getMonthlySpendingChart() {
        int year = Year.now().getValue();
        List<Object[]> data = requestRepository.getMonthlySpending(year);
        String[] months = {"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : data) {
            Map<String, Object> point = new HashMap<>();
            int month = ((Number) row[0]).intValue();
            point.put("month", months[month - 1]);
            point.put("amount", row[1]);
            result.add(point);
        }
        return result;
    }

    private List<Map<String, Object>> getDepartmentSpendingChart() {
        LocalDateTime start = LocalDateTime.now().minusMonths(12);
        LocalDateTime end = LocalDateTime.now();
        List<Object[]> data = requestRepository.getDepartmentSpendingSummary(start, end);
        return data.stream().map(row -> {
            Map<String, Object> point = new HashMap<>();
            point.put("department", row[0]);
            point.put("amount", row[1]);
            return point;
        }).collect(Collectors.toList());
    }

    private List<Map<String, Object>> getStatusChart() {
        LocalDateTime start = LocalDateTime.now().minusMonths(3);
        List<Object[]> data = requestRepository.getStatusDistribution(start, LocalDateTime.now());
        return data.stream().map(row -> {
            Map<String, Object> point = new HashMap<>();
            point.put("status", row[0].toString());
            point.put("count", row[1]);
            return point;
        }).collect(Collectors.toList());
    }

    private List<Map<String, Object>> getTypeChart() {
        LocalDateTime start = LocalDateTime.now().minusMonths(3);
        List<Object[]> data = requestRepository.getRequestTypeDistribution(start, LocalDateTime.now());
        return data.stream().map(row -> {
            Map<String, Object> point = new HashMap<>();
            point.put("type", row[0].toString());
            point.put("count", row[1]);
            return point;
        }).collect(Collectors.toList());
    }
}
