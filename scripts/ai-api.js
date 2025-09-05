// AI API 调用核心逻辑
class AIApiClient {
    constructor() {
        this.config = window.aiConfig;
        this.requestTimeout = 60000; // 60秒超时，为流式响应提供更多时间
        this.tokenCache = new Map(); // 缓存access_token
    }
    
    // 统一的聊天接口 - 通过后端代理
    async chat(message, options = {}) {
        try {
            const response = await this.makeRequest(`${window.APP_CONFIG.API_BASE_URL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message,
                    options
                })
            });
            
            if (response.error) {
                throw new Error(response.error);
            }
            
            return response.response;
        } catch (error) {
            console.error('AI API调用失败:', error);
            throw error;
        }
    }
    
    // 流式聊天接口
    async chatStream(message, options = {}, onChunk = null) {
        try {
            console.log('发送请求到:', `${window.APP_CONFIG.API_BASE_URL}/api/chat/stream`);
            console.log('请求数据:', { message, options });
            
            const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/chat/stream`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    message,
                    options
                })
            });
            
            console.log('响应状态:', response.status, response.statusText);
            console.log('响应头:', Object.fromEntries(response.headers.entries()));
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullResponse = '';
            
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    
                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split('\n');
                    
                    for (const line of lines) {
                        if (line.trim() && line.startsWith('data: ')) {
                            try {
                                const data = JSON.parse(line.slice(6));
                                if (data.error) {
                                    throw new Error(data.error);
                                }
                                if (data.content) {
                                    fullResponse = data.content;
                                    if (onChunk) {
                                        onChunk(data.content);
                                    }
                                }
                            } catch (e) {
                                if (e.message.includes('error')) {
                                    throw e;
                                }
                                // 忽略JSON解析错误
                            }
                        }
                    }
                }
            } finally {
                reader.releaseLock();
            }
            
            return fullResponse;
        } catch (error) {
            console.error('AI流式API调用失败:', error);
            console.error('错误类型:', error.constructor.name);
            console.error('错误消息:', error.message);
            console.error('错误堆栈:', error.stack);
            
            // 检查是否是网络错误
            if (error instanceof TypeError && error.message.includes('fetch')) {
                console.error('这是一个网络连接错误，可能的原因:');
                console.error('1. 服务器未启动或端口错误');
                console.error('2. CORS配置问题');
                console.error('3. 网络连接问题');
                console.error('当前API地址:', window.APP_CONFIG?.API_BASE_URL);
            }
            
            throw error;
        }
    }
    
    // Google Gemini API调用
    async callGeminiApi(message, apiKey, options) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        
        const response = await this.makeRequest(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: message }]
                }],
                generationConfig: {
                    temperature: options.temperature || 0.7,
                    maxOutputTokens: options.maxTokens || 1000
                }
            })
        });
        
        if (response.candidates && response.candidates[0]) {
            return response.candidates[0].content.parts[0].text;
        }
        throw new Error('Gemini API返回格式错误');
    }
    
    // 智谱GLM API调用
    async callGLMApi(message, apiKey, options) {
        const url = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
        
        const response = await this.makeRequest(url, {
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
        
        if (response.choices && response.choices[0]) {
            return response.choices[0].message.content;
        }
        throw new Error('GLM API返回格式错误');
    }
    
    // 百度文心一言API调用
    async callErnieApi(message, apiKey, options) {
        try {
            // 检查apiKey格式，如果包含|分隔符，说明是API_KEY|SECRET_KEY格式
            let accessToken = apiKey;
            
            if (apiKey.includes('|')) {
                // 如果是API_KEY|SECRET_KEY格式，需要先获取access_token
                const [apiKeyPart, secretKey] = apiKey.split('|');
                accessToken = await this.getErnieAccessToken(apiKeyPart, secretKey);
            }
            
            const url = `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions_pro?access_token=${accessToken}`;
            
            const response = await this.makeRequest(url, {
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
            
            // 检查响应格式
            if (response.error_code) {
                throw new Error(`文心一言API错误: ${response.error_msg || response.error_code}`);
            }
            
            if (response.result) {
                return response.result;
            }
            
            throw new Error(`文心一言API返回格式错误: ${JSON.stringify(response)}`);
        } catch (error) {
            console.error('文心一言API调用失败:', error);
            throw error;
        }
    }
    
    // 获取百度文心一言access_token
    async getErnieAccessToken(apiKey, secretKey) {
        const cacheKey = `${apiKey}_${secretKey}`;
        const cached = this.tokenCache.get(cacheKey);
        
        // 检查缓存是否有效（提前5分钟过期以避免边界情况）
        if (cached && cached.expiresAt > Date.now() + 5 * 60 * 1000) {
            return cached.token;
        }
        
        const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${apiKey}&client_secret=${secretKey}`;
        
        const response = await this.makeRequest(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.access_token) {
            // 缓存token，默认有效期30天，这里设置为29天
            const expiresAt = Date.now() + (response.expires_in || 29 * 24 * 60 * 60) * 1000;
            this.tokenCache.set(cacheKey, {
                token: response.access_token,
                expiresAt: expiresAt
            });
            return response.access_token;
        }
        
        throw new Error(`获取access_token失败: ${JSON.stringify(response)}`);
    }
    
    // 讯飞星火API调用
    async callSparkApi(message, apiKey, options) {
        // 讯飞API需要特殊的认证方式，这里提供基础框架
        throw new Error('讯飞星火API需要特殊认证，请参考官方文档实现');
    }
    
    // DeepSeek API调用
    async callDeepSeekApi(message, apiKey, options) {
        const url = 'https://api.deepseek.com/v1/chat/completions';
        
        const response = await this.makeRequest(url, {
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
        
        if (response.choices && response.choices[0]) {
            return response.choices[0].message.content;
        }
        throw new Error('DeepSeek API返回格式错误');
    }
    
    // Kimi API调用
    async callKimiApi(message, apiKey, options) {
        const url = 'https://api.moonshot.cn/v1/chat/completions';
        
        const response = await this.makeRequest(url, {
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
        
        if (response.choices && response.choices[0]) {
            return response.choices[0].message.content;
        }
        throw new Error('Kimi API返回格式错误');
    }
    
    // 统一的HTTP请求方法
    async makeRequest(url, options) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);
        
        // 如果是相对路径，使用当前域名
        const fullUrl = url.startsWith('/') ? `${window.location.origin}${url}` : url;
        
        try {
            const requestOptions = {
                ...options,
                signal: controller.signal
            };
            
            // 如果是后端API调用，添加credentials
            if (url.startsWith('/api/') || url.startsWith(`${window.APP_CONFIG.API_BASE_URL}/api/`)) {
                requestOptions.credentials = 'include';
            }
            
            const response = await fetch(fullUrl, requestOptions);
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            return await response.json();
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('请求超时');
            }
            throw error;
        }
    }
    
    // 测试API连接
    async testApi(apiKey, apiType) {
        try {
            const response = await this.makeRequest(`${window.APP_CONFIG.API_BASE_URL}/api/test`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    apiKey,
                    apiType
                })
            });
            
            return response;
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    }
    
    // 获取API状态
    getApiStatus() {
        const currentApi = this.config.getCurrentApi();
        const apiConfig = this.config.getCurrentApiConfig();
        const isConfigured = this.config.isApiConfigured(currentApi);
        
        return {
            currentApi,
            apiName: apiConfig.name,
            isConfigured,
            isFree: apiConfig.free,
            description: apiConfig.description
        };
    }
}

// 创建全局AI API客户端实例
window.aiApiClient = new AIApiClient();

// 导出API客户端类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIApiClient;
}