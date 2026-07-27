package com.enterprise.efws.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ApprovalRequest {

    @Size(max = 1000, message = "Comment cannot exceed 1000 characters")
    private String comment;

    private boolean approved;

    @Size(max = 1000)
    private String rejectionReason;
}
