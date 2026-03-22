/**
 * 柳编数字工坊 - 编织核心引擎
 * 实现经纬网格、柳条渲染、压一挑一算法、放置动画
 */

class WeavingCanvas {
    constructor(canvasElement) {
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d');
        
        // 网格参数
        this.warpCount = 8;      // 经线数量（竖线）
        this.weftCount = 6;      // 纬线行数（横线数量）
        this.startX = 60;
        this.startY = 60;
        this.cellWidth = 42;
        this.cellHeight = 48;
        
        // 编织数据
        this.wefts = [];          // 存储所有放置的柳条（纬线）
        this.currentTechnique = 'plain';  // 当前编织技法
        
        // 动画状态
        this.isAnimating = false;
        this.animationQueue = [];
        
        // 回调函数
        this.onWeftPlaced = null;
        
        // 初始化
        this.setupCanvas();
        this.bindEvents();
    }
    
    /**
     * 设置画布尺寸和网格参数
     */
    setupCanvas() {
        const container = this.canvas.parentElement;
        const containerWidth = Math.min(container.clientWidth - 40, 700);
        const containerHeight = 420;
        
        this.canvas.width = containerWidth;
        this.canvas.height = containerHeight;
        
        // 动态计算网格位置（居中）
        const totalWidth = (this.warpCount - 1) * this.cellWidth;
        this.startX = (this.canvas.width - totalWidth) / 2;
        this.startY = 50;
        
        this.render();
    }
    
    /**
     * 添加柳条（纬线）- 触发动画
     * @param {string} color 柳条颜色
     * @param {number} thickness 柳条粗细
     * @param {number} rowIndex 指定行号，不指定则自动找空行
     */
    addWeft(color, thickness, rowIndex = null) {
        // 自动寻找空行
        if (rowIndex === null) {
            rowIndex = this.findEmptyRow();
        }
        
        if (rowIndex === -1) {
            this.showMessage('画布已满，请先清空');
            return null;
        }
        
        // 检查该行是否已有柳条
        if (this.wefts.some(w => w.row === rowIndex)) {
            rowIndex = this.findEmptyRow();
            if (rowIndex === -1) return null;
        }
        
        // 创建柳条对象
        const newWeft = {
            id: Date.now() + Math.random(),
            row: rowIndex,
            color: color || '#6F8C3B',
            thickness: thickness || 12,
            timestamp: Date.now()
        };
        
        // 添加到数组并按行排序
        this.wefts.push(newWeft);
        this.wefts.sort((a, b) => a.row - b.row);
        
        // 触发放置动画
        this.triggerPlaceAnimation(newWeft);
        
        // 重新渲染
        this.render();
        
        // 触发回调
        if (this.onWeftPlaced) {
            this.onWeftPlaced(newWeft);
        }
        
        return newWeft;
    }
    
    /**
     * 寻找第一个空行
     */
    findEmptyRow() {
        const occupiedRows = this.wefts.map(w => w.row);
        for (let i = 0; i < this.weftCount; i++) {
            if (!occupiedRows.includes(i)) {
                return i;
            }
        }
        return -1;
    }
    
    /**
     * 触发柳条放置动画 - 水墨扩散+金色粒子
     */
    triggerPlaceAnimation(weft) {
        if (this.isAnimating) {
            this.animationQueue.push(weft);
            return;
        }
        
        this.isAnimating = true;
        
        // 计算柳条放置的Y坐标
        const y = this.startY + weft.row * this.cellHeight;
        
        // 播放动画
        this.playPlaceAnimation(y, weft.color, () => {
            this.isAnimating = false;
            
            // 处理队列中的下一个动画
            if (this.animationQueue.length > 0) {
                const next = this.animationQueue.shift();
                this.triggerPlaceAnimation(next);
            }
        });
    }
    
