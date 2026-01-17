// 游戏常量
const CANVAS_SIZE = 400;
const GRID_SIZE = 20;
const GRID_COUNT = CANVAS_SIZE / GRID_SIZE;
const INITIAL_SPEED = 250;

// 游戏状态
let canvas;
let ctx;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let gameSpeed = INITIAL_SPEED;
let gameRunning = false;
let gameLoop;
let pawPrints = []; // 存储狗脚印
let pawPrintCounter = 0; // 计数器，控制脚印生成频率

// 初始化游戏
function initGame() {
    // 获取画布和上下文
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // 设置画布大小
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    
    // 初始化蛇
    resetSnake();
    
    // 生成食物
    generateFood();
    
    // 绑定键盘事件
    document.addEventListener('keydown', handleKeyPress);
    
    // 绑定重启按钮
    document.getElementById('restartBtn').addEventListener('click', restartGame);
    
    // 开始游戏
    startGame();
}

// 重置蛇
function resetSnake() {
    const center = Math.floor(GRID_COUNT / 2);
    snake = [
        { x: center * GRID_SIZE, y: center * GRID_SIZE },
        { x: (center - 1) * GRID_SIZE, y: center * GRID_SIZE },
        { x: (center - 2) * GRID_SIZE, y: center * GRID_SIZE }
    ];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    gameSpeed = INITIAL_SPEED;
    pawPrints = []; // 清空脚印
    pawPrintCounter = 0;
    updateScore();
}

// 生成食物
function generateFood() {
    let newFood;
    do {
        newFood = {
            x: Math.floor(Math.random() * GRID_COUNT) * GRID_SIZE,
            y: Math.floor(Math.random() * GRID_COUNT) * GRID_SIZE
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    food = newFood;
}

// 处理键盘事件
function handleKeyPress(e) {
    // 防止默认行为
    e.preventDefault();
    
    switch(e.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// 开始游戏
function startGame() {
    gameRunning = true;
    gameLoop = setInterval(updateGame, gameSpeed);
}

// 更新游戏
function updateGame() {
    // 更新方向
    direction = nextDirection;
    
    // 移动蛇头
    const head = { ...snake[0] };
    
    switch(direction) {
        case 'up':
            head.y -= GRID_SIZE;
            break;
        case 'down':
            head.y += GRID_SIZE;
            break;
        case 'left':
            head.x -= GRID_SIZE;
            break;
        case 'right':
            head.x += GRID_SIZE;
            break;
    }
    
    // 碰撞检测
    if (checkCollision(head)) {
        endGame();
        return;
    }
    
    // 将新头添加到蛇
    snake.unshift(head);
    
    // 生成狗脚印（每移动3次生成一个）
    pawPrintCounter++;
    if (pawPrintCounter % 3 === 0) {
        pawPrints.push({
            x: head.x,
            y: head.y,
            opacity: 1,
            age: 0
        });
    }
    
    // 更新狗脚印
    updatePawPrints();
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        updateScore();
        
        // 生成新食物
        generateFood();
        
        // 增加游戏速度
        if (gameSpeed > 100) {
            gameSpeed -= 3;
            clearInterval(gameLoop);
            gameLoop = setInterval(updateGame, gameSpeed);
        }
    } else {
        // 移除尾部
        snake.pop();
    }
    
    // 绘制游戏
    drawGame();
}

// 更新狗脚印
function updatePawPrints() {
    // 更新每个脚印的透明度和年龄
    pawPrints.forEach(print => {
        print.age++;
        print.opacity = Math.max(0, 1 - print.age / 50); // 50帧后完全消失
    });
    
    // 移除完全透明的脚印
    pawPrints = pawPrints.filter(print => print.opacity > 0);
}

// 检查碰撞
function checkCollision(head) {
    // 撞墙检测
    if (head.x < 0 || head.x >= CANVAS_SIZE || head.y < 0 || head.y >= CANVAS_SIZE) {
        return true;
    }
    
    // 撞自己检测
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    
    // 绘制科技感网格
    drawGrid();
    
    // 绘制狗脚印
    drawPawPrints();
    
    // 绘制蛇
    drawSnake();
    
    // 绘制食物
    drawFood();
}

// 绘制科技感网格
function drawGrid() {
    ctx.strokeStyle = 'rgba(0, 255, 65, 0.1)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= GRID_COUNT; i++) {
        // 水平线
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * GRID_SIZE);
        ctx.stroke();
        
        // 垂直线
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, CANVAS_SIZE);
        ctx.stroke();
    }
}

// 绘制狗脚印
function drawPawPrints() {
    pawPrints.forEach(print => {
        drawPawPrint(print.x, print.y, print.opacity);
    });
}

