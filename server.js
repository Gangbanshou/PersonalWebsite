// 简单的Node.js后端服务，用于安全处理AI API调用
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const fetch = require('node-fetch');
const session = require('express-session');
const bcrypt = require('bcryptjs');

// 加载环境变量
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 安全中间件
app.use((req, res, next) => {
    // 设置安全头
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});

// 会话配置
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // 在生产环境中应设置为true（需要HTTPS）
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24小时
    }
}));

// 中间件
const allowedOrigins = [
    'http://localhost:5173', // 开发环境
    'http://localhost:3000', // 本地测试
    process.env.FRONTEND_URL // 生产环境Vercel地址
].filter(Boolean); // 过滤掉undefined值

app.use(cors({
    origin: function (origin, callback) {
        // 允许没有origin的请求（如移动应用）
        if (!origin) return callback(null, true);
        
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());

// API密钥存储文件路径
const API_KEYS_FILE = path.join(__dirname, 'api-keys.json');

// 默认管理员账户（在生产环境中应该从环境变量或数据库加载）
const ADMIN_CREDENTIALS = {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123' // 在生产环境中应该使用强密码
};

// 身份验证中间件
function requireAuth(req, res, next) {
    if (req.session && req.session.isAuthenticated) {
        return next();
    } else {
        return res.status(401).json({ error: '未授权访问，请先登录' });
    }
}

// 检查是否为管理页面的中间件
function checkAdminAccess(req, res, next) {
    if (req.path === '/admin.html' || req.path.startsWith('/admin')) {
        if (!req.session || !req.session.isAuthenticated) {
            return res.redirect('/login.html');
        }
    }
    next();
}

// 应用管理页面访问控制（在静态文件中间件之前）
app.use(checkAdminAccess);

// 静态文件服务
app.use(express.static('.'));

// 从环境变量加载API密钥
function getApiKeyFromEnv(apiType) {
    const envKeys = {
        'gemini': 'GEMINI_API_KEY',
        'glm': 'GLM_API_KEY',
        'ernie': 'ERNIE_API_KEY',
        'spark': 'SPARK_API_KEY',
        'deepseek': 'DEEPSEEK_API_KEY',
        'kimi': 'KIMI_API_KEY'
    };
    return process.env[envKeys[apiType]] || null;
}

// 读取API密钥（优先使用环境变量）
function loadApiKeys() {
    let keys = {};
    
    // 首先尝试从环境变量加载
    const apiTypes = ['gemini', 'glm', 'ernie', 'spark', 'deepseek', 'kimi'];
    apiTypes.forEach(apiType => {
        const envKey = getApiKeyFromEnv(apiType);
        if (envKey) {
            keys[apiType] = envKey;
        }
    });
    
    // 然后从文件加载（如果环境变量中没有）
    try {
        if (fs.existsSync(API_KEYS_FILE)) {
            const data = fs.readFileSync(API_KEYS_FILE, 'utf8');
            const fileKeys = JSON.parse(data);
            // 只使用文件中的密钥，如果环境变量中没有对应的密钥
            Object.keys(fileKeys).forEach(key => {
                if (!keys[key]) {
                    keys[key] = fileKeys[key];
                }
            });
        }
    } catch (error) {
        console.error('读取API密钥文件失败:', error);
    }
    
    return keys;
}

// 保存API密钥
function saveApiKeys(keys) {
    try {
        fs.writeFileSync(API_KEYS_FILE, JSON.stringify(keys, null, 2));
        return true;
    } catch (error) {
        console.error('保存API密钥文件失败:', error);
        return false;
    }
}

// 身份验证路由
// 登录
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
    }
    
    // 验证用户名和密码
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        req.session.isAuthenticated = true;
        req.session.username = username;
        res.json({ success: true, message: '登录成功' });
    } else {
        res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
});

// 登出
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: '登出失败' });
        }
        res.json({ success: true, message: '登出成功' });
    });
});

// 检查登录状态
app.get('/api/auth/status', (req, res) => {
    if (req.session && req.session.isAuthenticated) {
        res.json({ authenticated: true, username: req.session.username });
    } else {
        res.json({ authenticated: false });
    }
});

// 获取API配置（需要身份验证）
app.get('/api/config', requireAuth, (req, res) => {
    const keys = loadApiKeys();
    const config = {
        currentApi: keys.currentApi || 'gemini',
        apis: {
            gemini: { configured: !!keys.gemini },
            glm: { configured: !!keys.glm },
            ernie: { configured: !!keys.ernie },
            spark: { configured: !!keys.spark },
            deepseek: { configured: !!keys.deepseek },
            kimi: { configured: !!keys.kimi }
        }
    };
    res.json(config);
});

// 保存API配置（需要身份验证）
app.post('/api/config', requireAuth, (req, res) => {
    const { currentApi, apiKey, apiType } = req.body;
    
    const keys = loadApiKeys();
    
    if (currentApi) {
        keys.currentApi = currentApi;
    }
    
    if (apiKey && apiType) {
        keys[apiType] = apiKey;
    }
    
    if (saveApiKeys(keys)) {
        res.json({ success: true, message: '配置保存成功' });
    } else {
        res.status(500).json({ success: false, message: '配置保存失败' });
    }
});

