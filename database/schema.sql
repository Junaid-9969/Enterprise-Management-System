-- ============================================================
-- Enterprise Financial Workflow System
-- PostgreSQL Database Schema + Seed Data
-- ============================================================

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS financial_requests CASCADE;
DROP TABLE IF EXISTS budgets CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- ============================================================
-- DEPARTMENTS
-- ============================================================
CREATE TABLE departments (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    description VARCHAR(500),
    annual_budget NUMERIC(15,2) DEFAULT 0,
    spent_budget NUMERIC(15,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('EMPLOYEE','FINANCE_MANAGER','DEPARTMENT_HEAD','ADMIN')),
    employee_id VARCHAR(20) UNIQUE,
    phone VARCHAR(20),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP,
    password_reset_token VARCHAR(64),
    password_reset_expiry TIMESTAMP,
    department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- ============================================================
-- FINANCIAL REQUESTS
-- ============================================================
CREATE TABLE financial_requests (
    id BIGSERIAL PRIMARY KEY,
    reference_number VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    request_type VARCHAR(20) NOT NULL CHECK (request_type IN ('EXPENSE','PAYMENT','BUDGET')),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_DEPARTMENT_HEAD'
        CHECK (status IN ('DRAFT','PENDING_DEPARTMENT_HEAD','PENDING_FINANCE_MANAGER','APPROVED','REJECTED','CANCELLED')),
    priority VARCHAR(10) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW','MEDIUM','HIGH','URGENT')),
    amount NUMERIC(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    category VARCHAR(100),
    vendor_name VARCHAR(200),
    payment_due_date DATE,
    expense_date DATE,
    is_high_value BOOLEAN DEFAULT FALSE,
    department_head_comment VARCHAR(1000),
    department_head_reviewed_at TIMESTAMP,
    finance_manager_comment VARCHAR(1000),
    finance_manager_reviewed_at TIMESTAMP,
    rejection_reason VARCHAR(1000),
    requester_id BIGINT NOT NULL REFERENCES users(id),
    department_id BIGINT REFERENCES departments(id),
    department_head_id BIGINT REFERENCES users(id),
    finance_manager_id BIGINT REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- ============================================================
-- DOCUMENTS
-- ============================================================
CREATE TABLE documents (
    id BIGSERIAL PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    request_id BIGINT NOT NULL REFERENCES financial_requests(id) ON DELETE CASCADE,
    uploaded_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- ============================================================
-- BUDGETS
-- ============================================================
CREATE TABLE budgets (
    id BIGSERIAL PRIMARY KEY,
    fiscal_year INT NOT NULL,
    quarter INT CHECK (quarter BETWEEN 1 AND 4),
    month INT CHECK (month BETWEEN 1 AND 12),
    allocated_amount NUMERIC(15,2) NOT NULL,
    spent_amount NUMERIC(15,2) DEFAULT 0,
    category VARCHAR(100),
    start_date DATE,
    end_date DATE,
    notes VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    department_id BIGINT NOT NULL REFERENCES departments(id),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    reference_id BIGINT,
    reference_type VARCHAR(50),
    action_url VARCHAR(500),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100)
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50),
    entity_id BIGINT,
    description TEXT,
    old_value TEXT,
    new_value TEXT,
    ip_address VARCHAR(50),
    user_agent VARCHAR(500),
    performed_at TIMESTAMP NOT NULL DEFAULT NOW(),
    performed_by BIGINT REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_department ON users(department_id);
CREATE INDEX idx_requests_requester ON financial_requests(requester_id);
CREATE INDEX idx_requests_status ON financial_requests(status);
CREATE INDEX idx_requests_department ON financial_requests(department_id);
CREATE INDEX idx_requests_type ON financial_requests(request_type);
CREATE INDEX idx_requests_created ON financial_requests(created_at DESC);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
CREATE INDEX idx_audit_performed_by ON audit_logs(performed_by);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_performed_at ON audit_logs(performed_at DESC);
CREATE INDEX idx_budgets_dept_year ON budgets(department_id, fiscal_year);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Departments
INSERT INTO departments (name, code, description, annual_budget, spent_budget) VALUES
('Engineering',      'ENG',  'Software and Infrastructure Engineering',  500000.00, 120000.00),
('Finance',          'FIN',  'Financial Operations and Accounting',      200000.00,  45000.00),
('Human Resources',  'HR',   'People Operations and Talent Management',  150000.00,  30000.00),
('Marketing',        'MKT',  'Brand and Growth Marketing',               250000.00,  80000.00),
('Operations',       'OPS',  'Business Operations and Logistics',        300000.00,  95000.00);

-- Users (passwords are BCrypt of "Admin@123" / "Employee@123" etc.)
-- BCrypt of "Admin@123"    = $2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdHBJU8kxVvQjze
-- BCrypt of "Finance@123"  = same hash approach; for simplicity we use one hash
-- NOTE: In production these are individual hashes. Use the register endpoint instead.
-- Using BCrypt of "Password@123" for all seed users:
INSERT INTO users (first_name, last_name, email, password, role, employee_id, is_active, is_email_verified, department_id) VALUES
('System',   'Admin',    'admin@efws.com',    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBAJU.kxVgQ3zi', 'ADMIN',          'EMP-000001', TRUE, TRUE, NULL),
('Sarah',    'Johnson',  'finance@efws.com',  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBAJU.kxVgQ3zi', 'FINANCE_MANAGER','EMP-000002', TRUE, TRUE, 2),
('Michael',  'Chen',     'depthead@efws.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBAJU.kxVgQ3zi', 'DEPARTMENT_HEAD','EMP-000003', TRUE, TRUE, 1),
('Alice',    'Williams', 'alice@efws.com',    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBAJU.kxVgQ3zi', 'EMPLOYEE',       'EMP-000004', TRUE, TRUE, 1),
('Bob',      'Martinez', 'bob@efws.com',      '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBAJU.kxVgQ3zi', 'EMPLOYEE',       'EMP-000005', TRUE, TRUE, 4);

-- Sample financial requests
INSERT INTO financial_requests (reference_number, title, description, request_type, status, priority, amount, currency, category, requester_id, department_id) VALUES
('EXP-20240101-00001', 'Cloud Infrastructure Upgrade',    'AWS EC2 and RDS upgrade for Q1',          'EXPENSE', 'PENDING_DEPARTMENT_HEAD', 'HIGH',   15000.00, 'USD', 'Technology',   4, 1),
('PAY-20240101-00002', 'Marketing Agency Invoice',        'Q4 campaign deliverables payment',        'PAYMENT', 'PENDING_FINANCE_MANAGER', 'MEDIUM', 8500.00,  'USD', 'Marketing',    5, 4),
('EXP-20240101-00003', 'Team Training Program',           'Professional development workshops Q1',   'EXPENSE', 'APPROVED',                'MEDIUM', 3200.00,  'USD', 'Training',     4, 1),
('EXP-20240101-00004', 'Office Supplies Restock',         'Stationery and hardware accessories',     'EXPENSE', 'REJECTED',                'LOW',    450.00,   'USD', 'Office',       5, 4),
('BUD-20240101-00005', 'Q2 Marketing Budget Request',     'Quarterly budget for digital campaigns',  'BUDGET',  'PENDING_DEPARTMENT_HEAD', 'HIGH',   50000.00, 'USD', 'Marketing',    5, 4);

-- Sample budgets
INSERT INTO budgets (fiscal_year, quarter, allocated_amount, spent_amount, category, department_id, start_date, end_date) VALUES
(2024, 1, 125000.00, 45000.00, 'Technology',   1, '2024-01-01', '2024-03-31'),
(2024, 1,  50000.00, 20000.00, 'Marketing',    4, '2024-01-01', '2024-03-31'),
(2024, 1,  75000.00, 30000.00, 'Operations',   5, '2024-01-01', '2024-03-31'),
(2024, 2, 125000.00, 15000.00, 'Technology',   1, '2024-04-01', '2024-06-30'),
(2024, 2,  50000.00,  5000.00, 'Marketing',    4, '2024-04-01', '2024-06-30');

COMMIT;
