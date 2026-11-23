@echo off
echo ==============================================
echo   Avvio OraPerOra Back-end (Spring Boot 8080)
echo   PostgreSQL su localhost:5432
echo ==============================================

if "%JAVA_HOME%"=="" (
    for /d %%D in ("C:\Users\Boss\AppData\Local\Programs\jdk-21*") do set "JAVA_HOME=%%D"
)
if not "%JAVA_HOME%"=="" set "PATH=%JAVA_HOME%\bin;%PATH%"

"C:\Users\Boss\AppData\Local\Programs\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run
pause