    /**
     * 播放放置动画 - 水墨扩散效果
     */
    playPlaceAnimation(targetY, color, callback) {
        const startTime = performance.now();
        const duration = 550;
        
        // 保存当前画布内容
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.drawImage(this.canvas, 0, 0);
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(1, elapsed / duration);
            
            // 缓动函数 - easeOutCubic，优雅自然
            const easeOut = 1 - Math.pow(1 - progress, 3);
            
            // 恢复原始画面
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.drawImage(tempCanvas, 0, 0);
            
            // 1. 水墨晕染扩散圆环
            const radius = 35 * easeOut;
            const alpha = 0.55 * (1 - easeOut * 0.6);
            
            this.ctx.save();
            
            // 绘制多层扩散墨韵
            for (let i = 0; i < 3; i++) {
                const r = radius - i * 10;
                if (r <= 0) continue;
                this.ctx.beginPath();
                this.ctx.ellipse(
                    this.canvas.width / 2 + Math.sin(elapsed * 0.012) * 3,
                    targetY + Math.cos(elapsed * 0.01) * 2,
                    r, r * 0.85, 0, 0, Math.PI * 2
                );
                this.ctx.fillStyle = `rgba(140, 100, 70, ${0.2 * (1 - easeOut * 0.5)})`;
                this.ctx.fill();
            }
            
            // 2. 柳条从透明到显现
            const appearProgress = Math.min(1, easeOut * 1.6);
            const rectX = this.startX - 8;
            const rectY = targetY - weft.thickness / 2;
            const rectWidth = (this.warpCount - 1) * this.cellWidth + 16;
            
            this.ctx.fillStyle = color;
            this.ctx.globalAlpha = appearProgress * 0.92;
            this.ctx.fillRect(rectX, rectY, rectWidth, weft.thickness);
            
            // 3. 金色粒子飘落效果（诗意点缀）
            if (progress < 0.75) {
                for (let i = 0; i < 10; i++) {
                    const particleX = this.startX + (i * this.cellWidth) + (Math.sin(elapsed * 0.02 + i) * 6);
                    const particleY = targetY + (Math.sin(elapsed * 0.025 + i * 2) * 8);
                    this.ctx.beginPath();
                    this.ctx.arc(particleX, particleY, 2.5 * (1 - progress * 0.5), 0, Math.PI * 2);
                    this.ctx.fillStyle = `rgba(218, 175, 80, ${0.55 * (1 - progress)})`;
                    this.ctx.fill();
                }
            }
            
            // 4. 添加"墨点"效果
            if (progress < 0.6) {
                for (let i = 0; i < 5; i++) {
                    const offsetX = (Math.random() - 0.5) * 60;
                    const offsetY = (Math.random() - 0.5) * 25;
                    this.ctx.beginPath();
                    this.ctx.arc(
                        this.canvas.width / 2 + offsetX,
                        targetY + offsetY,
                        Math.random() * 4 + 1,
                        0, Math.PI * 2
                    );
                    this.ctx.fillStyle = `rgba(100, 70, 45, ${0.2 * (1 - progress)})`;
                    this.ctx.fill();
                }
            }
            
            this.ctx.globalAlpha = 1;
            this.ctx.restore();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // 动画完成，重新完整渲染
                this.render();
                if (callback) callback();
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    /**
     * 渲染编织效果 - 实现"压一挑一"视觉效果
     */
    render() {
        if (!this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 1. 绘制宣纸基底纹理
        this.drawPaperBase();
        
        // 2. 绘制经线（竖线）- 根据柳条位置显示压挑效果
        this.drawWarps();
        
        // 3. 绘制纬线（柳条）
        this.drawWefts();
        
        // 4. 绘制淡雅辅助网格线
        this.drawGridLines();
    }
    
    /**
     * 绘制宣纸基底纹理
     */
    drawPaperBase() {
        // 宣纸底色
        this.ctx.fillStyle = '#FEF9EF';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 添加细腻噪点，模拟手工纸质感
        for (let i = 0; i < 600; i++) {
            this.ctx.fillStyle = `rgba(100, 75, 50, ${Math.random() * 0.06})`;
            this.ctx.fillRect(
                Math.random() * this.canvas.width,
                Math.random() * this.canvas.height,
                1, 1
            );
        }
        
        // 添加纤维纹理
        this.ctx.beginPath();
        this.ctx.strokeStyle = 'rgba(120, 85, 55, 0.04)';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i < 80; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(Math.random() * this.canvas.width, Math.random() * this.canvas.height);
            this.ctx.lineTo(
                Math.random() * this.canvas.width,
                Math.random() * this.canvas.height
            );
            this.ctx.stroke();
        }
    }
    
    /**
     * 绘制经线 - 实现压一挑一的视觉呈现
     */
    drawWarps() {
        const warpPositions = [];
        for (let i = 0; i < this.warpCount; i++) {
            warpPositions.push(this.startX + i * this.cellWidth);
        }
        
        for (let col = 0; col < this.warpCount; col++) {
            const x = warpPositions[col];
            
            // 获取影响这根经线的所有柳条（根据平编规则）
            const affectingWefts = this.wefts.filter(weft => {
                // 平编规则：奇数列压，偶数列挑（或反之，营造编织感）
                const isWarpOver = (col % 2 === weft.row % 2);
                return isWarpOver;
            });
            
            // 按行排序
            affectingWefts.sort((a, b) => a.row - b.row);
            
            this.ctx.beginPath();
            this.ctx.strokeStyle = '#8B7355';
            this.ctx.lineWidth = 1.8;
            this.ctx.setLineDash([]);
            
            let currentY = this.startY;
            const endY = this.startY + (this.weftCount - 1) * this.cellHeight;
            
            for (let weft of affectingWefts) {
                const weftY = this.startY + weft.row * this.cellHeight;
                const weftTop = weftY - weft.thickness / 2 - 2;
                const weftBottom = weftY + weft.thickness / 2 + 2;
                
                // 绘制经线在柳条之上的部分
                if (currentY < weftTop) {
                    this.drawWarpSegment(x, currentY, x, weftTop);
                }
                
                // 在柳条位置绘制"压"的效果（断续或颜色变化）
                this.ctx.beginPath();
                this.ctx.strokeStyle = '#C9AE8A';
                this.ctx.lineWidth = 1.5;
                this.ctx.setLineDash([5, 4]);
                this.drawWarpSegment(x, weftTop + 2, x, weftBottom - 2);
                this.ctx.setLineDash([]);
                
                currentY = weftBottom;
            }
            
            // 绘制剩余部分
            if (currentY < endY) {
                this.ctx.beginPath();
                this.ctx.strokeStyle = '#8B7355';
                this.ctx.lineWidth = 1.8;
                this.ctx.setLineDash([]);
                this.drawWarpSegment(x, currentY, x, endY);
            }
        }
    }
    
    /**
     * 绘制单段经线
     */
    drawWarpSegment(x1, y1, x2, y2) {
        if (y2 - y1 < 2) return;
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
    }
    
    /**
     * 绘制所有柳条（纬线）
     */
    drawWefts() {
        for (let weft of this.wefts) {
            const y = this.startY + weft.row * this.cellHeight;
            const xStart = this.startX - 10;
            const width = (this.warpCount - 1) * this.cellWidth + 20;
            const thickness = weft.thickness;
            
            // 添加渐变，模拟柳条的自然质感
            const gradient = this.ctx.createLinearGradient(xStart, y - thickness/2, xStart + width, y + thickness/2);
            gradient.addColorStop(0, this.darkenColor(weft.color, 15));
            gradient.addColorStop(0.4, weft.color);
            gradient.addColorStop(0.7, this.lightenColor(weft.color, 20));
            gradient.addColorStop(1, this.darkenColor(weft.color, 10));
            
            this.ctx.fillStyle = gradient;
            this.ctx.shadowBlur = 3;
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
            this.ctx.fillRect(xStart, y - thickness/2, width, thickness);
            this.ctx.shadowBlur = 0;
            
            // 添加柳条纹理（细线）
            this.ctx.beginPath();
            this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
            this.ctx.lineWidth = 0.8;
            for (let i = -2; i <= 2; i++) {
                this.ctx.beginPath();
                this.ctx.moveTo(xStart + 10, y + i);
                this.ctx.lineTo(xStart + width - 10, y + i);
                this.ctx.stroke();
            }
        }
    }
    
    /**
     * 绘制辅助网格线（淡雅）
     */
    drawGridLines() {
        this.ctx.beginPath();
        this.ctx.strokeStyle = '#E2D4C2';
        this.ctx.lineWidth = 0.6;
        this.ctx.setLineDash([6, 5]);
        
        // 绘制横线
        for (let i = 0; i < this.weftCount; i++) {
            const y = this.startY + i * this.cellHeight;
            this.ctx.beginPath();
            this.ctx.moveTo(this.startX - 12, y);
            this.ctx.lineTo(this.startX + (this.warpCount - 1) * this.cellWidth + 12, y);
            this.ctx.stroke();
        }
        
        // 绘制竖线
        for (let i = 0; i < this.warpCount; i++) {
            const x = this.startX + i * this.cellWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.startY - 12);
            this.ctx.lineTo(x, this.startY + (this.weftCount - 1) * this.cellHeight + 12);
            this.ctx.stroke();
        }
        
        this.ctx.setLineDash([]);
    }
    
