@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0" || goto :failed
if not exist ".git" (
    echo 脚本所在的文件夹不是 Git 仓库。
    goto :failed
)

echo [1/3] git add .
git add . || goto :failed

git diff --cached --quiet
if errorlevel 2 goto :failed
if errorlevel 1 (
    echo [2/3] git commit -m "update"
    git commit -m "update" || goto :failed
) else (
    echo [2/3] 没有新的改动，跳过提交。
)

echo [3/3] git push
git push || goto :failed

echo 推送完成。
pause
exit /b 0

:failed
echo 更新已停止，请查看上方的错误信息。
pause
exit /b 1
