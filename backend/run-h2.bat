@echo off
echo =======================================================
echo   Avvio OraPerOra Back-end con H2 (In-Memory Database)
echo   (Nessuna installazione di PostgreSQL richiesta!)
echo =======================================================

if "%JAVA_HOME%"=="" (
    for /d %%D in ("C:\Users\Boss\AppData\Local\Programs\jdk-21*") do set "JAVA_HOME=%%D"
)
if not "%JAVA_HOME%"=="" set "PATH=%JAVA_HOME%\bin;%PATH%"

"C:\Users\Boss\AppData\Local\Programs\apache-maven-3.9.9\bin\mvn.cmd" spring-boot:run -Dspring-boot.run.profiles=h2
pause
