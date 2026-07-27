package com.enterprise.efws.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class DepartmentRequest {

    @NotBlank(message = "Department name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Department code is required")
    @Size(min = 2, max = 20, message = "Code must be between 2 and 20 characters")
    @Pattern(regexp = "^[A-Z0-9_]+$", message = "Code must be uppercase letters, numbers, or underscores")
    private String code;

    @Size(max = 500)
    private String description;

    @DecimalMin(value = "0", message = "Budget cannot be negative")
    private BigDecimal annualBudget;
}
