@echo off
SET MYSQL_BIN="C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
%MYSQL_BIN% -u root -proot -e "CREATE DATABASE IF NOT EXISTS skyscout_db;"
%MYSQL_BIN% -u root -proot skyscout_db < database\schema.sql
%MYSQL_BIN% -u root -proot skyscout_db < database\seed.sql
echo Database setup complete.
