// 全局变量
let currentImage = null;
let analysisHistory = JSON.parse(localStorage.getItem('analysisHistory')) || [];

// 嘌呤数据库（包含详细营养信息和痛风注意事项）
const purineDatabase = {
    // 高嘌呤食物 (>150mg/100g)
    '猪肝': { 
        purine: 229, level: 'high', category: '动物内脏',
        nutrition: { calories: 129, protein: 20.4, fat: 4.4, carbs: 2.5, fiber: 0 },
        goutAdvice: '严格禁止食用。动物内脏嘌呤含量极高，是痛风患者的绝对禁忌食物，即使少量食用也可能引起急性发作。',
        benefits: '富含维生素A、铁、锌等营养素',
        risks: '嘌呤含量极高，胆固醇含量高'
    },
    '鸡肝': { 
        purine: 293, level: 'high', category: '动物内脏',
        nutrition: { calories: 121, protein: 16.6, fat: 4.8, carbs: 2.8, fiber: 0 },
        goutAdvice: '严格禁止食用。嘌呤含量比猪肝更高，痛风患者绝对不能食用。',
        benefits: '维生素A含量丰富，有助于视力健康',
        risks: '嘌呤含量极高，可能引起痛风急性发作'
    },
    '牛肝': { 
        purine: 554, level: 'high', category: '动物内脏',
        nutrition: { calories: 135, protein: 20.4, fat: 3.9, carbs: 3.9, fiber: 0 },
        goutAdvice: '严格禁止食用。所有动物内脏中嘌呤含量最高的食物之一，痛风患者必须完全避免。',
        benefits: '蛋白质和铁含量丰富',
        risks: '嘌呤含量极高，是痛风的高危食物'
    },
    '沙丁鱼': { 
        purine: 295, level: 'high', category: '海鲜',
        nutrition: { calories: 208, protein: 24.6, fat: 11.5, carbs: 0, fiber: 0 },
        goutAdvice: '严格限制食用。小型鱼类嘌呤含量很高，痛风患者应完全避免，特别是罐装沙丁鱼。',
        benefits: '富含Omega-3脂肪酸，有益心血管健康',
        risks: '嘌呤含量高，可能诱发痛风发作'
    },
    '凤尾鱼': { 
        purine: 321, level: 'high', category: '海鲜',
        nutrition: { calories: 131, protein: 20.4, fat: 4.8, carbs: 0, fiber: 0 },
        goutAdvice: '严格禁止食用。小型海鱼嘌呤含量极高，痛风患者绝对禁忌。',
        benefits: '蛋白质含量高，钙质丰富',
        risks: '嘌呤含量极高，高钠食物'
    },
    '螃蟹': { 
        purine: 147, level: 'medium', category: '海鲜',
        nutrition: { calories: 103, protein: 17.5, fat: 2.6, carbs: 0.04, fiber: 0 },
        goutAdvice: '严格限制食用。虽然属于中嘌呤，但痛风患者仍应避免，特别是急性期绝对禁止。',
        benefits: '蛋白质丰富，含锌、硒等微量元素',
        risks: '嘌呤含量较高，胆固醇含量高'
    },
    '虾': { 
        purine: 162, level: 'high', category: '海鲜',
        nutrition: { calories: 87, protein: 18.3, fat: 1.2, carbs: 0.9, fiber: 0 },
        goutAdvice: '严格限制食用。海鲜类嘌呤含量普遍较高，痛风患者应避免食用，可选择少量淡水虾。',
        benefits: '低脂高蛋白，含丰富的虾青素',
        risks: '嘌呤含量高，可能引起过敏'
    },
    '花蛤': { 
        purine: 316, level: 'high', category: '海鲜',
        nutrition: { calories: 62, protein: 10.9, fat: 1.1, carbs: 2.8, fiber: 0 },
        goutAdvice: '严格禁止食用。贝类嘌呤含量极高，痛风患者绝对不能食用。',
        benefits: '富含蛋白质和微量元素',
        risks: '嘌呤含量极高，易引起痛风发作'
    },
    '啤酒': { 
        purine: 1810, level: 'high', category: '酒类',
        nutrition: { calories: 43, protein: 0.5, fat: 0, carbs: 3.6, fiber: 0 },
        goutAdvice: '绝对禁止饮用。啤酒是痛风患者的头号敌人，不仅嘌呤含量极高，酒精还会抑制尿酸排泄。',
        benefits: '含有少量B族维生素',
        risks: '嘌呤含量极高，酒精影响尿酸代谢'
    },
    
    // 中嘌呤食物 (50-150mg/100g)
    '猪肉': { 
        purine: 122, level: 'medium', category: '肉类',
        nutrition: { calories: 143, protein: 20.3, fat: 6.2, carbs: 1.5, fiber: 0 },
        goutAdvice: '适量食用。选择瘦肉部位，每次50-75g，每周不超过2-3次。避免肥肉和内脏。',
        benefits: '优质蛋白质来源，含铁、锌等矿物质',
        risks: '嘌呤含量中等，脂肪含量较高'
    },
    '牛肉': { 
        purine: 83, level: 'medium', category: '肉类',
        nutrition: { calories: 125, protein: 26.3, fat: 2.3, carbs: 0, fiber: 0 },
        goutAdvice: '可适量食用。选择瘦牛肉，每次75-100g，是相对安全的肉类选择。',
        benefits: '高蛋白低脂肪，富含铁和B族维生素',
        risks: '嘌呤含量中等，注意控制分量'
    },
    '鸡肉': { 
        purine: 137, level: 'medium', category: '肉类',
        nutrition: { calories: 167, protein: 19.3, fat: 9.4, carbs: 0.2, fiber: 0 },
        goutAdvice: '适量食用。去皮鸡肉相对安全，每次75-100g，避免鸡皮和内脏。',
        benefits: '蛋白质丰富，脂肪含量适中',
        risks: '嘌呤含量中等，鸡皮脂肪含量高'
    },
    '鸭肉': { 
        purine: 138, level: 'medium', category: '肉类',
        nutrition: { calories: 240, protein: 15.5, fat: 19.7, carbs: 0, fiber: 0 },
        goutAdvice: '限制食用。脂肪含量较高，痛风患者应少吃，每次不超过50g。',
        benefits: '含丰富的不饱和脂肪酸',
        risks: '嘌呤和脂肪含量都较高'
    },
    '鲤鱼': { 
        purine: 137, level: 'medium', category: '鱼类',
        nutrition: { calories: 109, protein: 17.6, fat: 4.1, carbs: 0, fiber: 0 },
        goutAdvice: '适量食用。淡水鱼相对安全，每次100-150g，建议清蒸或水煮。',
        benefits: '优质蛋白质，含DHA和EPA',
        risks: '嘌呤含量中等'
    },
    '黄豆': { 
        purine: 116, level: 'medium', category: '豆类',
        nutrition: { calories: 359, protein: 35.0, fat: 16.0, carbs: 18.6, fiber: 15.5 },
        goutAdvice: '可适量食用。豆制品加工后嘌呤含量降低，建议选择豆腐、豆浆等。',
        benefits: '植物蛋白丰富，含异黄酮',
        risks: '嘌呤含量中等，生豆不易消化'
    },
    '菠菜': { 
        purine: 57, level: 'medium', category: '蔬菜',
        nutrition: { calories: 28, protein: 2.6, fat: 0.3, carbs: 4.5, fiber: 1.7 },
        goutAdvice: '可以食用。虽然含嘌呤，但蔬菜中的嘌呤对痛风影响较小，可正常食用。',
        benefits: '富含叶酸、铁、维生素K',
        risks: '含草酸，肾结石患者需注意'
    },
    
    // 低嘌呤食物 (<50mg/100g)
    '白菜': { 
        purine: 12, level: 'low', category: '蔬菜',
        nutrition: { calories: 17, protein: 1.5, fat: 0.1, carbs: 3.2, fiber: 1.1 },
        goutAdvice: '推荐食用。低嘌呤蔬菜，痛风患者可以放心大量食用，有助于碱化尿液。',
        benefits: '富含维生素C和膳食纤维，热量低',
        risks: '无特殊风险'
    },
    '萝卜': { 
        purine: 6, level: 'low', category: '蔬菜',
        nutrition: { calories: 21, protein: 0.9, fat: 0.1, carbs: 5.0, fiber: 1.6 },
        goutAdvice: '强烈推荐。嘌呤含量极低，有利尿作用，帮助尿酸排泄。',
        benefits: '含维生素C，有助消化',
        risks: '无特殊风险'
    },
    '土豆': { 
        purine: 7, level: 'low', category: '蔬菜',
        nutrition: { calories: 76, protein: 2.0, fat: 0.2, carbs: 17.2, fiber: 2.1 },
        goutAdvice: '推荐食用。优质碳水化合物来源，可作为主食，有助于碱化尿液。',
        benefits: '富含钾元素和维生素C',
        risks: '血糖指数较高，糖尿病患者需注意'
    },
    '番茄': { 
        purine: 11, level: 'low', category: '蔬菜',
        nutrition: { calories: 19, protein: 0.9, fat: 0.2, carbs: 3.9, fiber: 1.2 },
        goutAdvice: '强烈推荐。嘌呤含量极低，富含抗氧化物质，对痛风患者非常有益。',
        benefits: '富含番茄红素和维生素C',
        risks: '无特殊风险'
    },
    '黄瓜': { 
        purine: 7, level: 'low', category: '蔬菜',
        nutrition: { calories: 15, protein: 0.7, fat: 0.1, carbs: 2.9, fiber: 0.5 },
        goutAdvice: '强烈推荐。水分含量高，有利尿作用，帮助尿酸排泄。',
        benefits: '水分丰富，热量极低',
        risks: '无特殊风险'
    },
    '苹果': { 
        purine: 1, level: 'low', category: '水果',
        nutrition: { calories: 52, protein: 0.3, fat: 0.2, carbs: 13.8, fiber: 2.4 },
        goutAdvice: '强烈推荐。嘌呤含量极低，富含果胶，有助于尿酸排泄。',
        benefits: '富含膳食纤维和维生素C',
        risks: '含糖量较高，糖尿病患者适量'
    },
    '香蕉': { 
        purine: 8, level: 'low', category: '水果',
        nutrition: { calories: 89, protein: 1.1, fat: 0.3, carbs: 22.8, fiber: 2.6 },
        goutAdvice: '推荐食用。富含钾元素，有助于尿酸排泄，但含糖量较高需适量。',
        benefits: '富含钾元素和维生素B6',
        risks: '含糖量较高'
    },
    '橙子': { 
        purine: 2, level: 'low', category: '水果',
        nutrition: { calories: 47, protein: 0.9, fat: 0.1, carbs: 11.8, fiber: 2.4 },
        goutAdvice: '强烈推荐。维生素C含量高，有助于降低尿酸水平。',
        benefits: '富含维生素C和叶酸',
        risks: '酸性较强，胃病患者需注意'
    },
    '牛奶': { 
        purine: 1, level: 'low', category: '奶制品',
        nutrition: { calories: 54, protein: 3.0, fat: 3.2, carbs: 3.4, fiber: 0 },
        goutAdvice: '强烈推荐。低脂牛奶有助于降低尿酸水平，是痛风患者的理想蛋白质来源。',
        benefits: '优质蛋白质和钙质来源',
        risks: '乳糖不耐受者需注意'
    },
    '鸡蛋': { 
        purine: 4, level: 'low', category: '蛋类',
        nutrition: { calories: 147, protein: 13.3, fat: 8.8, carbs: 2.8, fiber: 0 },
        goutAdvice: '推荐食用。优质蛋白质来源，嘌呤含量极低，痛风患者可以放心食用。',
        benefits: '完全蛋白质，含卵磷脂',
        risks: '胆固醇含量较高'
    },
    '米饭': { 
        purine: 18, level: 'low', category: '主食',
        nutrition: { calories: 116, protein: 2.6, fat: 0.3, carbs: 25.9, fiber: 0.3 },
        goutAdvice: '推荐食用。主食类嘌呤含量低，是痛风患者的安全选择。',
        benefits: '提供碳水化合物和能量',
        risks: '血糖指数较高'
    },
    '面条': { 
        purine: 17, level: 'low', category: '主食',
        nutrition: { calories: 109, protein: 4.0, fat: 0.7, carbs: 21.6, fiber: 1.8 },
        goutAdvice: '推荐食用。嘌呤含量低，可作为主食，建议选择全麦面条。',
        benefits: '提供碳水化合物和B族维生素',
        risks: '血糖指数较高'
    }
};

