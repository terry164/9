const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// 设置 Canvas 宽高为窗口大小
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 监听窗口大小变化以调整 Canvas 尺寸
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // 注意：这里的球体位置不会自动调整，因为它们是动态移动的
});

const BALL_COUNT = 30; // *** 新增：球体的数量 ***
let score = 0;
let particles = [];
let balls = []; // *** 修改：从单个 ball 改为 balls 数组 ***

// --- 粒子类 (Particle Class) ---
class Particle {
    // 保持不变
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.radius = Math.random() * 3 + 1;
        this.color = color;
        // 随机速度，用于爆炸效果
        this.velocity = {
            x: (Math.random() - 0.5) * 4,
            y: (Math.random() - 0.5) * 4
        };
        this.alpha = 1; // 透明度
        this.friction = 0.99; // 摩擦力，使其减速
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= 0.02;
    }
}

// --- 球体类 (Ball Class) ---
class Ball {
    // 构造函数现在不接受参数，它自己初始化随机属性
    constructor() {
        this.radius = Math.random() * 15 + 15; // 随机大小 (15 到 30)
        this.color = `hsl(${Math.random() * 360}, 70%, 50%)`; // 随机颜色
        this.reset(); // 首次创建时也调用重置
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    update() {
        // 向上移动
        this.y += this.velocityY;

        // 碰到顶部后重置
        if (this.y < -this.radius) {
            this.reset();
        }
    }

    reset() {
        // 随机 X 轴位置，确保不超出画布边界
        this.x = Math.random() * (canvas.width - 2 * this.radius) + this.radius;
        // 从底部屏幕外随机位置开始
        this.y = canvas.height + this.radius + Math.random() * 500; 
        // 随机向上速度 (更快或更慢)
        this.velocityY = - (Math.random() * 1.5 + 0.5); 
    }
}

// --- 爆炸函数 (Explosion Function) ---
function createExplosion(x, y, color) {
    const particleCount = 50;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// --- 动画循环 (Animation Loop) ---
function animate() {
    requestAnimationFrame(animate);
    
    // 清空画布 (创建残影效果)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // *** 关键修改：遍历所有球体进行更新和绘制 ***
    balls.forEach(ball => {
        ball.update();
        ball.draw();
    });

    // 更新和绘制粒子，并移除已经消失的粒子
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
        
        if (particles[i].alpha <= 0.01) {
            particles.splice(i, 1);
            i--;
        }
    }
}

// --- 初始化和事件监听 (Initialization and Event Listener) ---

// *** 关键修改：使用循环创建 30 个球体 ***
function initBalls() {
    for (let i = 0; i < BALL_COUNT; i++) {
        balls.push(new Ball());
    }
}

initBalls(); // 首次创建 30 个球体实例

// 点击事件处理
canvas.addEventListener('click', (event) => {
    
    const clickX = event.clientX;
    const clickY = event.clientY;
    
    // *** 关键修改：遍历所有球体，检查是否有击中 ***
    for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i];
        
        // 检查点击是否在球体内 (圆形碰撞检测)
        const distance = Math.sqrt(
            (clickX - ball.x) ** 2 + (clickY - ball.y) ** 2
        );

        if (distance < ball.radius) {
            // 1. 创建爆炸效果
            createExplosion(ball.x, ball.y, ball.color);

            // 2. 增加分数
            score += 10;
            scoreElement.textContent = score;

            // 3. 重置被击中的球体，让它重新从底部出现
            ball.reset(); 
            
            // 只需要处理一次点击 (如果有多个球重叠，只算最上面的)
            break; 
        }
    }
});

// 启动动画
animate();