// AI聊天接口（需要身份验证）
app.post('/api/chat', requireAuth, async (req, res) => {
    const { message, options = {} } = req.body;
    
    if (!message) {
        return res.status(400).json({ error: '消息内容不能为空' });
    }
    
    const keys = loadApiKeys();
    const currentApi = keys.currentApi || 'gemini';
    const apiKey = keys[currentApi];
    
    if (!apiKey) {
        return res.status(400).json({ error: `请先配置 ${currentApi} 的API密钥` });
    }
    
    try {
        let response;
        
        switch (currentApi) {
            case 'gemini':
                response = await callGeminiApi(message, apiKey, options);
                break;
            case 'glm':
                response = await callGLMApi(message, apiKey, options);
                break;
            case 'ernie':
                response = await callErnieApi(message, apiKey, options);
                break;
            case 'deepseek':
                response = await callDeepSeekApi(message, apiKey, options);
                break;
            case 'kimi':
                response = await callKimiApi(message, apiKey, options);
                break;
            default:
                throw new Error(`不支持的API: ${currentApi}`);
        }
        
        res.json({ response });
    } catch (error) {
        console.error(`AI API调用失败 (${currentApi}):`, error);
        res.status(500).json({ error: error.message });
    }
});

// 测试API连接
app.post('/api/test', requireAuth, async (req, res) => {
    const { apiKey, apiType } = req.body;
    
    if (!apiKey || !apiType) {
        return res.status(400).json({ error: '缺少API密钥或类型' });
    }
    
    try {
        let response;
        
        switch (apiType) {
            case 'gemini':
                response = await callGeminiApi('你好，请回复"测试成功"', apiKey, { maxTokens: 50 });
                break;
            case 'glm':
                response = await callGLMApi('你好，请回复"测试成功"', apiKey, { maxTokens: 50 });
                break;
            case 'ernie':
                response = await callErnieApi('你好，请回复"测试成功"', apiKey, { maxTokens: 50 });
                break;
            case 'deepseek':
                response = await callDeepSeekApi('你好，请回复"测试成功"', apiKey, { maxTokens: 50 });
                break;
            case 'kimi':
                response = await callKimiApi('你好，请回复"测试成功"', apiKey, { maxTokens: 50 });
                break;
            default:
                throw new Error(`不支持的API: ${apiType}`);
        }
        
        res.json({ 
            success: true, 
            message: '连接测试成功',
            response: response.substring(0, 100)
        });
    } catch (error) {
        res.json({ 
            success: false, 
            message: error.message 
        });
    }
});

// Google Gemini API调用
async function callGeminiApi(message, apiKey, options) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: message
                }]
            }],
            generationConfig: {
                temperature: options.temperature || 0.7,
                maxOutputTokens: options.maxTokens || 1000
            }
        })
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API错误: ${errorText}`);
    }
    
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
    }
    throw new Error('Gemini API返回格式错误');
}

// 智谱GLM API调用
async function callGLMApi(message, apiKey, options) {
    const url = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'glm-4-flash',
            messages: [{
                role: 'user',
                content: message
            }],
            temperature: options.temperature || 0.7,
            max_tokens: options.maxTokens || 1000
        })
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`GLM API错误: ${errorText}`);
    }
    
    const data = await response.json();
    if (data.choices && data.choices[0]) {
        return data.choices[0].message.content;
    }
    throw new Error('GLM API返回格式错误');
}

// 百度文心一言API调用
async function callErnieApi(message, apiKey, options) {
    const url = `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/ernie-speed-8k?access_token=${apiKey}`;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            messages: [{
                role: 'user',
                content: message
            }],
            temperature: options.temperature || 0.7,
            max_output_tokens: options.maxTokens || 1000
        })
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`文心一言API错误: ${errorText}`);
    }
    
    const data = await response.json();
    if (data.result) {
        return data.result;
    }
    throw new Error('文心一言API返回格式错误');
}

// DeepSeek API调用
async function callDeepSeekApi(message, apiKey, options) {
    const url = 'https://api.deepseek.com/v1/chat/completions';
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [{
                role: 'user',
                content: message
            }],
            temperature: options.temperature || 0.7,
            max_tokens: options.maxTokens || 1000
        })
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`DeepSeek API错误: ${errorText}`);
    }
    
    const data = await response.json();
    if (data.choices && data.choices[0]) {
        return data.choices[0].message.content;
    }
    throw new Error('DeepSeek API返回格式错误');
}

// Kimi API调用
async function callKimiApi(message, apiKey, options) {
    const url = 'https://api.moonshot.cn/v1/chat/completions';
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'moonshot-v1-8k',
            messages: [{
                role: 'user',
                content: message
            }],
            temperature: options.temperature || 0.7,
            max_tokens: options.maxTokens || 1000
        })
    });
    
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Kimi API错误: ${errorText}`);
    }
    
    const data = await response.json();
    if (data.choices && data.choices[0]) {
        return data.choices[0].message.content;
    }
    throw new Error('Kimi API返回格式错误');
}

// 启动服务器
app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log('AI API代理服务已启动');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    process.exit(0);
});