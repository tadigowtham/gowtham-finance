-- ============================================================
-- Gowtham Finance - Loan Management System
-- PostgreSQL Schema
-- ============================================================

DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS loans CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- USERS
-- Stores both Admin and Borrower accounts.
-- Borrowers log in with phone + password.
-- Admins log in with phone (or email) + password.
-- ============================================================
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    phone           VARCHAR(15) NOT NULL UNIQUE,
    email           VARCHAR(150),
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'borrower')),
    address         TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);

-- ============================================================
-- LOANS
-- One borrower can have multiple loans over time.
-- ============================================================
CREATE TABLE loans (
    id                   SERIAL PRIMARY KEY,
    borrower_id          INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    loan_amount          NUMERIC(12, 2) NOT NULL CHECK (loan_amount > 0),
    interest_amount      NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (interest_amount >= 0),
    total_payable        NUMERIC(12, 2) NOT NULL CHECK (total_payable > 0),
    duration_weeks       INTEGER NOT NULL CHECK (duration_weeks > 0),
    weekly_installment   NUMERIC(12, 2) NOT NULL CHECK (weekly_installment > 0),
    amount_paid          NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
    remaining_balance    NUMERIC(12, 2) NOT NULL,
    weeks_completed      INTEGER NOT NULL DEFAULT 0,
    start_date           DATE NOT NULL DEFAULT CURRENT_DATE,
    next_due_date        DATE NOT NULL,
    status               VARCHAR(20) NOT NULL DEFAULT 'active'
                         CHECK (status IN ('active', 'completed', 'overdue', 'defaulted')),
    created_by           INTEGER REFERENCES users(id),
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_loans_borrower_id ON loans(borrower_id);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_loans_next_due_date ON loans(next_due_date);

-- ============================================================
-- PAYMENTS
-- Every weekly payment recorded by Admin against a loan.
-- ============================================================
CREATE TABLE payments (
    id              SERIAL PRIMARY KEY,
    loan_id         INTEGER NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
    amount          NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    week_number     INTEGER NOT NULL,
    payment_date    DATE NOT NULL DEFAULT CURRENT_DATE,
    recorded_by     INTEGER REFERENCES users(id),
    note            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_loan_id ON payments(loan_id);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);

-- ============================================================
-- Trigger to auto-update `updated_at`
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_loans_updated_at
    BEFORE UPDATE ON loans
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