// 绘制单个狗脚印
function drawPawPrint(x, y, opacity) {
    const size = GRID_SIZE * 0.6;
    const centerX = x + GRID_SIZE / 2;
    const centerY = y + GRID_SIZE / 2;
    
    ctx.save();
    ctx.globalAlpha = opacity;
    
    // 主掌垫
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(centerX, centerY, size / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // 脚趾
    const toePositions = [
        { x: centerX - size / 3, y: centerY - size / 3 },
        { x: centerX, y: centerY - size / 2.5 },
        { x: centerX + size / 3, y: centerY - size / 3 },
        { x: centerX - size / 2.5, y: centerY + size / 5 },
        { x: centerX + size / 2.5, y: centerY + size / 5 }
    ];
    
    ctx.fillStyle = '#00ffff';
    toePositions.forEach(toe => {
        ctx.beginPath();
        ctx.arc(toe.x, toe.y, size / 6, 0, Math.PI * 2);
        ctx.fill();
    });
    
    ctx.restore();
}

// 绘制蛇
function drawSnake() {
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        
        if (i === 0) {
            // 蛇头 - 柴犬头形状
            drawDogHead(segment.x, segment.y);
        } else {
            // 蛇身 - 科技感荧光色
            drawSnakeSegment(segment.x, segment.y, i);
        }
    }
}

// 绘制蛇头（柴犬头）
function drawDogHead(x, y) {
    // 头部主体
    const gradient = ctx.createLinearGradient(x, y, x + GRID_SIZE, y + GRID_SIZE);
    gradient.addColorStop(0, '#00ff41');
    gradient.addColorStop(1, '#00ffff');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, GRID_SIZE / 1.8, 0, Math.PI * 2);
    ctx.fill();
    
    // 眼睛
    ctx.fillStyle = '#000000';
    const eyeSize = GRID_SIZE / 6;
    const eyeOffset = GRID_SIZE / 4;
    
    if (direction === 'right') {
        ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
    } else if (direction === 'left') {
        ctx.fillRect(x + eyeOffset, y + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(x + eyeOffset, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
    } else if (direction === 'up') {
        ctx.fillRect(x + eyeOffset, y + eyeOffset, eyeSize, eyeSize);
        ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + eyeOffset, eyeSize, eyeSize);
    } else if (direction === 'down') {
        ctx.fillRect(x + eyeOffset, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
        ctx.fillRect(x + GRID_SIZE - eyeOffset - eyeSize, y + GRID_SIZE - eyeOffset - eyeSize, eyeSize, eyeSize);
    }
    
    // 鼻子
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, GRID_SIZE / 8, 0, Math.PI * 2);
    ctx.fill();
    
    // 发光边框
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + GRID_SIZE / 2, y + GRID_SIZE / 2, GRID_SIZE / 1.8, 0, Math.PI * 2);
    ctx.stroke();
}

// 绘制蛇身
function drawSnakeSegment(x, y, index) {
    // 渐变颜色，根据位置变化
    const hue = (index * 5) % 360;
    const gradient = ctx.createLinearGradient(x, y, x + GRID_SIZE, y + GRID_SIZE);
    gradient.addColorStop(0, `hsl(${hue}, 100%, 50%)`);
    gradient.addColorStop(1, `hsl(${(hue + 60) % 360}, 100%, 50%)`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, GRID_SIZE, GRID_SIZE);
    
    // 发光边框
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, GRID_SIZE, GRID_SIZE);
    
    // 添加内部发光效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(x + 2, y + 2, GRID_SIZE - 4, GRID_SIZE - 4);
}

// 绘制食物
function drawFood() {
    // 食物主体 - 骨头形状
    ctx.save();
    
    // 移动到食物中心
    ctx.translate(food.x + GRID_SIZE / 2, food.y + GRID_SIZE / 2);
    
    // 骨头形状
    ctx.fillStyle = '#ff00ff';
    
    // 骨头中间
    ctx.fillRect(-GRID_SIZE / 6, -GRID_SIZE / 2, GRID_SIZE / 3, GRID_SIZE);
    
    // 骨头两端
    ctx.fillRect(-GRID_SIZE / 2, -GRID_SIZE / 4, GRID_SIZE, GRID_SIZE / 2);
    
    // 发光效果
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 10;
    
    // 重置变换
    ctx.restore();
    
    // 食物中心发光点
    ctx.fillStyle = '#00ff41';
    ctx.beginPath();
    ctx.arc(food.x + GRID_SIZE / 2, food.y + GRID_SIZE / 2, GRID_SIZE / 8, 0, Math.PI * 2);
    ctx.fill();
}

// 更新分数
function updateScore() {
    document.getElementById('score').textContent = score;
}

// 结束游戏
function endGame() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    // 显示游戏结束界面
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.add('show');
}

// 重新开始游戏
function restartGame() {
    // 隐藏游戏结束界面
    document.getElementById('gameOver').classList.remove('show');
    
    // 重置游戏
    resetSnake();
    generateFood();
    pawPrints = []; // 清空脚印
    
    // 开始游戏
    startGame();
}

// 处理键盘事件
function handleKeyPress(e) {
    // 防止默认行为
    e.preventDefault();
    
    switch(e.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('load', initGame);
