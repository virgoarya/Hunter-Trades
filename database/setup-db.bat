@echo off
REM setup-db.bat - Setup PostgreSQL database for HunterTrades
REM Usage: setup-db.bat [postgres_user] [postgres_password] [port]

setlocal

set PGHOST=localhost
set PGPORT=%3:5432%
set PGUSER=%1:postgres%
set PGPASSWORD=%2

echo Setting up HunterTrades database...
echo Host: %PGHOST%, Port: %PGPORT%, User: %PGUSER%

REM Create user if not exists
echo Creating user 'huntertrades'...
psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -v DB_PASSWORD=%2 -c "DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'huntertrades') THEN CREATE ROLE huntertrades WITH LOGIN SUPERUSER PASSWORD :'DB_PASSWORD'; ELSE ALTER USER huntertrades WITH PASSWORD :'DB_PASSWORD'; END IF; END $$;" 2>nul

if errorlevel 1 (
  echo [WARN] Could not create/update user. Trying with default postgres credentials...
  psql -h %PGHOST% -p %PGPORT% -U postgres -c "DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'huntertrades') THEN CREATE ROLE huntertrades WITH LOGIN SUPERUSER PASSWORD 'Metal485995@'; ELSE ALTER USER huntertrades WITH PASSWORD 'Metal485995@'; END IF; END $$;"
)

REM Create database if not exists
echo Creating database 'huntertrades'...
psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -tc "SELECT 1 FROM pg_database WHERE datname = 'huntertrades'" | findstr 1 >nul
if errorlevel 1 (
  psql -h %PGHOST% -p %PGPORT% -U %PGUSER% -c "CREATE DATABASE huntertrades OWNER huntertrades;"
  echo Database created.
) else (
  echo Database already exists.
)

echo.
echo Done! Now run: node backend/src/server.js
pause
