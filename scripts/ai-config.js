// AI API 配置管理
class AIConfig {
    constructor() {
        this.apis = {
            gemini: {
                name: 'Google Gemini',
                baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
                model: 'gemini-1.5-flash',
                free: true,
                description: '谷歌免费AI模型，支持多模态',
                keyRequired: true,
                keyPlaceholder: '请输入 Google AI Studio API Key'
            },
            glm: {
                name: '智谱 GLM-4-Flash',
                baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
                model: 'glm-4-flash',
                free: true,
                description: '智谱免费模型，中文支持优秀',
                keyRequired: true,
                keyPlaceholder: '请输入智谱 API Key'
            },
            ernie: {
                name: '百度文心一言',
                baseUrl: 'https://qianfan.baidubce.com/v2/chat/completions',
                model: 'ernie-3.5-8k',
                free: true,
                description: '百度免费模型，国内访问稳定',
                keyRequired: true,
                keyPlaceholder: '请输入 Bearer Token 或 API_KEY|SECRET_KEY'
            },
            spark: {
                name: '讯飞星火',
                baseUrl: 'https://spark-api.xf-yun.com/v1.1/chat',
                model: 'spark-lite',
                free: true,
                description: '讯飞免费模型，适合教育办公',
                keyRequired: true,
                keyPlaceholder: '请输入讯飞 API Key'
            },
            deepseek: {
                name: 'DeepSeek',
                baseUrl: 'https://api.deepseek.com/v1',
                model: 'deepseek-chat',
                free: false,
                freeCredits: '注册送10元',
                description: 'DeepSeek模型，注册送额度',
                keyRequired: true,
                keyPlaceholder: '请输入 DeepSeek API Key'
            },
            kimi: {
                name: 'Kimi',
                baseUrl: 'https://api.moonshot.cn/v1',
                model: 'moonshot-v1-8k',
                free: false,
                freeCredits: '注册送15元',
                description: 'Kimi模型，超长上下文',
                keyRequired: true,
                keyPlaceholder: '请输入 Kimi API Key'
            }
        };
        
        this.currentApi = this.loadCurrentApi();
        this.apiKeys = {};
        this.loadConfig();
    }
    
    // 获取所有API配置
    getAllApis() {
        return this.apis;
    }
    
    // 获取免费API列表
    getFreeApis() {
        return Object.entries(this.apis)
            .filter(([key, config]) => config.free)
            .reduce((acc, [key, config]) => {
                acc[key] = config;
                return acc;
            }, {});
    }
    
    // 获取当前选中的API
    getCurrentApi() {
        return this.currentApi || 'gemini';
    }
    
    // 设置当前API
    async setCurrentApi(apiKey) {
        if (this.apis[apiKey]) {
            try {
                const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        currentApi: apiKey
                    })
                });
                
                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        this.currentApi = apiKey;
                        this.saveCurrentApi();
                    }
                    return result.success;
                }
                return false;
            } catch (error) {
                console.error('设置当前API失败:', error);
                return false;
            }
        }
        return false;
    }
    
    // 获取当前API配置
    getCurrentApiConfig() {
        const currentKey = this.getCurrentApi();
        return this.apis[currentKey];
    }
    
    // 获取指定API配置
    getApiConfig(apiKey) {
        return this.apis[apiKey];
    }
    
    // 设置API密钥
    async setApiKey(apiKey, key) {
        if (this.apis[apiKey]) {
            try {
                const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        apiKey: key,
                        apiType: apiKey
                    })
                });
                
                if (response.ok) {
                    const result = await response.json();
                    if (result.success) {
                        this.apiKeys[apiKey] = key;
                    }
                    return result.success;
                }
                return false;
            } catch (error) {
                console.error('设置API密钥失败:', error);
                return false;
            }
        }
        return false;
    }
    
    // 获取API密钥
    getApiKey(apiKey) {
        return this.apiKeys[apiKey] || '';
    }
    
    // 检查API是否已配置
    isApiConfigured(apiKey) {
        const config = this.apis[apiKey];
        if (!config) return false;
        if (config.keyRequired) {
            return !!this.getApiKey(apiKey);
        }
        return true;
    }
    
    // 获取可用的API列表（已配置密钥的）
    getAvailableApis() {
        return Object.entries(this.apis)
            .filter(([key, config]) => this.isApiConfigured(key))
            .reduce((acc, [key, config]) => {
                acc[key] = config;
                return acc;
            }, {});
    }
    
    // 保存当前API到本地存储
    saveCurrentApi() {
        localStorage.setItem('ai_current_api', this.currentApi);
    }
    
    // 从本地存储加载当前API
    loadCurrentApi() {
        return localStorage.getItem('ai_current_api') || 'gemini';
    }
    
    // 保存API密钥到后端
    async saveApiKeys() {
        try {
            const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    apiKeys: this.apiKeys
                })
            });
            
            if (!response.ok) {
                throw new Error('保存API密钥失败');
            }
            
            const result = await response.json();
            return result.success;
        } catch (error) {
            console.error('保存API密钥失败:', error);
            return false;
        }
    }
    
    // 从后端加载API密钥
    async loadApiKeys() {
        try {
            const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                credentials: 'include'
            });
            if (response.ok) {
                const config = await response.json();
                return config.apiKeys || {};
            }
            return {};
        } catch (error) {
            console.error('加载API密钥失败:', error);
            return {};
        }
    }
    
    // 清除所有API密钥
    async clearApiKeys() {
        try {
            const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                method: 'DELETE',
                credentials: 'include'
            });
            
            if (response.ok) {
                this.apiKeys = {};
                return true;
            }
            return false;
        } catch (error) {
            console.error('清除API密钥失败:', error);
            return false;
        }
    }
    
    // 导出配置
    exportConfig() {
        return {
            currentApi: this.currentApi,
            apiKeys: this.apiKeys
        };
    }
    
    // 导入配置
    async importConfig(config) {
        try {
            const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(config)
        });
            
            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    if (config.currentApi && this.apis[config.currentApi]) {
                        this.currentApi = config.currentApi;
                        this.saveCurrentApi();
                    }
                    if (config.apiKeys) {
                        this.apiKeys = { ...this.apiKeys, ...config.apiKeys };
                    }
                }
                return result.success;
            }
            return false;
        } catch (error) {
            console.error('导入配置失败:', error);
            return false;
        }
    }
    
    // 从后端加载完整配置
    async loadConfig() {
        try {
            const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                credentials: 'include'
            });
            if (response.ok) {
                const config = await response.json();
                this.currentApi = config.currentApi || 'gemini';
                this.apiKeys = config.apiKeys || {};
            }
        } catch (error) {
            console.error('加载AI配置失败:', error);
        }
    }
}

// 创建全局AI配置实例
window.aiConfig = new AIConfig();
// 自动加载配置
window.aiConfig.loadConfig();

// 导出配置类
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIConfig;
}