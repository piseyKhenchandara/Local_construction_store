-- Runs once, on first start of an empty cluster.
-- Each service owns its own database; they never share tables.
CREATE DATABASE catalog;
CREATE DATABASE orders;
CREATE DATABASE auth;
