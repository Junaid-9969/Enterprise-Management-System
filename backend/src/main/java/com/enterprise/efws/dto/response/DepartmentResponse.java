package com.enterprise.efws.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentResponse {
    private Long id;
    private String name;
    private String code;
    private String description;
    private BigDecimal annualBudget;
    private BigDecimal spentBudget;
    private BigDecimal remainingBudget;
    private Boolean isActive;
    private int employeeCount;
    private LocalDateTime createdAt;
}
