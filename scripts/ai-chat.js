// AI聊天界面组件
class AIChatWidget {
    constructor() {
        this.isOpen = false;
        this.isMinimized = false;
        this.chatHistory = [];
        this.initialized = false;
    }
    
    init() {
        // 防止重复初始化
        if (this.initialized) {
            return;
        }
        
        // 确保DOM已加载
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.createChatWidget();
                this.bindEvents();
                this.loadChatHistory();
                this.initialized = true;
            });
        } else {
            this.createChatWidget();
            this.bindEvents();
            this.loadChatHistory();
            this.initialized = true;
        }
    }
    
    createChatWidget() {
        // 创建聊天按钮
        const chatButton = document.createElement('div');
        chatButton.id = 'aiChatButton';
        chatButton.className = 'ai-chat-button';
        chatButton.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                <path d="M8 9h8"></path>
                <path d="M8 13h6"></path>
            </svg>
            <span class="chat-badge" id="chatBadge" style="display: none;">AI</span>
        `;
        
        // 创建聊天窗口
        const chatWidget = document.createElement('div');
        chatWidget.id = 'aiChatWidget';
        chatWidget.className = 'ai-chat-widget';
        chatWidget.style.display = 'none';
        chatWidget.innerHTML = `
            <div class="chat-header">
                <div class="chat-title">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="3"></circle>
                        <path d="M12 1v6m0 6v6"></path>
                        <path d="m21 12-6 0m-6 0-6 0"></path>
                    </svg>
                    <span>AI助手</span>
                    <span class="api-status" id="apiStatusIndicator">未配置</span>
                </div>
                <div class="chat-controls">
                    <button class="chat-control-btn" id="minimizeChat" title="最小化">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                    </button>
                    <button class="chat-control-btn" id="closeChat" title="关闭">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="welcome-message">
                    <div class="ai-message">
                        <div class="message-avatar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M12 1v6m0 6v6"></path>
                                <path d="m21 12-6 0m-6 0-6 0"></path>
                            </svg>
                        </div>
                        <div class="message-content">
                            <p>你好！我是AI助手，可以帮你解答问题、总结文章内容等。</p>
                            <p>请先在管理后台配置AI API才能使用聊天功能。</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="chat-input-container">
                <div class="chat-input-wrapper">
                    <textarea id="chatInput" placeholder="输入你的问题..." rows="1" disabled></textarea>
                    <button id="sendMessage" class="send-btn" disabled>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="22" y1="2" x2="11" y2="13"></line>
                            <polygon points="22,2 15,22 11,13 2,9"></polygon>
                        </svg>
                    </button>
                </div>
                <div class="chat-suggestions" id="chatSuggestions">
                    <button class="suggestion-btn" data-text="总结这篇文章的主要内容">📄 总结文章</button>
                    <button class="suggestion-btn" data-text="这篇文章讲了什么技术要点？">💡 技术要点</button>
                    <button class="suggestion-btn" data-text="有什么相关的学习建议吗？">📚 学习建议</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(chatButton);
        document.body.appendChild(chatWidget);
        
        this.chatButton = chatButton;
        this.chatWidget = chatWidget;
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInput = document.getElementById('chatInput');
        this.sendButton = document.getElementById('sendMessage');
    }
    
    bindEvents() {
        // 聊天按钮点击
        this.chatButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.toggleChat();
        });
        
        // 关闭聊天
        const closeBtn = document.getElementById('closeChat');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.closeChat();
            });
        }
        
        // 最小化聊天
        const minimizeBtn = document.getElementById('minimizeChat');
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.minimizeChat();
            });
        }
        
        // 发送消息
        if (this.sendButton) {
            this.sendButton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.sendMessage();
            });
        }
        
        // 输入框事件
        if (this.chatInput) {
            this.chatInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            this.chatInput.addEventListener('input', () => {
                this.autoResizeTextarea();
            });
            
            // 确保输入框可以获得焦点
            this.chatInput.addEventListener('click', (e) => {
                e.stopPropagation();
                if (!this.chatInput.disabled) {
                    this.chatInput.focus();
                }
            });
        }
        
        // 建议按钮点击
        document.getElementById('chatSuggestions').addEventListener('click', (e) => {
            if (e.target.classList.contains('suggestion-btn')) {
                const text = e.target.getAttribute('data-text');
                this.chatInput.value = text;
                this.autoResizeTextarea();
                this.chatInput.focus();
            }
        });
        
        // 点击外部区域关闭聊天框
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.isMinimized) {
                // 检查点击是否在聊天框内部
                if (!this.chatWidget.contains(e.target) && !this.chatButton.contains(e.target)) {
                    this.closeChat();
                }
            }
        });
        
        // 阻止聊天框内部点击事件冒泡
        this.chatWidget.addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        // 检查AI配置状态
        this.checkAIStatus();
        
        // 监听AI配置变化
        window.addEventListener('storage', () => {
            this.checkAIStatus();
        });
    }
    
    async checkAIStatus() {
        const statusIndicator = document.getElementById('apiStatusIndicator');
        
        try {
            // 检查AI配置是否可用
            let isConfigured = false;
            
            if (window.aiConfig) {
                // 确保配置已加载
                await window.aiConfig.loadConfig();
                const currentApi = window.aiConfig.getCurrentApi();
                isConfigured = window.aiConfig.isApiConfigured(currentApi);
                
                // 如果本地检测未配置，再次从服务器验证
                if (!isConfigured) {
                    const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                        credentials: 'include'
                    });
                    if (response.ok) {
                        const config = await response.json();
                        // 检查服务器端是否有API密钥配置
                        if (config.apiKeys && config.currentApi) {
                            const currentApiKey = config.apiKeys[config.currentApi];
                            isConfigured = !!currentApiKey;
                        }
                    }
                }
            } else {
                // 如果aiConfig未加载，尝试通过API检查
                const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/config`, {
                    credentials: 'include'
                });
                if (response.ok) {
                    const config = await response.json();
                    if (config.apiKeys && config.currentApi) {
                        const currentApiKey = config.apiKeys[config.currentApi];
                        isConfigured = !!currentApiKey;
                    }
                }
            }
            
            if (isConfigured) {
                statusIndicator.textContent = '已连接';
                statusIndicator.className = 'api-status connected';
                this.chatInput.disabled = false;
                this.sendButton.disabled = false;
                this.chatInput.placeholder = '输入你的问题...';
                
                // 更新欢迎消息
                this.updateWelcomeMessage(true);
            } else {
                statusIndicator.textContent = '未配置';
                statusIndicator.className = 'api-status disconnected';
                this.chatInput.disabled = true;
                this.sendButton.disabled = true;
                this.chatInput.placeholder = '请先配置AI API...';
                
                // 更新欢迎消息
                this.updateWelcomeMessage(false);
            }
        } catch (error) {
            console.error('检查AI状态失败:', error);
            statusIndicator.textContent = '连接错误';
            statusIndicator.className = 'api-status disconnected';
            this.chatInput.disabled = true;
            this.sendButton.disabled = true;
            this.chatInput.placeholder = '连接错误，请检查配置...';
            this.updateWelcomeMessage(false);
        }
    }
    
    updateWelcomeMessage(isConfigured) {
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message .message-content');
        if (welcomeMessage) {
            if (isConfigured) {
                welcomeMessage.innerHTML = `
                    <p>你好！我是AI助手，可以帮你解答问题、总结文章内容等。</p>
                    <p>有什么我可以帮助你的吗？</p>
                `;
            } else {
                welcomeMessage.innerHTML = `
                    <p>你好！我是AI助手，可以帮你解答问题、总结文章内容等。</p>
                    <p>请先在管理后台配置AI API才能使用聊天功能。</p>
                `;
            }
        }
    }
    
    toggleChat() {
        if (this.isOpen) {
            this.closeChat();
        } else {
            this.openChat();
        }
    }
    
    openChat() {
        this.chatWidget.style.display = 'flex';
        this.chatButton.style.display = 'none';
        this.isOpen = true;
        this.isMinimized = false;
        
        // 聚焦输入框
        setTimeout(() => {
            if (!this.chatInput.disabled) {
                this.chatInput.focus();
            }
        }, 100);
    }
    
    closeChat() {
        this.chatWidget.style.display = 'none';
        this.chatButton.style.display = 'flex';
        this.isOpen = false;
        this.isMinimized = false;
    }
    
    minimizeChat() {
        this.chatWidget.style.display = 'none';
        this.chatButton.style.display = 'flex';
        this.isOpen = false;
        this.isMinimized = true;
        
        // 显示未读消息提示
        const badge = document.getElementById('chatBadge');
        badge.style.display = 'block';
    }
    
    async sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message || !window.aiApiClient) return;
        
        // 添加用户消息
        this.addMessage(message, 'user');
        
        // 清空输入框
        this.chatInput.value = '';
        this.autoResizeTextarea();
        
        // 创建AI消息容器
        const aiMessageId = this.addMessage('', 'ai');
        const aiMessageElement = document.querySelector(`[data-message-id="${aiMessageId}"] .message-content`);
        const aiMessageDiv = document.querySelector(`[data-message-id="${aiMessageId}"]`);
        
        try {
            // 添加流式动画类
            if (aiMessageDiv) {
                aiMessageDiv.classList.add('streaming');
            }
            
            // 获取当前页面内容作为上下文
            const pageContext = this.getPageContext();
            const contextualMessage = pageContext ? `${pageContext}\n\n用户问题：${message}` : message;
            
            // 使用流式API
            await window.aiApiClient.chatStream(contextualMessage, {
                maxTokens: 1000,
                temperature: 0.7
            }, (content) => {
                // 实时更新消息内容
                if (aiMessageElement) {
                    aiMessageElement.innerHTML = this.formatMessage(content);
                    // 滚动到底部
                    this.scrollToBottom();
                }
                
                // 同时更新chatHistory中的内容
                const messageIndex = this.chatHistory.findIndex(msg => msg.id === aiMessageId);
                if (messageIndex !== -1) {
                    this.chatHistory[messageIndex].content = content;
                }
            });
            
            // 移除流式动画类
            if (aiMessageDiv) {
                aiMessageDiv.classList.remove('streaming');
            }
            
        } catch (error) {
            // 移除流式动画类
            if (aiMessageDiv) {
                aiMessageDiv.classList.remove('streaming');
            }
            // 显示错误消息
            if (aiMessageElement) {
                aiMessageElement.innerHTML = `<p style="color: #ef4444;">抱歉，发生了错误：${error.message}</p>`;
            }
        }
        
        // 保存聊天历史
        this.saveChatHistory();
    }
    
    getPageContext() {
        // 获取当前页面的文章内容作为上下文
        const articleContent = document.querySelector('.article-content');
        const articleTitle = document.querySelector('.article-title, h1');
        
        if (articleContent && articleTitle) {
            const title = articleTitle.textContent.trim();
            const content = articleContent.textContent.trim().substring(0, 2000); // 限制长度
            return `当前文章标题：${title}\n文章内容摘要：${content}`;
        }
        
        return null;
    }
    
    addMessage(content, type, isLoading = false, isError = false) {
        const messageId = 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        messageDiv.id = messageId;
        messageDiv.setAttribute('data-message-id', messageId);
        
        if (isError) {
            messageDiv.classList.add('error-message');
        }
        
        const avatar = type === 'ai' ? `
            <div class="message-avatar">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="3"></circle>
                    <path d="M12 1v6m0 6v6"></path>
                    <path d="m21 12-6 0m-6 0-6 0"></path>
                </svg>
            </div>
        ` : '';
        
        messageDiv.innerHTML = `
            ${avatar}
            <div class="message-content">
                ${content ? this.formatMessage(content) : ''}
                ${isLoading ? '<div class="typing-indicator"><span></span><span></span><span></span></div>' : ''}
            </div>
        `;
        
        // 移除欢迎消息
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        // 添加到聊天历史
        if (!isLoading) {
            this.chatHistory.push({
                id: messageId,
                content,
                type,
                timestamp: new Date().toISOString(),
                isError
            });
            // 立即保存聊天历史
            this.saveChatHistory();
        }

        return messageId;
    }
    
    formatMessage(content) {
        // 使用marked库渲染markdown格式
        if (typeof marked !== 'undefined') {
            try {
                // 配置marked选项
                marked.setOptions({
                    breaks: true, // 支持换行
                    gfm: true, // 支持GitHub风格的markdown
                    sanitize: false, // 允许HTML
                    highlight: function(code, lang) {
                        // 如果有highlight.js，使用代码高亮
                        if (typeof hljs !== 'undefined' && lang && hljs.getLanguage(lang)) {
                            try {
                                return hljs.highlight(code, { language: lang }).value;
                            } catch (err) {
                                return code;
                            }
                        }
                        return code;
                    }
                });
                return marked.parse(content);
            } catch (error) {
                console.warn('Markdown渲染失败，使用纯文本:', error);
                return content.replace(/\n/g, '<br>');
            }
        } else {
            // 如果marked库未加载，使用简单的文本格式化
            return content.replace(/\n/g, '<br>');
        }
    }
    
    removeMessage(messageId) {
        const messageElement = document.getElementById(messageId);
        if (messageElement) {
            messageElement.remove();
        }
    }
    
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    autoResizeTextarea() {
        this.chatInput.style.height = 'auto';
        this.chatInput.style.height = Math.min(this.chatInput.scrollHeight, 120) + 'px';
    }
    
    saveChatHistory() {
        try {
            localStorage.setItem('ai_chat_history', JSON.stringify(this.chatHistory));
        } catch (error) {
            console.warn('无法保存聊天历史:', error);
        }
    }
    
    loadChatHistory() {
        try {
            const saved = localStorage.getItem('ai_chat_history');
            if (saved) {
                this.chatHistory = JSON.parse(saved);
                this.renderChatHistory();
            }
        } catch (error) {
            console.warn('无法加载聊天历史:', error);
        }
    }
    
    renderChatHistory() {
        // 清除欢迎消息
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage && this.chatHistory.length > 0) {
            welcomeMessage.remove();
        }
        
        // 渲染历史消息
        this.chatHistory.forEach(msg => {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${msg.type}-message`;
            messageDiv.id = msg.id;
            
            if (msg.isError) {
                messageDiv.classList.add('error-message');
            }
            
            const avatar = msg.type === 'ai' ? `
                <div class="message-avatar">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="3"></circle>
                        <path d="M12 1v6m0 6v6"></path>
                        <path d="m21 12-6 0m-6 0-6 0"></path>
                    </svg>
                </div>
            ` : '';
            
            messageDiv.innerHTML = `
                ${avatar}
                <div class="message-content">
                    ${this.formatMessage(msg.content)}
                </div>
            `;
            
            this.chatMessages.appendChild(messageDiv);
        });
        
        this.scrollToBottom();
    }
    
    clearHistory() {
        this.chatHistory = [];
        this.chatMessages.innerHTML = '';
        this.saveChatHistory();
        
        // 重新显示欢迎消息
        this.updateWelcomeMessage(window.aiConfig && window.aiConfig.isApiConfigured(window.aiConfig.getCurrentApi()));
    }
}

// 全局变量，供外部访问
let aiChatWidget;

// 导出AI聊天组件
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIChatWidget;
}