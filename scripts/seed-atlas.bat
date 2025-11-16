@echo off
REM MongoDB Atlas Seed Script for Windows
REM Usage: seed-atlas.bat "your-connection-string"

if "%~1"=="" (
    echo Error: MongoDB connection string required
    echo.
    echo Usage: seed-atlas.bat "mongodb+srv://user:pass@cluster.mongodb.net/eventchain"
    echo.
    exit /b 1
)

set MONGODB_URI=%~1
set SEED_PATH=%~dp0..\mongo-seed\eventchain

echo.
echo 🌱 Starting MongoDB Atlas seeding...
echo.
echo 📁 Seed data path: %SEED_PATH%
echo 🔗 MongoDB URI: [HIDDEN]
echo.

REM Check if mongorestore is installed
where mongorestore >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ mongorestore not found!
    echo.
    echo Please install MongoDB Database Tools:
    echo https://www.mongodb.com/try/download/database-tools
    echo.
    exit /b 1
)

echo ⏳ Uploading data to MongoDB Atlas...
echo.

mongorestore --uri="%MONGODB_URI%" --dir="%SEED_PATH%" --drop

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ Database seeding completed successfully!
    echo.
    echo 📊 Imported data:
    echo    - Events: 190
    echo    - Tickets: 570
    echo    - Users: 2
    echo    - Purchases: 0 (clean start)
    echo.
) else (
    echo.
    echo ❌ Seeding failed!
    echo.
    echo 💡 Troubleshooting:
    echo    1. Check your MongoDB Atlas connection string
    echo    2. Ensure your IP address is whitelisted in Atlas (0.0.0.0/0)
    echo    3. Verify database user has read/write permissions
    echo    4. Test connection with: mongosh "your-connection-string"
    echo.
    exit /b 1
)