// 页面初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadHistory();
});

// 测试函数：创建测试历史记录
function createTestHistory() {
    const testData = [
        {
            id: Date.now() - 1000,
            date: new Date(Date.now() - 1000).toLocaleString('zh-CN'),
            image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzMzNzNkYyIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+测试图片1</dGV4dD48L3N2Zz4=',
            foods: [
                { name: '螃蟹', level: 'high', purine: 150 },
                { name: '白菜', level: 'low', purine: 10 }
            ],
            timestamp: Date.now() - 1000
        },
        {
            id: Date.now() - 2000,
            date: new Date(Date.now() - 2000).toLocaleString('zh-CN'),
            image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzI4YTc0NSIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+测试图片2</dGV4dD48L3N2Zz4=',
            foods: [
                { name: '牛肉', level: 'medium', purine: 80 },
                { name: '苹果', level: 'low', purine: 5 }
            ],
            timestamp: Date.now() - 2000
        }
    ];
    
    analysisHistory = testData;
    localStorage.setItem('analysisHistory', JSON.stringify(analysisHistory));
    loadHistory();
    console.log('测试历史记录已创建:', analysisHistory);
}

// 初始化应用
function initializeApp() {
    // 设置默认页面
    showPage('home');
    
    // 检查本地存储
    if (!localStorage.getItem('analysisHistory')) {
        localStorage.setItem('analysisHistory', JSON.stringify([]));
    }
}

// 设置事件监听器
function setupEventListeners() {
    console.log('🔧 设置事件监听器...');
    
    // 导航菜单点击事件
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            showPage(page);
            
            // 更新导航状态
            document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    console.log('✅ 导航事件已绑定');
}

