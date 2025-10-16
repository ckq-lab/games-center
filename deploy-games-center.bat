@echo off
chcp 65001 >nul
echo ========================================
echo     连连看游戏 - games-center 部署工具
echo ========================================
echo.

echo 🎮 连连看游戏独立部署
echo.
echo 📁 部署文件：
echo ├── index.html (连连看游戏主页面)
echo ├── styles.css (游戏样式)
echo ├── script.js (游戏逻辑)
echo └── README.md (项目说明)
echo.

echo 请选择部署方式：
echo 1. 自动上传（需要GitHub Token）
echo 2. 手动上传到GitHub
echo 3. 查看部署说明
echo 4. 测试游戏
echo.

set /p choice="请输入选择 (1-4): "

if "%choice%"=="1" goto auto_upload
if "%choice%"=="2" goto manual_upload
if "%choice%"=="3" goto show_instructions
if "%choice%"=="4" goto test_game
goto end

:auto_upload
echo.
echo 正在检查Git安装状态...
git --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Git未安装！
    echo 请先安装Git: https://git-scm.com/download/win
    pause
    goto end
)

echo ✅ Git已安装
echo.
echo 请输入您的GitHub信息：
set /p username="GitHub用户名: "
set /p token="Personal Access Token: "

echo.
echo 仓库名称已设置为: games-center
echo 正在上传到仓库: games-center
echo.

git init
git remote add origin https://%username%:%token%@github.com/%username%/games-center.git

echo 正在添加连连看游戏文件...
git add index.html
git add styles.css
git add script.js
git add README.md

git commit -m "初始提交: 添加连连看游戏"

git push -u origin main

if errorlevel 1 (
    echo ❌ 上传失败！请检查用户名和Token是否正确
) else (
    echo ✅ 上传成功！
    echo.
    echo 🎮 游戏链接: https://%username%.github.io/games-center
    echo 📁 仓库链接: https://github.com/%username%/games-center
    echo.
    echo 📋 下一步：
    echo 1. 访问仓库设置
    echo 2. 启用GitHub Pages
    echo 3. 选择main分支部署
    echo.
    echo ⏰ 等待几分钟后即可访问游戏！
)

pause
goto end

:manual_upload
echo.
echo 正在打开GitHub新建仓库页面...
start https://github.com/new
echo.
echo 📋 仓库名称: games-center
echo 📋 仓库描述: 精美的连连看游戏
echo 📋 设置为: Public
echo.
echo 📁 需要上传的文件：
echo ├── index.html
echo ├── styles.css
echo ├── script.js
echo └── README.md
echo.
echo 📝 上传步骤：
echo 1. 创建新仓库（名称：games-center）
echo 2. 点击 "uploading an existing file"
echo 3. 拖拽所有文件到页面
echo 4. 填写提交信息："初始提交: 添加连连看游戏"
echo 5. 点击 "Commit changes"
echo.
echo 🌐 上传完成后启用Pages：
echo 1. 进入 Settings → Pages
echo 2. 选择 "Deploy from a branch"
echo 3. 选择 "main" 分支
echo 4. 等待几分钟让GitHub处理
echo.
echo 🎮 最终游戏链接: https://您的用户名.github.io/games-center
echo.
pause
goto end

:show_instructions
echo.
echo 📚 连连看游戏部署说明
echo.
echo 🎯 游戏特色：
echo • 智能路径查找算法
echo • 多种难度选择
echo • 提示和重排功能
echo • 精美的现代化UI设计
echo • 流畅的动画效果
echo.
echo 🌐 访问链接：
echo • 游戏主页: https://您的用户名.github.io/games-center
echo • 仓库地址: https://github.com/您的用户名/games-center
echo.
echo ✅ 部署优势：
echo • 纯静态文件，无需服务器
echo • 自动HTTPS支持
echo • 全球CDN加速
echo • 完全免费
echo.
echo ⚠️ 注意事项：
echo • 确保所有4个文件都已上传
echo • 仓库必须设置为Public
echo • 等待几分钟让GitHub Pages生效
echo.
pause
goto end

:test_game
echo.
echo 🎮 正在打开连连看游戏进行测试...
start index.html
echo.
echo 游戏已在新窗口中打开
echo 请测试以下功能：
echo • 选择不同难度
echo • 点击方块进行匹配
echo • 使用提示功能
echo • 使用重排功能
echo • 暂停和继续游戏
echo.
pause
goto end

:end
echo.
echo 感谢使用连连看游戏部署工具！
echo.
echo 🎯 快速链接：
echo 游戏链接: https://您的用户名.github.io/games-center
echo GitHub仓库: https://github.com/您的用户名/games-center
echo.
pause
