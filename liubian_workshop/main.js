/**
 * 柳编数字工坊 - 应用主控逻辑
 * 负责页面切换、事件绑定、数据管理
 */

// 全局变量
let weavingCanvas = null;
let currentWeavingCanvas = null;

// 知识数据
const knowledgeData = [
    {
        id: 1,
        title: '柳编·缘起',
        content: '柳编技艺，源起于新石器时代，距今已有七千余载。先民以杞柳之柔韧，编织生活之器用，承载农耕文明之智慧，是中华造物文化之瑰宝。',
        category: '历史',
        image: 'https://picsum.photos/id/104/400/240'
    },
    {
        id: 2,
        title: '平编·法度',
        content: '“压一挑一”乃柳编之基法。纬线穿梭于经线之间，一压一挑，往复循环，经纬交错，自成天地。此为本应用所呈现之核心技艺。',
        category: '技法',
        image: 'https://picsum.photos/id/90/400/240'
    },
    {
        id: 3,
        title: '柳材·天赐',
        content: '杞柳生于水畔，秋收冬藏，经浸泡去皮，方得柔韧之材。取之自然，用之自然，体现天人合一之东方哲思。',
        category: '材料',
        image: 'https://picsum.photos/id/110/400/240'
    },
    {
        id: 4,
        title: '柳编·器用',
        content: '昔时柳编为日常器用：菜篮、粮囤、簸箕、笸箩；今则升华为艺术珍品，承载生活美学，亦是环保家居之优选。',
        category: '用途',
        image: 'https://picsum.photos/id/96/400/240'
    },
    {
        id: 5,
        title: '柳编之乡',
        content: '中国柳编名扬四海，山东博兴、河北固安、河南固始、江苏阜宁皆为“柳编之乡”，各具风韵，技艺精湛。',
        category: '产地',
        image: 'https://picsum.photos/id/120/400/240'
    },
    {
        id: 6,
        title: '非遗·传承',
        content: '柳编被列入国家级非物质文化遗产名录。保护柳编，不仅是守护一门手艺，更是延续一份文化记忆与匠人精神。',
        category: '传承',
        image: 'https://picsum.photos/id/108/400/240'
    }
];

// 页面加载完成
document.addEventListener('DOMContentLoaded', function() {
    console.log('柳编数字工坊 · 雅集开启');
    
    // 初始化编织画布
    initWeavingCanvas();
    
    // 设置页面导航
    setupNavigation();
    
    // 加载知识卡片
    loadKnowledgeCards();
    
    // 设置材料架交互
    setupMaterialPalette();
    
    // 设置控制按钮
    setupControls();
    
    // 加载作品画廊
    loadGallery();
});

/**
 * 初始化编织画布
 */
function initWeavingCanvas() {
    const canvasElement = document.getElementById('weaving-canvas');
    if (!canvasElement) {
        console.error('找不到编织画布元素');
        return;
    }
    
    weavingCanvas = new WeavingCanvas(canvasElement);
    currentWeavingCanvas = weavingCanvas;
    
    // 设置柳条放置回调 - 播放诗意提示
    weavingCanvas.onWeftPlaced = function(weft) {
        playPoetryToast(weft);
    };
    
    // 窗口大小改变时重新调整画布
    window.addEventListener('resize', () => {
        setTimeout(() => {
            if (weavingCanvas && document.getElementById('weave-page').classList.contains('active')) {
                weavingCanvas.setupCanvas();
                weavingCanvas.render();
            }
        }, 100);
    });
}

/**
 * 播放诗意提示动画
 */