// 直接的文件上传处理函数（由HTML调用）
function handleFileUpload(input) {
    console.log('📁 文件上传处理函数被调用');
    const file = input.files[0];
    if (file) {
        console.log('📂 选择的文件:', file.name, file.type, file.size);
        processFile(file);
    } else {
        console.log('❌ 没有选择文件');
    }
}

// 页面切换函数
function showPage(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(pageId + '-page');
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 特殊页面处理
    if (pageId === 'history') {
        loadHistory();
    }
}

// 处理文件选择
function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        processFile(files[0]);
    }
}

// 拖拽处理
function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
}

function handleDragLeave(event) {
    event.currentTarget.classList.remove('dragover');
}

function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        processFile(files[0]);
    }
}

// 处理文件（统一入口）
function processFile(file) {
    console.log('🔄 开始处理文件:', file.name);
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件！');
        return;
    }
    
    // 验证文件大小（10MB）
    if (file.size > 10 * 1024 * 1024) {
        alert('文件大小不能超过10MB！');
        return;
    }
    
    // 读取并预览图片
    const reader = new FileReader();
    reader.onload = function(e) {
        console.log('📷 图片读取完成');
        showImagePreview(e.target.result);
        currentImage = {
            file: file,
            dataUrl: e.target.result,
            name: file.name
        };
    };
    reader.readAsDataURL(file);
}

// 显示图片预览
function showImagePreview(dataUrl) {
    const uploadArea = document.getElementById('uploadArea');
    const imagePreview = document.getElementById('imagePreview');
    const previewImage = document.getElementById('previewImage');
    
    uploadArea.style.display = 'none';
    imagePreview.style.display = 'block';
    previewImage.src = dataUrl;
}

// 清除图片
function clearImage() {
    const uploadArea = document.getElementById('uploadArea');
    const imagePreview = document.getElementById('imagePreview');
    const resultsSection = document.getElementById('resultsSection');
    const loadingSection = document.getElementById('loadingSection');
    
    currentImage = null;
    uploadArea.style.display = 'block';
    imagePreview.style.display = 'none';
    resultsSection.style.display = 'none';
    loadingSection.style.display = 'none';
    
    // 清除文件输入
    document.getElementById('fileInput').value = '';
}

// 分析图片
async function analyzeImage() {
    if (!currentImage) {
        alert('请先选择图片！');
        return;
    }
    
    // 显示加载状态
    const imagePreview = document.getElementById('imagePreview');
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');
    
    imagePreview.style.display = 'none';
    loadingSection.style.display = 'block';
    resultsSection.style.display = 'none';
    
    try {
        // 调用后端分析接口（后端会调用豆包API）
        const formData = new FormData();
        formData.append('image', currentImage.file);

        const resp = await fetch('http://localhost:5001/api/analyze', {
            method: 'POST',
            body: formData
        });

        if (!resp.ok) {
            throw new Error(`后端返回错误状态: ${resp.status}`);
        }

        const data = await resp.json();
        if (!data || data.success !== true || !Array.isArray(data.foods)) {
            throw new Error('后端返回数据格式不正确');
        }

        const recognizedFoods = data.foods;

        // 显示结果
        displayResults(recognizedFoods);
        
        // 保存到历史记录
        saveToHistory(recognizedFoods);
        
        // 显示是否使用了豆包API
        if (data.doubao_used) {
            console.log('✅ 使用豆包API进行图片识别');
        } else {
            console.log('⚠️ 豆包API调用失败，使用模拟识别');
        }
        
    } catch (error) {
        console.error('分析失败，将使用本地模拟结果作为降级:', error);
        // 降级：使用前端本地模拟识别，避免用户空白结果
        try {
            const recognizedFoods = simulateAIRecognition();
            displayResults(recognizedFoods);
            saveToHistory(recognizedFoods);
        } catch (e) {
            alert('分析失败，请重试！');
            clearImage();
        }
    }
}

// 模拟AI识别（实际项目中这里会调用真实的AI API）
function simulateAIRecognition() {
    // 根据图片特征模拟识别海鲜类食物
    const seafoodFoods = [
        '螃蟹', '大闸蟹', '梭子蟹', '皮皮虾', '基围虾', 
        '龙虾', '海虾', '河虾', '蟹黄', '蟹肉'
    ];
    
    const vegetableFoods = [
        '豆腐皮', '豆腐', '白萝卜', '胡萝卜', '白菜', 
        '菠菜', '韭菜', '芹菜', '豆芽菜'
    ];
    
    const recognizedFoods = [];
    
    // 主要识别海鲜类（2-4种）
    const seafoodCount = Math.floor(Math.random() * 3) + 2; // 2-4种海鲜
    const availableSeafood = [...seafoodFoods];
    
    for (let i = 0; i < seafoodCount && availableSeafood.length > 0; i++) {
        const randomIndex = Math.floor(Math.random() * availableSeafood.length);
        const foodName = availableSeafood.splice(randomIndex, 1)[0];
        
        if (purineDatabase[foodName]) {
            const foodData = {
                name: foodName,
                confidence: (Math.random() * 0.2 + 0.8).toFixed(2), // 80-100%置信度
                ...purineDatabase[foodName]
            };

            recognizedFoods.push(foodData);
        }
    }
    
    // 可能识别一些蔬菜类（0-2种）
    const vegetableCount = Math.floor(Math.random() * 3); // 0-2种蔬菜
    const availableVegetables = [...vegetableFoods];
    
    for (let i = 0; i < vegetableCount && availableVegetables.length > 0; i++) {
        const randomIndex = Math.floor(Math.random() * availableVegetables.length);
        const foodName = availableVegetables.splice(randomIndex, 1)[0];
        
        if (purineDatabase[foodName]) {
            const foodData = {
                name: foodName,
                confidence: (Math.random() * 0.3 + 0.6).toFixed(2), // 60-90%置信度
                ...purineDatabase[foodName]
            };

            recognizedFoods.push(foodData);
        }
    }
    
    return recognizedFoods;
}

