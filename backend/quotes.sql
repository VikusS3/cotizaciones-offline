CREATE DATABASE IF NOT EXISTS cotizaciones;

USE cotizaciones;

CREATE TABLE IF NOT EXISTS quotes (
    id CHAR(36) PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    total DECIMAL(12, 2) NOT NULL DEFAULT 0,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    version INT NOT NULL DEFAULT 1,
    last_modified DATETIME(6) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL
);

CREATE INDEX idx_quotes_last_modified ON quotes (last_modified);