    /**
     * 颜色变亮
     */
    lightenColor(color, percent) {
        // 简单实现，保持颜色在绿色/棕色系内
        if (color === '#6F8C3B') return '#8AAB55';
        if (color === '#C4A27A') return '#D8BC94';
        if (color === '#B87C4F') return '#CF9A6B';
        if (color === '#A56336') return '#BE804A';
        if (color === '#8B5A2B') return '#A87744';
        return color;
    }
    
    /**
     * 颜色变暗
     */
    darkenColor(color, percent) {
        if (color === '#6F8C3B') return '#56702E';
        if (color === '#C4A27A') return '#A88662';
        if (color === '#B87C4F') return '#9A623F';
        if (color === '#A56336') return '#844E2A';
        if (color === '#8B5A2B') return '#6E4621';
        return color;
    }
    
    /**
     * 绑定画布事件（移动端拖拽）
     */
    bindEvents() {
        let isDragging = false;
        let dragWeft = null;
        let startY = 0;
        
        const getCanvasCoords = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const scaleX = this.canvas.width / rect.width;
            const scaleY = this.canvas.height / rect.height;
            
            let clientX, clientY;
            if (e.touches) {
                clientX = e.touches[0].clientX;
                clientY = e.touches[0].clientY;
            } else {
                clientX = e.clientX;
                clientY = e.clientY;
            }
            
            return {
                x: (clientX - rect.left) * scaleX,
                y: (clientY - rect.top) * scaleY
            };
        };
        