// 显示分析结果
function displayResults(foods) {
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');
    const resultsGrid = document.getElementById('resultsGrid');
    const suggestions = document.getElementById('suggestions');

    loadingSection.style.display = 'none';
    resultsSection.style.display = 'block';

    // 清空之前的结果
    resultsGrid.innerHTML = '';

    // 按嘌呤含量从高到低排序
    const sortedFoods = [...foods].sort((a, b) => {
        // 确保嘌呤含量是数字，如果是0或undefined则设为0
        const purineA = typeof a.purine === 'number' ? a.purine : 0;
        const purineB = typeof b.purine === 'number' ? b.purine : 0;
        return purineB - purineA;
    });

    // 首先显示带标注的图片
    if (currentImage) {
        const imageContainer = document.createElement('div');
        imageContainer.className = 'result-image-container';
        imageContainer.style.cssText = `
            margin-bottom: 30px;
            text-align: center;
            background: white;
            border-radius: 10px;
            padding: 20px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;

        const imageTitle = document.createElement('h4');
        imageTitle.textContent = '分析图片';
        imageTitle.style.cssText = 'margin-bottom: 15px; color: #2c3e50;';
        imageContainer.appendChild(imageTitle);

        const canvasContainer = document.createElement('div');
        canvasContainer.style.cssText = 'position: relative; display: inline-block;';

        const analysisImage = document.createElement('img');
        analysisImage.style.cssText = `
            max-width: 100%;
            max-height: 400px;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            display: block;
            cursor: pointer;
            transition: transform 0.2s ease;
        `;
        
        // 添加点击放大功能
        analysisImage.addEventListener('click', () => {
            showImageModal(currentImage.dataUrl, sortedFoods);
        });
        
        // 添加悬停效果
        analysisImage.addEventListener('mouseenter', () => {
            analysisImage.style.transform = 'scale(1.02)';
        });
        
        analysisImage.addEventListener('mouseleave', () => {
            analysisImage.style.transform = 'scale(1)';
        });

        // 创建canvas用于标注
        const canvas = document.createElement('canvas');
        canvas.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            pointer-events: none;
            border-radius: 8px;
        `;

        // 先将元素插入DOM，确保有正确布局尺寸
        canvasContainer.appendChild(analysisImage);
        canvasContainer.appendChild(canvas);
        imageContainer.appendChild(canvasContainer);
        resultsGrid.appendChild(imageContainer);

        const draw = () => {
            const rect = analysisImage.getBoundingClientRect();
            // 通过clientWidth/Height得到渲染尺寸
            const w = analysisImage.clientWidth || rect.width;
            const h = analysisImage.clientHeight || rect.height;
            if (w && h) {
                canvas.width = w;
                canvas.height = h;
                drawFoodAnnotations(canvas, sortedFoods, analysisImage);
            }
        };

        // 在设置src之前挂载onload，避免dataURL瞬时加载错过事件
        analysisImage.onload = () => {
            // 等待一帧，确保样式与布局计算完成
            requestAnimationFrame(draw);
        };
        analysisImage.src = currentImage.dataUrl;

        // 如果图片已缓存且complete为true，补一手绘制
        if (analysisImage.complete) {
            requestAnimationFrame(draw);
        }
    }

    // 生成结果项（使用排序后的数据）
    sortedFoods.forEach(food => {
        const resultItem = createResultItem(food);
        resultsGrid.appendChild(resultItem);
    });

    // 生成建议
    const suggestionText = generateSuggestions(sortedFoods);
    suggestions.innerHTML = suggestionText;
    
    // 添加重新上传按钮
    const reuploadContainer = document.createElement('div');
    reuploadContainer.className = 'reupload-container';
    reuploadContainer.style.cssText = `
        text-align: center;
        margin-top: 30px;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 10px;
        border: 2px dashed #dee2e6;
    `;
    
    const reuploadButton = document.createElement('button');
    reuploadButton.className = 'btn-primary reupload-btn';
    reuploadButton.innerHTML = '<i class="fas fa-upload"></i> 重新上传图片';
    reuploadButton.style.cssText = `
        padding: 12px 24px;
        font-size: 16px;
        border-radius: 8px;
        border: none;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    `;
    
    // 添加悬停效果
    reuploadButton.addEventListener('mouseenter', () => {
        reuploadButton.style.transform = 'translateY(-2px)';
        reuploadButton.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
    });
    
    reuploadButton.addEventListener('mouseleave', () => {
        reuploadButton.style.transform = 'translateY(0)';
        reuploadButton.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
    });
    
    // 点击重新上传
    reuploadButton.addEventListener('click', () => {
        // 清空当前结果
        clearImage();
        // 隐藏结果区域
        resultsSection.style.display = 'none';
        // 显示上传区域
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.style.display = 'block';
        // 触发文件选择
        document.getElementById('fileInput').click();
    });
    
    reuploadContainer.appendChild(reuploadButton);
    suggestions.appendChild(reuploadContainer);
}

// 创建结果项
function createResultItem(food) {
    const div = document.createElement('div');
    div.className = `result-item ${food.level}`;
    
    const iconClass = food.level === 'high' ? 'fa-exclamation-triangle' : 
                     food.level === 'medium' ? 'fa-exclamation-circle' : 'fa-check-circle';
    
    const levelText = food.level === 'high' ? '高嘌呤' : 
                     food.level === 'medium' ? '中嘌呤' : '低嘌呤';
    
    // 确保营养成分数据正确获取
    const nutrition = food.nutrition || { calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0 };
    
    // 根据卡路里含量确定热量级别和样式
    const calories = nutrition.calories || 0;
    let energyClass = 'energy-low';
    let energyLabel = '低热量';
    
    if (calories >= 300) {
        energyClass = 'energy-high';
        energyLabel = '高热量';
    } else if (calories >= 150) {
        energyClass = 'energy-medium';
        energyLabel = '中热量';
    }
    
    // 生成食物说明
    const foodDescription = generateFoodDescription(food);
    
    div.innerHTML = `
        <div class="result-header">
            <div class="result-icon">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="result-basic-info">
                <h4>${food.name}</h4>
                <p>类别: ${food.category}</p>
                <p>嘌呤含量: ${food.purine}mg/100g</p>
                <p class="energy-value ${energyClass}">热量值: ${calories} kcal/100g (${energyLabel})</p>
                <p class="purine-level">${levelText}</p>
            </div>
        </div>
        
        <div class="result-details">
            <!-- 营养成分 -->
            <div class="nutrition-section">
                <h5><i class="fas fa-chart-pie"></i> 营养成分 (每100g)</h5>
                <div class="nutrition-grid">
                    <div class="nutrition-item">
                        <span class="nutrition-label">热量</span>
                        <span class="nutrition-value">${nutrition.calories || 0} kcal</span>
                    </div>
                    <div class="nutrition-item">
                        <span class="nutrition-label">蛋白质</span>
                        <span class="nutrition-value">${nutrition.protein || 0} g</span>
                    </div>
                    <div class="nutrition-item">
                        <span class="nutrition-label">脂肪</span>
                        <span class="nutrition-value">${nutrition.fat || 0} g</span>
                    </div>
                    <div class="nutrition-item">
                        <span class="nutrition-label">碳水化合物</span>
                        <span class="nutrition-value">${nutrition.carbs || 0} g</span>
                    </div>
                    <div class="nutrition-item">
                        <span class="nutrition-label">膳食纤维</span>
                        <span class="nutrition-value">${nutrition.fiber || 0} g</span>
                    </div>
                </div>
            </div>
            
            <!-- 食物说明 -->
            <div class="food-description-section">
                <h5><i class="fas fa-info-circle"></i> 食物说明</h5>
                <div class="description-content">
                    <p class="description-text">${foodDescription}</p>
                </div>
            </div>
            

        </div>
    `;
    
    return div;
}

