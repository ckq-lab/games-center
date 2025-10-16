class LianLianKanGame {
    constructor() {
        this.gameBoard = document.getElementById('gameBoard');
        this.scoreElement = document.getElementById('score');
        this.timerElement = document.getElementById('timer');
        this.remainingElement = document.getElementById('remaining');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.overlay = document.getElementById('gameOverlay');
        
        this.board = [];
        this.selectedTile = null;
        this.score = 0;
        this.timeLeft = 120;
        this.gameRunning = false;
        this.gamePaused = false;
        this.timer = null;
        this.hintTiles = [];
        
        // 游戏配置
        this.difficulties = {
            easy: { rows: 6, cols: 8, time: 180 },
            medium: { rows: 8, cols: 10, time: 240 },
            hard: { rows: 10, cols: 12, time: 300 }
        };
        
        this.currentDifficulty = 'medium';
        this.rows = this.difficulties[this.currentDifficulty].rows;
        this.cols = this.difficulties[this.currentDifficulty].cols;
        this.totalPairs = (this.rows * this.cols) / 2;
        this.matchedPairs = 0;
        
        // 图标集合
        this.icons = [
            '🌟', '⭐', '💫', '✨', '🔥', '💎', '💍', '👑',
            '🎯', '🎲', '🎪', '🎨', '🎭', '🎪', '🎺', '🎸',
            '🚀', '✈️', '🚁', '🚂', '🚗', '🚕', '🚙', '🚌',
            '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
            '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍑',
            '🌸', '🌺', '🌻', '🌷', '🌹', '🌵', '🌲', '🌳'
        ];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createParticles();
        this.showStartScreen();
    }
    
    setupEventListeners() {
        document.getElementById('startButton').addEventListener('click', () => this.startGame());
        document.getElementById('pauseButton').addEventListener('click', () => this.togglePause());
        document.getElementById('restartButton').addEventListener('click', () => this.restartGame());
        document.getElementById('hintButton').addEventListener('click', () => this.showHint());
        document.getElementById('shuffleButton').addEventListener('click', () => this.shuffleBoard());
        
        // 难度选择
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                this.currentDifficulty = e.target.dataset.level;
                this.rows = this.difficulties[this.currentDifficulty].rows;
                this.cols = this.difficulties[this.currentDifficulty].cols;
                this.totalPairs = (this.rows * this.cols) / 2;
                this.timeLeft = this.difficulties[this.currentDifficulty].time;
                this.updateDisplay();
            });
        });
        
        // 默认选择中等难度
        document.querySelector('[data-level="medium"]').classList.add('selected');
    }
    
    showStartScreen() {
        this.gameRunning = false;
        this.gamePaused = false;
        this.overlay.classList.remove('hidden');
        document.getElementById('overlayTitle').textContent = '连连看游戏';
        document.getElementById('overlayMessage').textContent = '选择难度后点击开始游戏';
        document.getElementById('startButton').textContent = '开始游戏';
        this.updateDisplay();
    }
    
    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.score = 0;
        this.matchedPairs = 0;
        this.timeLeft = this.difficulties[this.currentDifficulty].time;
        this.selectedTile = null;
        
        this.initBoard();
        this.hideOverlay();
        this.startTimer();
        this.updateDisplay();
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        
        if (this.gamePaused) {
            clearInterval(this.timer);
            this.showOverlay('游戏暂停', '点击继续游戏', '继续游戏', () => this.togglePause());
        } else {
            this.hideOverlay();
            this.startTimer();
        }
    }
    
    restartGame() {
        this.gameRunning = false;
        this.gamePaused = false;
        clearInterval(this.timer);
        this.showStartScreen();
    }
    
    initBoard() {
        this.board = [];
        this.gameBoard.innerHTML = '';
        this.gameBoard.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
        this.gameBoard.style.gridTemplateRows = `repeat(${this.rows}, 1fr)`;
        
        // 创建配对
        const pairs = [];
        const totalTiles = this.rows * this.cols;
        const pairCount = totalTiles / 2;
        
        for (let i = 0; i < pairCount; i++) {
            const icon = this.icons[i % this.icons.length];
            pairs.push(icon, icon);
        }
        
        // 随机排列
        this.shuffleArray(pairs);
        
        // 创建游戏板
        for (let row = 0; row < this.rows; row++) {
            this.board[row] = [];
            for (let col = 0; col < this.cols; col++) {
                const index = row * this.cols + col;
                const icon = pairs[index];
                
                this.board[row][col] = {
                    icon: icon,
                    matched: false,
                    element: null
                };
                
                const tile = this.createTile(row, col, icon);
                this.board[row][col].element = tile;
                this.gameBoard.appendChild(tile);
            }
        }
    }
    
    createTile(row, col, icon) {
        const tile = document.createElement('div');
        tile.className = 'game-tile';
        tile.dataset.row = row;
        tile.dataset.col = col;
        
        const iconElement = document.createElement('div');
        iconElement.className = 'icon';
        iconElement.textContent = icon;
        tile.appendChild(iconElement);
        
        tile.addEventListener('click', () => this.selectTile(row, col));
        
        return tile;
    }
    
    selectTile(row, col) {
        if (!this.gameRunning || this.gamePaused) return;
        
        const tile = this.board[row][col];
        if (tile.matched) return;
        
        // 如果已经选中了相同的方块，取消选择
        if (this.selectedTile && this.selectedTile.row === row && this.selectedTile.col === col) {
            this.clearSelection();
            return;
        }
        
        // 清除之前的提示
        this.clearHint();
        
        if (!this.selectedTile) {
            // 选择第一个方块
            this.selectedTile = { row, col };
            tile.element.classList.add('selected');
        } else {
            // 选择第二个方块
            const firstTile = this.board[this.selectedTile.row][this.selectedTile.col];
            
            if (this.canMatch(this.selectedTile.row, this.selectedTile.col, row, col)) {
                this.matchTiles(this.selectedTile.row, this.selectedTile.col, row, col);
            } else {
                // 选择无效，重新选择
                this.clearSelection();
                this.selectedTile = { row, col };
                tile.element.classList.add('selected');
            }
        }
    }
    
    clearSelection() {
        if (this.selectedTile) {
            const tile = this.board[this.selectedTile.row][this.selectedTile.col];
            tile.element.classList.remove('selected');
            this.selectedTile = null;
        }
    }
    
    canMatch(row1, col1, row2, col2) {
        const tile1 = this.board[row1][col1];
        const tile2 = this.board[row2][col2];
        
        // 检查是否是相同的图标
        if (tile1.icon !== tile2.icon) return false;
        
        // 检查路径是否可达（最多2个转折点）
        return this.hasValidPath(row1, col1, row2, col2);
    }
    
    hasValidPath(row1, col1, row2, col2) {
        // 检查直线连接
        if (this.isDirectPath(row1, col1, row2, col2)) return true;
        
        // 检查一个转折点的路径
        if (this.isOneCornerPath(row1, col1, row2, col2)) return true;
        
        // 检查两个转折点的路径
        return this.isTwoCornerPath(row1, col1, row2, col2);
    }
    
    isDirectPath(row1, col1, row2, col2) {
        // 水平直线
        if (row1 === row2) {
            const minCol = Math.min(col1, col2);
            const maxCol = Math.max(col1, col2);
            for (let col = minCol + 1; col < maxCol; col++) {
                if (!this.board[row1][col].matched) return false;
            }
            return true;
        }
        
        // 垂直直线
        if (col1 === col2) {
            const minRow = Math.min(row1, row2);
            const maxRow = Math.max(row1, row2);
            for (let row = minRow + 1; row < maxRow; row++) {
                if (!this.board[row][col1].matched) return false;
            }
            return true;
        }
        
        return false;
    }
    
    isOneCornerPath(row1, col1, row2, col2) {
        // 检查两个可能的转折点
        const corner1 = { row: row1, col: col2 };
        const corner2 = { row: row2, col: col1 };
        
        // 检查第一个转折点
        if (this.isDirectPath(row1, col1, corner1.row, corner1.col) &&
            this.isDirectPath(corner1.row, corner1.col, row2, col2)) {
            return true;
        }
        
        // 检查第二个转折点
        if (this.isDirectPath(row1, col1, corner2.row, corner2.col) &&
            this.isDirectPath(corner2.row, corner2.col, row2, col2)) {
            return true;
        }
        
        return false;
    }
    
    isTwoCornerPath(row1, col1, row2, col2) {
        // 检查边界路径
        const directions = [
            { row: -1, col: 0 }, // 上
            { row: 1, col: 0 },  // 下
            { row: 0, col: -1 }, // 左
            { row: 0, col: 1 }   // 右
        ];
        
        for (const dir of directions) {
            let newRow1 = row1 + dir.row;
            let newCol1 = col1 + dir.col;
            
            // 找到第一个转折点
            while (newRow1 >= 0 && newRow1 < this.rows && 
                   newCol1 >= 0 && newCol1 < this.cols && 
                   this.board[newRow1][newCol1].matched) {
                newRow1 += dir.row;
                newCol1 += dir.col;
            }
            
            // 检查从第一个转折点到目标点的路径
            if (this.isDirectPath(newRow1, newCol1, row2, col2)) {
                return true;
            }
        }
        
        return false;
    }
    
    matchTiles(row1, col1, row2, col2) {
        const tile1 = this.board[row1][col1];
        const tile2 = this.board[row2][col2];
        
        // 添加匹配效果
        tile1.element.classList.add('matched');
        tile2.element.classList.add('matched');
        
        // 创建连接线效果
        this.drawConnectionLine(row1, col1, row2, col2);
        
        // 延迟后移除方块
        setTimeout(() => {
            tile1.matched = true;
            tile2.matched = true;
            tile1.element.style.display = 'none';
            tile2.element.style.display = 'none';
            
            this.score += 100;
            this.matchedPairs++;
            
            this.clearSelection();
            this.updateDisplay();
            this.createMatchParticles(row1, col1, row2, col2);
            
            // 检查游戏是否结束
            if (this.matchedPairs >= this.totalPairs) {
                this.gameWin();
            }
        }, 600);
    }
    
    drawConnectionLine(row1, col1, row2, col2) {
        const tile1 = this.board[row1][col1].element;
        const tile2 = this.board[row2][col2].element;
        
        const rect1 = tile1.getBoundingClientRect();
        const rect2 = tile2.getBoundingClientRect();
        const gameRect = this.gameBoard.getBoundingClientRect();
        
        const x1 = rect1.left + rect1.width / 2 - gameRect.left;
        const y1 = rect1.top + rect1.height / 2 - gameRect.top;
        const x2 = rect2.left + rect2.width / 2 - gameRect.left;
        const y2 = rect2.top + rect2.height / 2 - gameRect.top;
        
        const line = document.createElement('div');
        line.className = 'connection-line';
        
        const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        
        line.style.width = `${length}px`;
        line.style.height = '3px';
        line.style.left = `${x1}px`;
        line.style.top = `${y1}px`;
        line.style.transformOrigin = '0 50%';
        line.style.transform = `rotate(${angle}deg)`;
        
        this.gameBoard.appendChild(line);
        
        setTimeout(() => {
            if (line.parentNode) {
                line.parentNode.removeChild(line);
            }
        }, 500);
    }
    
    createMatchParticles(row1, col1, row2, col2) {
        const tile1 = this.board[row1][col1].element;
        const tile2 = this.board[row2][col2].element;
        
        const rect1 = tile1.getBoundingClientRect();
        const rect2 = tile2.getBoundingClientRect();
        
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'match-particle';
            
            const x = (rect1.left + rect2.left) / 2 + (Math.random() - 0.5) * 100;
            const y = (rect1.top + rect2.top) / 2 + (Math.random() - 0.5) * 100;
            
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            
            document.getElementById('matchEffect').appendChild(particle);
            
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 1000);
        }
    }
    
    showHint() {
        if (!this.gameRunning || this.gamePaused) return;
        
        this.clearHint();
        
        // 寻找可匹配的方块对
        for (let row1 = 0; row1 < this.rows; row1++) {
            for (let col1 = 0; col1 < this.cols; col1++) {
                if (this.board[row1][col1].matched) continue;
                
                for (let row2 = 0; row2 < this.rows; row2++) {
                    for (let col2 = 0; col2 < this.cols; col2++) {
                        if (this.board[row2][col2].matched) continue;
                        if (row1 === row2 && col1 === col2) continue;
                        
                        if (this.canMatch(row1, col1, row2, col2)) {
                            this.hintTiles = [
                                { row: row1, col: col1 },
                                { row: row2, col: col2 }
                            ];
                            
                            this.board[row1][col1].element.classList.add('hint');
                            this.board[row2][col2].element.classList.add('hint');
                            
                            setTimeout(() => this.clearHint(), 2000);
                            return;
                        }
                    }
                }
            }
        }
        
        // 如果没有找到可匹配的方块，提示重排
        this.showMessage('没有可匹配的方块，建议重排！');
    }
    
    clearHint() {
        this.hintTiles.forEach(tile => {
            this.board[tile.row][tile.col].element.classList.remove('hint');
        });
        this.hintTiles = [];
    }
    
    shuffleBoard() {
        if (!this.gameRunning || this.gamePaused) return;
        
        // 收集所有未匹配的图标
        const unmatchedIcons = [];
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (!this.board[row][col].matched) {
                    unmatchedIcons.push(this.board[row][col].icon);
                }
            }
        }
        
        // 重新排列
        this.shuffleArray(unmatchedIcons);
        
        // 更新图标
        let index = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (!this.board[row][col].matched) {
                    const tile = this.board[row][col];
                    tile.icon = unmatchedIcons[index++];
                    tile.element.querySelector('.icon').textContent = tile.icon;
                }
            }
        }
        
        this.clearSelection();
        this.clearHint();
        this.showMessage('游戏板已重新排列！');
    }
    
    startTimer() {
        this.timer = setInterval(() => {
            if (!this.gamePaused) {
                this.timeLeft--;
                this.updateDisplay();
                
                if (this.timeLeft <= 0) {
                    this.gameOver();
                }
            }
        }, 1000);
    }
    
    gameWin() {
        clearInterval(this.timer);
        this.gameRunning = false;
        
        const finalScore = this.score + this.timeLeft * 10;
        this.showOverlay(
            '恭喜过关！',
            `最终分数: ${finalScore}\n用时: ${this.difficulties[this.currentDifficulty].time - this.timeLeft}秒`,
            '再来一局',
            () => this.restartGame()
        );
        
        this.createWinEffect();
    }
    
    gameOver() {
        clearInterval(this.timer);
        this.gameRunning = false;
        
        this.showOverlay(
            '游戏结束',
            `最终分数: ${this.score}\n已匹配: ${this.matchedPairs}/${this.totalPairs}对`,
            '重新开始',
            () => this.restartGame()
        );
    }
    
    showOverlay(title, message, buttonText, buttonAction) {
        this.overlay.classList.remove('hidden');
        document.getElementById('overlayTitle').textContent = title;
        document.getElementById('overlayMessage').textContent = message;
        document.getElementById('startButton').textContent = buttonText;
        document.getElementById('startButton').onclick = buttonAction;
    }
    
    hideOverlay() {
        this.overlay.classList.add('hidden');
    }
    
    showMessage(text) {
        // 简单的消息提示
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 10000;
            font-family: 'Orbitron', monospace;
            text-align: center;
        `;
        message.textContent = text;
        document.body.appendChild(message);
        
        setTimeout(() => {
            document.body.removeChild(message);
        }, 2000);
    }
    
    updateDisplay() {
        this.scoreElement.textContent = this.score;
        this.timerElement.textContent = this.timeLeft;
        this.remainingElement.textContent = this.totalPairs - this.matchedPairs;
        
        const progress = (this.matchedPairs / this.totalPairs) * 100;
        this.progressFill.style.width = `${progress}%`;
        this.progressText.textContent = `${Math.round(progress)}%`;
        
        // 更新按钮状态
        const hintBtn = document.getElementById('hintButton');
        const shuffleBtn = document.getElementById('shuffleButton');
        
        if (!this.gameRunning || this.gamePaused) {
            hintBtn.disabled = true;
            shuffleBtn.disabled = true;
        } else {
            hintBtn.disabled = false;
            shuffleBtn.disabled = false;
        }
    }
    
    createParticles() {
        const particlesContainer = document.getElementById('particles');
        
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
            particlesContainer.appendChild(particle);
        }
    }
    
    createWinEffect() {
        // 创建胜利特效
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: #fff;
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: winParticle 2s ease-out forwards;
            `;
            
            document.body.appendChild(particle);
            
            setTimeout(() => {
                if (particle.parentNode) {
                    document.body.removeChild(particle);
                }
            }, 2000);
        }
    }
    
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

// 添加胜利粒子效果的CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes winParticle {
        0% {
            transform: scale(0) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: scale(1) rotate(360deg) translateY(-200px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// 启动游戏
window.addEventListener('load', () => {
    new LianLianKanGame();
});
