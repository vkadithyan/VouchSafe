@echo off
echo ========================================
echo   VouchSafe - Starting Application
echo ========================================
echo.

REM Check if MongoDB connection string is set
if not exist backend\.env (
    echo [WARNING] backend\.env file not found!
    echo Creating default .env file...
    (
        echo MONGODB_URI=mongodb://localhost:27017/vouchsafe
        echo PORT=5000
        echo FRONTEND_URL=http://localhost:5173
        echo MOCK_AUTH=true
        echo JWT_SECRET=your-secret-key-change-in-production
    ) > backend\.env
    echo Default .env created. Please update MONGODB_URI if using MongoDB Atlas.
    echo.
)

REM Check if dependencies are installed
if not exist backend\node_modules (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
    echo.
)

if not exist frontend\node_modules (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
    echo.
)

echo Starting Backend Server...
start "VouchSafe Backend" cmd /k "cd backend && npm start"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "VouchSafe Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo   Application Starting!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Opening browser in 5 seconds...
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo.
echo Press any key to exit (servers will keep running)...
pause >nul

