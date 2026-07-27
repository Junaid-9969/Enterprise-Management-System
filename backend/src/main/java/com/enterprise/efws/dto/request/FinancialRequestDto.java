package com.enterprise.efws.dto.request;

import com.enterprise.efws.enums.Priority;
import com.enterprise.efws.enums.RequestType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class FinancialRequestDto {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5 and 200 characters")
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 2000, message = "Description must be between 10 and 2000 characters")
    private String description;

    @NotNull(message = "Request type is required")
    private RequestType requestType;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @DecimalMax(value = "9999999.99", message = "Amount exceeds maximum allowed")
    private BigDecimal amount;

    private String currency = "USD";

    @Size(max = 100)
    private String category;

    @Size(max = 200)
    private String vendorName;

    private Priority priority = Priority.MEDIUM;

    private LocalDate paymentDueDate;

    private LocalDate expenseDate;
}