        const onStart = (e) => {
            e.preventDefault();
            const coords = getCanvasCoords(e);
            const clickedWeft = this.findWeftAtPosition(coords.x, coords.y);
            if (clickedWeft) {
                isDragging = true;
                dragWeft = clickedWeft;
                startY = coords.y;
                this.canvas.style.cursor = 'grabbing';
            }
        };
        
        const onMove = (e) => {
            if (isDragging && dragWeft) {
                e.preventDefault();
                const coords = getCanvasCoords(e);
                const deltaY = coords.y - startY;
                const rowHeight = this.cellHeight;
                const newRow = Math.round((coords.y - this.startY) / rowHeight);
                
                if (newRow >= 0 && newRow < this.weftCount && newRow !== dragWeft.row) {
                    // 检查目标行是否已被占用
                    if (!this.wefts.some(w => w.row === newRow && w.id !== dragWeft.id)) {
                        dragWeft.row = newRow;
                        this.wefts.sort((a, b) => a.row - b.row);
                        this.render();
                        startY = coords.y;
                    }
                }
            }
        };
        
        const onEnd = () => {
            if (isDragging) {
                isDragging = false;
                dragWeft = null;
                this.canvas.style.cursor = 'default';
                this.render();
            }
        };
        
        this.canvas.addEventListener('mousedown', onStart);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);
        this.canvas.addEventListener('touchstart', onStart);
        window.addEventListener('touchmove', onMove);
        window.addEventListener('touchend', onEnd);
    }
    
    /**
     * 查找指定位置的柳条
     */
    findWeftAtPosition(x, y) {
        for (let weft of this.wefts) {
            const weftY = this.startY + weft.row * this.cellHeight;
            const halfThick = weft.thickness / 2;
            if (Math.abs(y - weftY) < halfThick + 8) {
                return weft;
            }
        }
        return null;
    }
    
    /**
     * 清空所有柳条
     */
    clear() {
        this.wefts = [];
        this.render();
    }
    
    /**
     * 撤销最后添加的柳条
     */
    undo() {
        if (this.wefts.length > 0) {
            this.wefts.pop();
            this.render();
        }
    }
    
    /**
     * 获取画布状态（用于保存）
     */
    getState() {
        return {
            wefts: JSON.parse(JSON.stringify(this.wefts)),
            timestamp: Date.now()
        };
    }
    
    /**
     * 显示提示消息
     */
    showMessage(msg) {
        const toast = document.createElement('div');
        toast.className = 'poetry-toast';
        toast.innerHTML = `<div class="poetry-content"><span class="poetry-icon">📜</span><span>${msg}</span></div>`;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 1800);
    }
}