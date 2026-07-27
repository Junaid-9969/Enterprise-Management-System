package com.enterprise.efws.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {

    // Common
    private long totalRequests;
    private long pendingRequests;
    private long approvedRequests;
    private long rejectedRequests;
    private BigDecimal totalAmount;
    private BigDecimal approvedAmount;

    // Admin
    private long totalUsers;
    private long activeUsers;
    private long totalDepartments;
    private long activeDepartments;

    // Finance
    private long pendingFinanceApprovals;
    private BigDecimal monthlyDisbursement;
    private BigDecimal budgetUtilization;

    // Department Head
    private long pendingDeptApprovals;
    private BigDecimal departmentBudget;
    private BigDecimal departmentSpent;
    private BigDecimal departmentRemaining;

    // Charts
    private List<Map<String, Object>> monthlySpendingChart;
    private List<Map<String, Object>> departmentSpendingChart;
    private List<Map<String, Object>> requestStatusChart;
    private List<Map<String, Object>> requestTypeChart;

    // Recent items
    private List<FinancialRequestResponse> recentRequests;
}
