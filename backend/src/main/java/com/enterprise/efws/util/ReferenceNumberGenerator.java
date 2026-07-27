package com.enterprise.efws.util;

import com.enterprise.efws.enums.RequestType;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class ReferenceNumberGenerator {

    private static final AtomicInteger counter = new AtomicInteger(1);
    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMdd");

    public String generate(RequestType requestType) {
        String prefix = switch (requestType) {
            case EXPENSE -> "EXP";
            case PAYMENT -> "PAY";
            case BUDGET -> "BUD";
        };
        String date = LocalDateTime.now().format(formatter);
        String seq = String.format("%05d", counter.getAndIncrement() % 99999 + 1);
        return prefix + "-" + date + "-" + seq;
    }

    public String generateEmployeeId() {
        return "EMP-" + String.format("%06d", (int)(Math.random() * 999999 + 1));
    }

    public String generatePasswordResetToken() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 32);
    }
}
