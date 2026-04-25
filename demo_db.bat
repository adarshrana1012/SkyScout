@echo off
echo =======================================================
echo          SkyScout Database Demonstration Tool
echo =======================================================
echo.
echo Connecting to MySQL...
echo.

"C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -proot -t < demo_queries.sql

echo.
pause