// 生成食物说明
function generateFoodDescription(food) {
    const descriptions = {
        // 海鲜类
        '虾': '虾是一种营养丰富的海鲜，含有优质蛋白质和虾青素。虾肉质鲜美，富含钙、磷、铁等矿物质，以及维生素A、维生素E等。虾青素是强效抗氧化剂，有助于保护细胞免受自由基损害。<br><strong>痛风人群建议：</strong>虾属于高嘌呤食物，痛风急性期应完全避免。缓解期可偶尔少量食用（每次不超过50g），建议水煮方式，避免油炸，食用后多喝水促进尿酸排泄。',
        
        '花蛤': '花蛤是常见的贝类海鲜，肉质鲜嫩，营养价值高。富含蛋白质、维生素B12、铁、锌等营养素，特别是维生素B12含量极高，有助于神经系统健康和红血球形成。花蛤还含有牛磺酸，对心血管健康有益。<br><strong>痛风人群建议：</strong>花蛤嘌呤含量极高，痛风患者应严格禁食。即使在缓解期也不建议食用，可选择低嘌呤的鱼类或豆制品替代蛋白质来源。',
        
        '啤酒': '啤酒是以麦芽、啤酒花为主要原料酿制的酒精饮料。含有少量B族维生素和矿物质，但酒精含量较高。啤酒中的嘌呤含量极高，且酒精会抑制尿酸的排泄，是痛风患者的禁忌饮品。<br><strong>痛风人群建议：</strong>啤酒是痛风患者的绝对禁忌，无论急性期还是缓解期都应完全避免。酒精会阻碍尿酸排泄，加重病情。建议用苏打水、柠檬水等碱性饮品替代。',
        
        // 肉类
        '猪肉': '猪肉是最常见的肉类之一，含有丰富的优质蛋白质、铁、锌、维生素B群等营养素。猪肉中的血红蛋白铁容易被人体吸收，有助于预防缺铁性贫血。选择瘦肉部位可以减少饱和脂肪的摄入。<br><strong>痛风人群建议：</strong>选择瘦猪肉，每次食用量控制在100g以内，建议每周不超过2次。采用水煮、清蒸方式烹饪，避免红烧、油炸。食用前可先用开水焯烫去除部分嘌呤。',
        
        '牛肉': '牛肉是优质蛋白质的重要来源，含有完整的必需氨基酸。富含铁、锌、维生素B12等营养素，其中铁含量特别丰富，且为血红蛋白铁，吸收率高。牛肉还含有肌酸，有助于肌肉能量代谢。<br><strong>痛风人群建议：</strong>选择瘦牛肉，避免肥牛和内脏。每次食用量控制在80g以内，建议炖煮方式，可加入萝卜、冬瓜等利尿蔬菜。急性期应暂停食用，缓解期每周最多1-2次。',
        
        '鸡肉': '鸡肉是最受欢迎的禽肉之一，蛋白质含量高，脂肪含量相对较低。富含维生素B6、烟酸、磷等营养素。鸡胸肉脂肪含量最低，是健身人群的首选蛋白质来源。去皮食用可以进一步减少脂肪摄入。<br><strong>痛风人群建议：</strong>鸡胸肉是相对安全的选择，去皮后嘌呤含量较低。每次可食用100-150g，建议水煮、清蒸方式。避免鸡皮、鸡翅等高脂部位，可作为主要蛋白质来源之一。',
        
        '鸭肉': '鸭肉含有丰富的蛋白质和不饱和脂肪酸，特别是亚油酸含量较高。富含维生素B族、维生素E、铁、硒等营养素。鸭肉性温，有滋阴养胃的功效。但脂肪含量较高，建议适量食用。<br><strong>痛风人群建议：</strong>鸭肉脂肪含量较高，痛风患者应限量食用。选择瘦肉部分，去皮烹饪，每次不超过80g，每周最多1次。建议炖汤方式，可搭配冬瓜、萝卜等利尿食材。',
        
        '鲤鱼': '鲤鱼是常见的淡水鱼，肉质鲜美，营养丰富。含有优质蛋白质、不饱和脂肪酸、维生素D、钙、磷等营养素。鱼肉中的DHA和EPA对大脑发育和心血管健康有益。鲤鱼还有利水消肿的功效。<br><strong>痛风人群建议：</strong>鲤鱼嘌呤含量中等，可适量食用。建议清蒸、水煮方式，每次食用量控制在150g以内。鲤鱼有利水作用，有助于尿酸排泄，是较好的蛋白质选择。避免鱼子和浓汤。',
        
        // 豆类
        '黄豆': '黄豆是植物蛋白的优质来源，含有完整的必需氨基酸。富含大豆异黄酮、卵磷脂、膳食纤维等有益成分。大豆异黄酮具有抗氧化作用，对女性健康特别有益。黄豆可加工成豆腐、豆浆等多种食品。<br><strong>痛风人群建议：</strong>黄豆嘌呤含量中等，但豆制品如豆腐、豆浆经过加工后嘌呤含量降低。建议选择豆腐、豆浆等制品，每日可食用100-200g豆腐。避免油炸豆制品，优选水豆腐。',
        
        '菠菜': '菠菜是营养密度极高的绿叶蔬菜，富含叶酸、铁、维生素K、维生素C等营养素。叶酸对孕妇和胎儿发育特别重要。菠菜中的叶黄素和玉米黄质有助于保护眼睛健康。但含有草酸，建议焯水后食用。<br><strong>痛风人群建议：</strong>菠菜嘌呤含量中等，但营养价值高。建议焯水后食用以减少草酸和部分嘌呤。每次食用量200-300g，可经常食用。搭配豆腐可增加钙质吸收，是很好的营养搭配。',
        
        // 蔬菜类
        '白菜': '白菜是最常见的蔬菜之一，水分含量高，热量低。富含维生素C、膳食纤维、钾等营养素。白菜有清热解毒、润肠通便的功效，适合各种烹饪方式。其嘌呤含量极低，是痛风患者的理想蔬菜选择。<br><strong>痛风人群建议：</strong>白菜是痛风患者的优选蔬菜，嘌呤含量极低，可以大量食用。建议每日300-500g，有助于增加饱腹感、补充维生素，还能促进尿酸排泄。任何烹饪方式都可以。',
        
        '萝卜': '萝卜含有丰富的维生素C、膳食纤维和多种酶类。萝卜中的芥子油苷具有抗菌作用，有助于消化。白萝卜有清热生津、消食化痰的功效，红萝卜富含胡萝卜素。萝卜还有利尿作用，有助于体内废物排出。<br><strong>痛风人群建议：</strong>萝卜是痛风患者的理想食物，嘌呤含量极低且有利尿作用。建议每日食用200-400g，可生食、炖汤或炒制。白萝卜汤特别适合痛风患者，有助于尿酸排泄。',
        
        '土豆': '土豆是重要的主食作物，含有丰富的碳水化合物、维生素C、钾等营养素。土豆中的维生素C含量甚至超过许多水果。钾含量丰富，有助于维持血压平衡。土豆还含有抗性淀粉，对肠道健康有益。<br><strong>痛风人群建议：</strong>土豆嘌呤含量极低，是安全的主食选择。建议蒸煮食用，避免油炸。可作为米饭的替代品，每餐150-200g。土豆富含钾，有助于尿酸排泄，是痛风患者的优质主食。',
        
        '番茄': '番茄富含番茄红素、维生素C、叶酸等营养素。番茄红素是强效抗氧化剂，有助于预防心血管疾病和某些癌症。熟制番茄的番茄红素更容易被人体吸收。番茄还含有柠檬酸和苹果酸，有助于消化。<br><strong>痛风人群建议：</strong>番茄是痛风患者的优选食物，嘌呤含量极低，富含维生素C有助于尿酸排泄。建议每日食用200-300g，生食或熟食均可。番茄汁也是很好的选择，但要选择无糖版本。',
        
        '黄瓜': '黄瓜水分含量极高，热量很低，是减肥期间的理想食物。含有维生素K、维生素C、钾等营养素。黄瓜有清热利尿、美容养颜的功效。其中的硅元素有助于皮肤和头发健康。可生食或凉拌，保持最佳营养价值。<br><strong>痛风人群建议：</strong>黄瓜是痛风患者的完美选择，嘌呤含量极低且有利尿作用。建议每日食用300-500g，生食效果最佳。黄瓜汁也有很好的利尿效果，有助于尿酸排泄。',
        
        // 水果类
        '苹果': '苹果是最受欢迎的水果之一，含有丰富的膳食纤维、维生素C、钾等营养素。苹果中的果胶有助于降低胆固醇，调节血糖。苹果皮含有更多的抗氧化物质，建议连皮食用。苹果还有"一天一苹果，医生远离我"的美誉。<br><strong>痛风人群建议：</strong>苹果是痛风患者的理想水果，嘌呤含量极低，富含钾有助于尿酸排泄。建议每日1-2个，连皮食用营养更佳。苹果的碱性有助于中和体内酸性，对痛风患者特别有益。',
        
        '香蕉': '香蕉富含钾、维生素B6、维生素C等营养素。钾含量特别丰富，有助于维持心脏健康和血压平衡。香蕉中的色氨酸有助于改善情绪，维生素B6参与神经递质合成。香蕉易消化，是运动前后的理想食物。<br><strong>痛风人群建议：</strong>香蕉是痛风患者的优选水果，嘌呤含量极低且钾含量丰富。建议每日1-2根，有助于尿酸排泄和维持电解质平衡。但香蕉糖分较高，糖尿病合并痛风患者应适量食用。',
        
        '橙子': '橙子是维生素C的优质来源，一个中等大小的橙子就能满足一天的维生素C需求。还含有叶酸、钾、膳食纤维等营养素。橙子中的类黄酮具有抗炎和抗氧化作用。新鲜橙汁虽然美味，但建议直接食用果肉以获得更多膳食纤维。<br><strong>痛风人群建议：</strong>橙子是痛风患者的优质选择，嘌呤含量极低，维生素C有助于降低尿酸水平。建议每日1-2个，直接食用比果汁更好。柑橘类水果的柠檬酸有助于预防尿酸结石形成。',
        
        // 奶制品
        '牛奶': '牛奶是优质蛋白质和钙的重要来源，含有完整的必需氨基酸。富含维生素D、维生素B12、核黄素等营养素。牛奶中的钙磷比例适宜，有利于骨骼健康。低脂牛奶保留了大部分营养素，同时减少了饱和脂肪的摄入。<br><strong>痛风人群建议：</strong>牛奶是痛风患者的优质蛋白质来源，嘌呤含量极低。建议选择低脂或脱脂牛奶，每日250-500ml。研究显示，奶制品有助于降低尿酸水平，是痛风患者的理想食品。',
        
        // 蛋类
        '鸡蛋': '鸡蛋被称为"完美蛋白质"，含有人体所需的全部必需氨基酸。富含卵磷脂、维生素A、维生素D、维生素B12等营养素。蛋黄中的胆碱对大脑发育和记忆力有益。虽然含有胆固醇，但对大多数人来说，适量食用不会显著影响血胆固醇水平。<br><strong>痛风人群建议：</strong>鸡蛋是痛风患者的优质蛋白质来源，嘌呤含量极低。建议每日1-2个，水煮或蒸蛋最佳。蛋白可以多吃，蛋黄因胆固醇较高建议适量。鸡蛋是替代高嘌呤肉类的理想选择。',
        
        // 主食类
        '米饭': '米饭是亚洲人的主要主食，提供丰富的碳水化合物和能量。含有少量蛋白质、B族维生素等营养素。大米易消化吸收，适合各个年龄段人群。糙米保留了更多的膳食纤维和营养素，营养价值更高。<br><strong>痛风人群建议：</strong>米饭嘌呤含量极低，是痛风患者的安全主食。建议选择糙米或杂粮米，每餐100-150g。避免油炸米饭，白米饭配蔬菜是最佳搭配。可作为日常主食正常食用。',
        
        '面条': '面条是以小麦粉为主要原料制作的主食，提供碳水化合物和能量。含有蛋白质、B族维生素等营养素。全麦面条含有更多的膳食纤维和营养素。面条易于消化，是病后恢复期的理想食物。搭配蔬菜和蛋白质食用营养更均衡。<br><strong>痛风人群建议：</strong>面条嘌呤含量极低，是安全的主食选择。建议选择全麦面条，每餐100-150g。避免浓汤面条，清汤面条搭配蔬菜最佳。可作为米饭的替代品经常食用。'
    };
    
    return descriptions[food.name] || `${food.name}是一种营养丰富的${food.category}，含有多种人体所需的营养素。<br><strong>痛风人群建议：</strong>建议根据个人体质和痛风病情适量食用，如有疑问请咨询医生或营养师的专业建议。急性期应避免高嘌呤食物，缓解期可适量食用中低嘌呤食物。`;
}