function playPoetryToast(weft) {
    // 创建诗意提示浮层
    const toast = document.createElement('div');
    toast.className = 'poetry-toast';
    
    const poetryLines = [
        '柳条落·经纬成',
        '一压一挑·自成章',
        '巧手织就·东方韵',
        '经纬交错·意蕴长',
        '柳丝轻舞·入画来'
    ];
    const randomPoetry = poetryLines[Math.floor(Math.random() * poetryLines.length)];
    
    toast.innerHTML = `
        <div class="poetry-content">
            <span class="poetry-icon">🎋</span>
            <span class="poetry-text">${randomPoetry}</span>
            <span class="poetry-icon">🍃</span>
        </div>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    
    // 创建水墨涟漪效果
    const canvas = document.getElementById('weaving-canvas');
    const rect = canvas.getBoundingClientRect();
    const ripple = document.createElement('div');
    ripple.className = 'ink-ripple';
    ripple.style.left = rect.left + rect.width / 2 + 'px';
    ripple.style.top = rect.top + 50 + weft.row * 48 + 'px';
    document.body.appendChild(ripple);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 500);
    }, 2200);
    
    setTimeout(() => ripple.remove(), 800);
}

/**
 * 设置页面导航
 */
function setupNavigation() {
    // 导航按钮点击
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const pageId = this.getAttribute('data-page');
            showPage(pageId);
        });
    });
    
    // 首页快速链接
    document.querySelectorAll('.link-card').forEach(card => {
        card.addEventListener('click', function() {
            const pageId = this.getAttribute('data-page');
            if (pageId) showPage(pageId);
        });
    });
    
    // 开始编织按钮
    const startBtn = document.getElementById('start-weaving-btn');
    if (startBtn) {
        startBtn.addEventListener('click', () => showPage('weave'));
    }
    
    // 前往编织按钮（在空画廊中）
    document.querySelectorAll('.to-weave-btn').forEach(btn => {
        btn.addEventListener('click', () => showPage('weave'));
    });
}

/**
 * 显示指定页面
 */
function showPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 更新导航按钮状态
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-page') === pageId) {
            btn.classList.add('active');
        }
    });
    
    // 切换到编织页时刷新画布尺寸
    if (pageId === 'weave' && weavingCanvas) {
        setTimeout(() => {
            weavingCanvas.setupCanvas();
            weavingCanvas.render();
            
            // 更新画布提示显示状态
            const hint = document.getElementById('canvas-hint');
            if (hint) {
                hint.style.display = weavingCanvas.wefts.length === 0 ? 'block' : 'none';
            }
        }, 100);
    }
    
    // 切换到画廊页时刷新
    if (pageId === 'gallery') {
        loadGallery();
    }
}

/**
 * 加载知识卡片
 */
function loadKnowledgeCards() {
    const container = document.getElementById('knowledge-container');
    if (!container) return;
    
    container.innerHTML = knowledgeData.map(item => `
        <div class="knowledge-card">
            <div class="card-image">
                <img src="${item.image}" alt="${item.title}" loading="lazy">
            </div>
            <div class="card-content">
                <span class="category-badge">${item.category}</span>
                <h3>${item.title}</h3>
                <p>${item.content}</p>
            </div>
        </div>
    `).join('');
}

/**
 * 设置材料架交互
 */
function setupMaterialPalette() {
    const materialStrips = document.querySelectorAll('.material-strip');
    
    materialStrips.forEach(strip => {
        // 点击添加柳条
        strip.addEventListener('click', function(e) {
            e.stopPropagation();
            if (!weavingCanvas) return;
            
            const color = this.getAttribute('data-color');
            const thickness = parseInt(this.getAttribute('data-thickness')) || 12;
            
            // 添加柳条
            const newWeft = weavingCanvas.addWeft(color, thickness);
            if (newWeft) {
                // 隐藏画布提示
                const hint = document.getElementById('canvas-hint');
                if (hint) hint.style.display = 'none';
            }
        });
    });
}

/**
 * 设置控制按钮
 */
function setupControls() {
    // 清空按钮
    const clearBtn = document.getElementById('clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (weavingCanvas) {
                if (weavingCanvas.wefts.length > 0 && confirm('清空画布，重新开始？')) {
                    weavingCanvas.clear();
                    const hint = document.getElementById('canvas-hint');
                    if (hint) hint.style.display = 'block';
                } else if (weavingCanvas.wefts.length === 0) {
                    weavingCanvas.showMessage('画布已然清空');
                }
            }
        });
    }
    
    // 撤销按钮
    const undoBtn = document.getElementById('undo-btn');
    if (undoBtn) {
        undoBtn.addEventListener('click', () => {
            if (weavingCanvas) {
                weavingCanvas.undo();
                const hint = document.getElementById('canvas-hint');
                if (hint && weavingCanvas.wefts.length === 0) {
                    hint.style.display = 'block';
                }
            }
        });
    }
    
    // 保存作品按钮
    const saveBtn = document.getElementById('save-to-gallery');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveCurrentWork);
    }
    
    // 分享按钮
    const shareBtn = document.getElementById('share-work');
    if (shareBtn) {
        shareBtn.addEventListener('click', showShareDialog);
    }
}

/**
 * 保存当前作品
 */
function saveCurrentWork() {
    if (!weavingCanvas || weavingCanvas.wefts.length === 0) {
        weavingCanvas.showMessage('请先编织一些柳条再珍藏吧');
        return;
    }
    
    const name = prompt('给您的作品取个雅致的名字', `柳编·${new Date().toLocaleTimeString().slice(0,5)}`);
    if (!name) return;
    
    // 获取画布预览图
    const canvas = document.getElementById('weaving-canvas');
    const previewDataUrl = canvas ? canvas.toDataURL('image/png') : null;
    
    // 保存作品数据
    const workData = {
        id: Date.now(),
        name: name,
        wefts: JSON.parse(JSON.stringify(weavingCanvas.wefts)),
        timestamp: new Date().toLocaleString('zh-CN'),
        preview: previewDataUrl
    };
    
    let works = JSON.parse(localStorage.getItem('liubian_works') || '[]');
    works.unshift(workData);
    localStorage.setItem('liubian_works', JSON.stringify(works));
    
    // 显示成功提示
    const toast = document.createElement('div');
    toast.className = 'poetry-toast';
    toast.innerHTML = `<div class="poetry-content"><span class="poetry-icon">📦</span><span>「${name}」已珍藏于藏珍阁</span></div>`;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 500);
    }, 2000);
}

/**
 * 加载作品画廊
 */
function loadGallery() {
    const container = document.getElementById('gallery-container');
    if (!container) return;
    
    const works = JSON.parse(localStorage.getItem('liubian_works') || '[]');
    
    if (works.length === 0) {
        container.innerHTML = `
            <div class="empty-gallery">
                <i class="far fa-folder-open"></i>
                <p>作品集尚空，待君来填</p>
                <button class="to-weave-btn" data-page="weave">前往编织</button>
            </div>
        `;
        
        // 绑定前往编织按钮
        const toWeaveBtn = container.querySelector('.to-weave-btn');
        if (toWeaveBtn) {
            toWeaveBtn.addEventListener('click', () => showPage('weave'));
        }
        return;
    }
    
    container.innerHTML = works.map(work => `
        <div class="gallery-card" data-id="${work.id}">
            <div class="gallery-preview">
                ${work.preview ? `<img src="${work.preview}" alt="${work.name}">` : 
                  '<div style="background:#E8DDCF;width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="fas fa-leaf" style="color:#C9AD7A;font-size:2rem;"></i></div>'}
            </div>
            <div class="gallery-info">
                <h4>${escapeHtml(work.name)}</h4>
                <p class="gallery-date">${work.timestamp}</p>
                <div class="gallery-actions-mini">
                    <button class="delete-work" data-id="${work.id}"><i class="fas fa-trash-alt"></i> 焚</button>
                </div>
            </div>
        </div>
    `).join('');
    
    // 绑定删除事件
    container.querySelectorAll('.delete-work').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute('data-id'));
            deleteWork(id);
        });
    });
}

/**
 * 删除作品
 */
function deleteWork(id) {
    if (confirm('确定要焚毁这件作品吗？')) {
        let works = JSON.parse(localStorage.getItem('liubian_works') || '[]');
        works = works.filter(w => w.id !== id);
        localStorage.setItem('liubian_works', JSON.stringify(works));
        loadGallery();
        
        // 显示删除提示
        const toast = document.createElement('div');
        toast.className = 'poetry-toast';
        toast.innerHTML = `<div class="poetry-content"><span class="poetry-icon">🔥</span><span>作品已焚，归于尘土</span></div>`;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 1500);
    }
}

/**
 * 显示分享对话框
 */
function showShareDialog() {
    const dialog = document.createElement('div');
    dialog.className = 'share-dialog';
    dialog.innerHTML = `
        <div class="share-dialog-content">
            <div class="share-header">
                <h3><i class="fas fa-share-alt"></i> 分享雅意</h3>
                <button class="close-share"><i class="fas fa-times"></i></button>
            </div>
            <div class="share-body">
                <p>截屏珍藏，分享至友</p>
                <div class="share-methods">
                    <div class="share-method" id="screenshot-method">
                        <i class="fas fa-camera"></i>
                        <span>手机截屏</span>
                        <small>同时按电源键+音量减</small>
                    </div>
                    <div class="share-method" id="save-image-method">
                        <i class="fas fa-download"></i>
                        <span>保存图片</span>
                        <small>长按画布保存</small>
                    </div>
                </div>
                <p style="margin-top: 20px; font-size: 0.7rem; color: #B8A688;">将您的柳编作品分享至朋友圈，让更多人感受非遗之美</p>
            </div>
        </div>
    `;
    
    document.body.appendChild(dialog);
    
    // 关闭对话框
    const closeBtn = dialog.querySelector('.close-share');
    closeBtn.addEventListener('click', () => dialog.remove());
    
    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.remove();
    });
    
    // 截图提示
    const screenshotMethod = dialog.querySelector('#screenshot-method');
    if (screenshotMethod) {
        screenshotMethod.addEventListener('click', () => {
            dialog.remove();
            const toast = document.createElement('div');
            toast.className = 'poetry-toast';
            toast.innerHTML = `<div class="poetry-content"><span class="poetry-icon">📸</span><span>请使用设备截屏功能保存作品</span></div>`;
            document.body.appendChild(toast);
            setTimeout(() => toast.classList.add('show'), 10);
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 2000);
            }, 2000);
        });
    }
    
    // 保存图片提示
    const saveImageMethod = dialog.querySelector('#save-image-method');
    if (saveImageMethod) {
        saveImageMethod.addEventListener('click', () => {
            dialog.remove();
            const toast = document.createElement('div');
            toast.className = 'poetry-toast';
            toast.innerHTML = `<div class="poetry-content"><span class="poetry-icon">💾</span><span>长按画布即可保存图片</span></div>`;
            document.body.appendChild(toast);
            setTimeout(() => toast.classList.add('show'), 10);
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 2000);
            }, 2000);
        });
    }
}

/**
 * HTML转义
 */
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}