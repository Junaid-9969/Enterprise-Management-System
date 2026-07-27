package com.enterprise.efws.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.info.License;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "Enterprise Financial Workflow System API",
        version = "1.0.0",
        description = "REST API for Enterprise Financial Workflow & Operations Management System. " +
                      "Supports multi-role financial request workflows with full audit logging.",
        contact = @Contact(name = "EFWS Support", email = "support@efws.com"),
        license = @License(name = "Proprietary", url = "https://efws.com/license")
    ),
    servers = {
        @Server(url = "/api", description = "Default Server"),
        @Server(url = "https://efws-api.onrender.com/api", description = "Production Server")
    }
)
@SecurityScheme(
    name = "bearerAuth",
    type = SecuritySchemeType.HTTP,
    scheme = "bearer",
    bearerFormat = "JWT",
    description = "JWT Bearer token authentication"
)
public class OpenApiConfig {
}
