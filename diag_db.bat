@echo off
SET MYSQL_BIN="C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
echo --- SHOW TABLES ---
%MYSQL_BIN% -u root -proot skyscout_db -e "SHOW TABLES;"
echo --- AIRPORTS COUNT ---
%MYSQL_BIN% -u root -proot skyscout_db -e "SELECT COUNT(*) FROM airports;"
echo --- FLIGHTS COUNT ---
%MYSQL_BIN% -u root -proot skyscout_db -e "SELECT COUNT(*) FROM flights;"
echo --- PROCEDURES ---
%MYSQL_BIN% -u root -proot skyscout_db -e "SHOW PROCEDURE STATUS WHERE Db = 'skyscout_db';"
echo --- VALIDATION TESTS ---
%MYSQL_BIN% -u root -proot -t skyscout_db < validation_tests.sql
pause