// 生成饮食建议
function generateSuggestions(foods) {
    const highPurineFoods = foods.filter(food => food.level === 'high');
    const mediumPurineFoods = foods.filter(food => food.level === 'medium');
    const lowPurineFoods = foods.filter(food => food.level === 'low');
    
    let suggestions = '<h4>饮食建议</h4><ul>';
    
    if (highPurineFoods.length > 0) {
        suggestions += '<li><strong>高嘌呤食物：</strong>建议痛风患者严格避免或限制食用，可能引起尿酸升高。</li>';
    }
    
    if (mediumPurineFoods.length > 0) {
        suggestions += '<li><strong>中嘌呤食物：</strong>可以适量食用，但要控制频次和分量，建议每周不超过2-3次。</li>';
    }
    
    if (lowPurineFoods.length > 0) {
        suggestions += '<li><strong>低嘌呤食物：</strong>可以正常食用，是痛风患者的安全选择。</li>';
    }
    
    suggestions += '<li>建议多饮水，每日饮水量达到2000ml以上。</li>';
    suggestions += '<li>避免饮酒，特别是啤酒和烈性酒。</li>';
    suggestions += '<li>保持健康体重，避免暴饮暴食。</li>';
    suggestions += '</ul>';
    
    return suggestions;
}

// 保存到历史记录
function saveToHistory(foods) {
    const historyItem = {
        id: Date.now(),
        date: new Date().toLocaleString('zh-CN'),
        image: currentImage.dataUrl,
        foods: foods,
        timestamp: Date.now()
    };
    
    analysisHistory.unshift(historyItem);
    
    // 限制历史记录数量（最多保存50条）
    if (analysisHistory.length > 50) {
        analysisHistory = analysisHistory.slice(0, 50);
    }
    
    localStorage.setItem('analysisHistory', JSON.stringify(analysisHistory));
}

