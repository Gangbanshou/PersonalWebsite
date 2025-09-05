// AI API 调用核心逻辑
class AIApiClient {
    constructor() {
        this.config = window.aiConfig;
        this.requestTimeout = 30000; // 30秒超时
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
        // 注意：百度API需要先获取access_token，这里简化处理
        const url = `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/ernie-speed-8k?access_token=${apiKey}`;
        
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
        
        if (response.result) {
            return response.result;
        }
        throw new Error('文心一言API返回格式错误');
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