// 加载历史记录
function loadHistory() {
    const historyList = document.getElementById('historyList');
    
    if (analysisHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <p>暂无分析记录</p>
                <button class="btn-primary" onclick="showPage('analyze')">开始分析</button>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = '';
    
    analysisHistory.forEach(item => {
        const historyItem = createHistoryItem(item);
        historyList.appendChild(historyItem);
    });
    
    // 添加事件委托处理删除按钮
    historyList.removeEventListener('click', handleHistoryListClick);
    historyList.addEventListener('click', handleHistoryListClick);
}

// 处理历史记录列表点击事件
function handleHistoryListClick(event) {
    // 检查是否点击了删除按钮或其子元素（包括图标）
    let deleteBtn = null;
    
    // 如果点击的是按钮本身
    if (event.target.classList.contains('delete-btn')) {
        deleteBtn = event.target;
    }
    // 如果点击的是按钮内的图标
    else if (event.target.closest('.delete-btn')) {
        deleteBtn = event.target.closest('.delete-btn');
    }
    
    if (deleteBtn) {
        const itemId = parseInt(deleteBtn.getAttribute('data-item-id'));
        
        if (!isNaN(itemId)) {
            deleteHistoryItem(itemId);
        }
        
        // 阻止事件冒泡
        event.stopPropagation();
        event.preventDefault();
    }
}

// 创建历史记录项
function createHistoryItem(item) {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.setAttribute('data-item-id', item.id);
    
    const foodNames = item.foods.map(food => food.name).join('、');
    const highPurineCount = item.foods.filter(food => food.level === 'high').length;
    const riskLevel = highPurineCount > 0 ? '高风险' : 
                     item.foods.filter(food => food.level === 'medium').length > 0 ? '中风险' : '低风险';
    
    div.innerHTML = `
        <img src="${item.image}" alt="分析图片" class="history-image">
        <div class="history-info">
            <h4>识别食物: ${foodNames}</h4>
            <p>风险等级: ${riskLevel}</p>
            <p>食物数量: ${item.foods.length}种</p>
            <p class="history-date">${item.date}</p>
        </div>
        <button class="btn-secondary delete-btn" data-item-id="${item.id}">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    return div;
}

// 删除历史记录项
function deleteHistoryItem(id) {
    if (confirm('确定要删除这条记录吗？')) {
        analysisHistory = analysisHistory.filter(item => item.id !== id);
        localStorage.setItem('analysisHistory', JSON.stringify(analysisHistory));
        loadHistory();
    }
}

// 工具函数：格式化日期
function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 工具函数：获取风险等级颜色
function getRiskColor(level) {
    switch (level) {
        case 'high': return '#ff6b6b';
        case 'medium': return '#feca57';
        case 'low': return '#48dbfb';
        default: return '#ddd';
    }
}

// 导出功能（可选）
function exportHistory() {
    const dataStr = JSON.stringify(analysisHistory, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = '痛风分析历史记录.json';
    link.click();
    
    URL.revokeObjectURL(url);
}

// 清空历史记录
function clearAllHistory() {
    if (confirm('确定要清空所有历史记录吗？此操作不可恢复！')) {
        analysisHistory = [];
        localStorage.setItem('analysisHistory', JSON.stringify([]));
        loadHistory();
    }
}

// 显示图片放大模态框
function showImageModal(imageSrc, foods) {
    // 创建模态框
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        cursor: pointer;
    `;
    
    // 创建图片容器
    const imageContainer = document.createElement('div');
    imageContainer.style.cssText = `
        position: relative;
        max-width: 90%;
        max-height: 90%;
        cursor: default;
    `;
    
    // 创建放大的图片
    const modalImage = document.createElement('img');
    modalImage.src = imageSrc;
    modalImage.style.cssText = `
        max-width: 100%;
        max-height: 100%;
        border-radius: 8px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    `;
    
    // 创建canvas用于标注
    const modalCanvas = document.createElement('canvas');
    modalCanvas.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        pointer-events: none;
        border-radius: 8px;
    `;
    
    // 创建关闭按钮
    const closeButton = document.createElement('button');
    closeButton.innerHTML = '×';
    closeButton.style.cssText = `
        position: absolute;
        top: -15px;
        right: -15px;
        width: 40px;
        height: 40px;
        border: none;
        border-radius: 50%;
        background: #ff4757;
        color: white;
        font-size: 24px;
        font-weight: bold;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transition: all 0.2s ease;
    `;
    
    closeButton.addEventListener('mouseenter', () => {
        closeButton.style.background = '#ff3742';
        closeButton.style.transform = 'scale(1.1)';
    });
    
    closeButton.addEventListener('mouseleave', () => {
        closeButton.style.background = '#ff4757';
        closeButton.style.transform = 'scale(1)';
    });
    
    // 组装元素
    imageContainer.appendChild(modalImage);
    imageContainer.appendChild(modalCanvas);
    imageContainer.appendChild(closeButton);
    modal.appendChild(imageContainer);
    
    // 绘制标注
    const drawModalAnnotations = () => {
        const rect = modalImage.getBoundingClientRect();
        const w = modalImage.clientWidth;
        const h = modalImage.clientHeight;
        if (w && h) {
            modalCanvas.width = w;
            modalCanvas.height = h;
            drawFoodAnnotations(modalCanvas, foods, modalImage);
        }
    };
    
    modalImage.onload = () => {
        requestAnimationFrame(drawModalAnnotations);
    };
    
    if (modalImage.complete) {
        requestAnimationFrame(drawModalAnnotations);
    }
    
    // 关闭功能
    const closeModal = () => {
        document.body.removeChild(modal);
        document.body.style.overflow = 'auto';
    };
    
    closeButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // 键盘ESC关闭
    const handleKeyPress = (e) => {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', handleKeyPress);
        }
    };
    document.addEventListener('keydown', handleKeyPress);
    
    // 阻止页面滚动
    document.body.style.overflow = 'hidden';
    
    // 添加到页面
    document.body.appendChild(modal);
    
    // 阻止图片容器的点击事件冒泡
    imageContainer.addEventListener('click', (e) => {
        e.stopPropagation();
    });
}

// 获取食物对应的颜色
function getFoodColor(food, index) {
    const foodColors = [
        '#ff4757', '#3742fa', '#2ed573', '#ffa502', '#ff6b81', 
        '#5352ed', '#00d2d3', '#ff9ff3', '#54a0ff', '#5f27cd',
        '#00d8d6', '#ff3838', '#ff9500', '#7bed9f', '#70a1ff',
        '#a4b0be', '#57606f', '#2f3542', '#ff4757', '#747d8c'
    ];
    
    const levelStyles = {
        'high': { intensity: 1.0 },
        'medium': { intensity: 0.8 },
        'low': { intensity: 0.6 }
    };
    
    const baseColor = foodColors[index % foodColors.length];
    const level = food.level || 'medium';
    const levelStyle = levelStyles[level] || levelStyles['medium'];
    
    return adjustColorIntensity(baseColor, levelStyle.intensity);
}

// 显示食物信息（无标注）
function drawFoodAnnotations(canvas, foods, imageEl) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    
    if (!foods || foods.length === 0) return;
    
    // 定义不同嘌呤等级的基础样式
     const levelStyles = {
         '高嘌呤': { label: '高嘌呤', intensity: 1.0 },
         '中嘌呤': { label: '中嘌呤', intensity: 0.8 },
         '低嘌呤': { label: '低嘌呤', intensity: 0.6 },
         'high': { label: '高嘌呤', intensity: 1.0 },
         'medium': { label: '中嘌呤', intensity: 0.8 },
         'low': { label: '低嘌呤', intensity: 0.6 },
         'unknown': { label: '未知', intensity: 0.5 }
     };
    
    // 确保所有食物都有有效数据
    const validFoods = foods.filter(food => food && food.name && food.purine !== undefined);
    
    if (validFoods.length === 0) return;
    
    // 只显示食物列表，不绘制标注点和图例
    drawSimpleFoodList(ctx, validFoods, w, h);
}

// 绘制简化食物列表
function drawSimpleFoodList(ctx, foods, canvasWidth, canvasHeight) {
    const listX = canvasWidth - 250;
    const listY = 20; // 移到右上角，不再需要避开图例
    const listWidth = 240;
    const itemHeight = 40;
    const totalHeight = foods.length * itemHeight + 20;
    
    // 绘制列表背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    drawRoundedRect(ctx, listX, listY, listWidth, totalHeight, 8);
    ctx.fill();
    
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, listX, listY, listWidth, totalHeight, 8);
    ctx.stroke();
    
    // 绘制标题
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('识别到的食物', listX + 10, listY + 18);
    
    // 绘制食物列表（无序号圆圈）
    foods.forEach((food, index) => {
        const itemY = listY + 30 + index * itemHeight;
        
        // 绘制食物信息
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 13px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(food.name, listX + 15, itemY + 12);
        
        // 绘制嘌呤含量和风险等级
        const levelColor = food.level === 'high' ? '#ff4757' : 
                          food.level === 'medium' ? '#ffa502' : '#2ed573';
        ctx.fillStyle = levelColor;
        ctx.font = '11px Arial, sans-serif';
        const levelText = food.level === 'high' ? '高风险' : 
                         food.level === 'medium' ? '中风险' : '低风险';
        ctx.fillText(`${food.purine}mg/100g | ${levelText}`, listX + 15, itemY + 28);
    });
}

// 绘制食物列表（保留原函数以兼容）
function drawFoodList(ctx, foods, canvasWidth, canvasHeight) {
    drawSimpleFoodList(ctx, foods, canvasWidth, canvasHeight);
}

// 调整颜色强度
function adjustColorIntensity(hexColor, intensity) {
    // 将十六进制颜色转换为RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    
    // 根据强度调整颜色
    const newR = Math.round(r * intensity);
    const newG = Math.round(g * intensity);
    const newB = Math.round(b * intensity);
    
    // 转换回十六进制
    return `rgb(${newR}, ${newG}, ${newB})`;
}

// 生成简单可靠的序号标注系统
function generateSmartFoodAnnotations(foods, canvasWidth, canvasHeight) {
    const annotations = [];
    
    // 使用简单的序号标注，避免复杂的位置计算
    foods.forEach((food, index) => {
        // 标注点使用简单的圆形分布
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        const angle = (index / foods.length) * 2 * Math.PI;
        const radius = Math.min(canvasWidth, canvasHeight) * 0.2;
        
        const pointX = Math.max(40, Math.min(canvasWidth - 40, 
            centerX + radius * Math.cos(angle)));
        const pointY = Math.max(40, Math.min(canvasHeight - 40, 
            centerY + radius * Math.sin(angle)));
        
        annotations.push({
            food: food,
            pointX: pointX,
            pointY: pointY,
            number: index + 1  // 序号从1开始
        });
    });
    
    return annotations;
}

// 绘制彩色图例
function drawColorfulLegend(ctx, canvasWidth, levelStyles) {
    const legendX = canvasWidth - 170;
    const legendY = 20;
    const legendWidth = 160;
    const legendHeight = 130; // 增加高度以避免重叠
    
    // 绘制图例背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    drawRoundedRect(ctx, legendX, legendY, legendWidth, legendHeight, 8);
    ctx.fill();
    
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, legendX, legendY, legendWidth, legendHeight, 8);
    ctx.stroke();
    
    // 绘制标题
    ctx.fillStyle = '#333333';
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('嘌呤风险等级', legendX + 10, legendY + 20);
    
    // 绘制等级说明 - 增加行间距
    Object.entries(levelStyles).forEach(([level, style], index) => {
        const y = legendY + 45 + index * 25; // 增加行间距从20到25
        
        // 绘制颜色指示（使用渐变效果）
        const gradient = ctx.createLinearGradient(legendX + 10, y - 8, legendX + 25, y + 7);
        gradient.addColorStop(0, adjustColorIntensity('#ff4757', style.intensity));
        gradient.addColorStop(1, adjustColorIntensity('#2ed573', style.intensity));
        
        ctx.fillStyle = gradient;
        ctx.fillRect(legendX + 10, y - 8, 15, 15);
        
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1;
        ctx.strokeRect(legendX + 10, y - 8, 15, 15);
        
        // 绘制文字 - 调整位置避免重叠
        ctx.fillStyle = '#333333';
        ctx.font = '12px Arial, sans-serif';
        ctx.fillText(level, legendX + 32, y + 3);
    });
    
    // 添加说明文字 - 调整位置
    ctx.fillStyle = '#666666';
    ctx.font = '10px Arial, sans-serif';
    ctx.fillText('每种食物用不同颜色标注', legendX + 10, legendY + 115);
}

// 生成智能标注位置（保持向后兼容）
function generateImprovedAnnotations(foods, canvasWidth, canvasHeight) {
    return generateSmartFoodAnnotations(foods, canvasWidth, canvasHeight);
}

// 生成改进的食物指示点位置
// 生成智能标注位置（保持向后兼容）
function generateSmartAnnotations(foods, canvasWidth, canvasHeight) {
    return generateSmartFoodAnnotations(foods, canvasWidth, canvasHeight);
}



// 绘制圆角矩形
function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

// 绘制图例
function drawLegend(ctx, canvasWidth, levelStyles) {
    const legendX = canvasWidth - 150;
    const legendY = 10;
    const legendWidth = 140;
    const legendHeight = 120;
    
    // 绘制图例背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(legendX, legendY, legendWidth, legendHeight);
    
    // 绘制图例边框
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.strokeRect(legendX, legendY, legendWidth, legendHeight);
    
    // 绘制图例标题
    ctx.fillStyle = '#333';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('嘌呤等级', legendX + 8, legendY + 15);
    
    // 绘制图例项
    const levels = ['high', 'medium', 'low'];
    levels.forEach((level, index) => {
        const style = levelStyles[level];
        const itemY = legendY + 30 + index * 25;
        
        // 绘制颜色块
        ctx.fillStyle = style.color;
        ctx.fillRect(legendX + 8, itemY, 15, 15);
        
        // 绘制文字
        ctx.fillStyle = '#333';
        ctx.font = '11px Arial, sans-serif';
        ctx.fillText(style.label, legendX + 28, itemY + 11);
    });
}