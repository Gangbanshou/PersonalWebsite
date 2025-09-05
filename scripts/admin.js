// 文章管理页面功能

// 文章数据存储
let articles = [];
let currentEditingId = null;
let isPreviewMode = false;

// DOM元素变量
let articlesTableBody, articleModal, deleteModal, articleForm, modalTitle, previewContent, articleContent;
let newArticleBtn, aiConfigBtn, modalClose, cancelBtn, saveBtn, deleteModalClose, deleteCancel, deleteConfirm;
let aiConfigModal, aiConfigClose, aiConfigCancel, aiConfigSave, apiSelect, apiKey, toggleApiKey, testApiBtn, testResult, apiName, apiFree, apiDescription, apiStatus;
let categoryFilter, statusFilter, articleSearch;
let articleCover, coverPreview, coverPlaceholder, coverImage, coverActions, changeCoverBtn, removeCoverBtn;

// 初始化页面
function initAdminPage() {
    // 获取DOM元素
    articlesTableBody = document.getElementById('articlesTableBody');
    articleModal = document.getElementById('articleModal');
    deleteModal = document.getElementById('deleteModal');
    articleForm = document.getElementById('articleForm');
    modalTitle = document.getElementById('modalTitle');
    previewContent = document.getElementById('previewContent');
    articleContent = document.getElementById('articleContent');
    
    // 按钮元素
    newArticleBtn = document.getElementById('newArticleBtn');
    aiConfigBtn = document.getElementById('aiConfigBtn');
    modalClose = document.getElementById('modalClose');
    cancelBtn = document.getElementById('cancelBtn');
    saveBtn = document.getElementById('saveBtn');
    deleteModalClose = document.getElementById('deleteModalClose');
    deleteCancel = document.getElementById('deleteCancel');
    deleteConfirm = document.getElementById('deleteConfirm');
    
    // AI配置相关元素
    aiConfigModal = document.getElementById('aiConfigModal');
    aiConfigClose = document.getElementById('aiConfigClose');
    aiConfigCancel = document.getElementById('aiConfigCancel');
    aiConfigSave = document.getElementById('aiConfigSave');
    apiSelect = document.getElementById('apiSelect');
    apiKey = document.getElementById('apiKey');
    toggleApiKey = document.getElementById('toggleApiKey');
    testApiBtn = document.getElementById('testApiBtn');
    testResult = document.getElementById('testResult');
    apiName = document.getElementById('apiName');
    apiFree = document.getElementById('apiFree');
    apiDescription = document.getElementById('apiDescription');
    apiStatus = document.getElementById('apiStatus');
    
    // 筛选元素
    categoryFilter = document.getElementById('categoryFilter');
    statusFilter = document.getElementById('statusFilter');
    articleSearch = document.getElementById('articleSearch');
    
    // 封面图片相关元素
    articleCover = document.getElementById('articleCover');
    coverPreview = document.getElementById('coverPreview');
    coverPlaceholder = document.getElementById('coverPlaceholder');
    coverImage = document.getElementById('coverImage');
    coverActions = document.getElementById('coverActions');
    changeCoverBtn = document.getElementById('changeCoverBtn');
    removeCoverBtn = document.getElementById('removeCoverBtn');
    // 加载文章数据
    loadArticles();
    
    // 渲染文章列表
    renderArticlesList();
    
    // 绑定事件
    bindEvents();
    
    // 初始化编辑器
    initEditor();
}

// 加载文章数据
function loadArticles() {
    // 从localStorage加载或使用默认数据
    const savedArticles = localStorage.getItem('blog_articles');
    if (savedArticles) {
        articles = JSON.parse(savedArticles);
    } else {
        // 使用默认文章数据
        articles = [
            {
                id: 1,
                title: "使用 Supabase 构建现代化 AI 应用",
                excerpt: "探索如何利用 Supabase 的强大功能，结合 AI 技术构建下一代应用程序。从数据库设计到实时功能，全面解析现代化开发流程。",
                content: "# 使用 Supabase 构建现代化 AI 应用\n\n在当今快速发展的技术环境中，开发者需要能够快速构建和部署现代化应用程序的工具。Supabase 作为一个开源的 Firebase 替代品，为开发者提供了构建现代化 AI 应用所需的所有工具。\n\n## 什么是 Supabase？\n\nSupabase 是一个开源的后端即服务（BaaS）平台，它提供了：\n\n- **PostgreSQL 数据库**：功能强大的关系型数据库\n- **实时订阅**：实时数据同步功能\n- **身份验证**：完整的用户管理系统\n- **即时 API**：自动生成的 RESTful API\n- **边缘函数**：服务器端逻辑处理\n- **存储**：文件上传和管理",
                category: "AI",
                tags: ["Supabase", "AI", "数据库", "实时应用"],
                date: "2025-01-15",
                readingTime: "8 分钟",
                status: "published",
                cover: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
                createdAt: "2025-01-15T10:00:00Z",
                updatedAt: "2025-01-15T10:00:00Z"
            },
            {
                id: 2,
                title: "《长安的荔枝》读后感：历史与人性的交织",
                excerpt: "马伯庸笔下的唐代长安，不仅仅是一个历史背景，更是人性复杂面的展现舞台。通过一颗荔枝的传奇旅程，我们看到了权力、欲望与人情的纠葛。",
                content: "# 《长安的荔枝》读后感：历史与人性的交织\n\n马伯庸的《长安的荔枝》是一部让人印象深刻的历史小说。作者以独特的视角，通过一个看似简单的故事——为杨贵妃运送荔枝，展现了唐代社会的复杂面貌和人性的多重层次。\n\n## 历史的细节与想象\n\n### 真实的历史背景\n\n小说以唐玄宗时期为背景，那个盛唐的黄金时代。作者在历史真实性和文学创作之间找到了完美的平衡点。",
                category: "生活感悟",
                tags: ["读书笔记", "历史小说", "马伯庸", "人性思考"],
                date: "2025-01-10",
                readingTime: "6 分钟",
                status: "published",
                createdAt: "2025-01-10T14:30:00Z",
                updatedAt: "2025-01-10T14:30:00Z"
            }
        ];
        saveArticles();
    }
}

// 保存文章数据
function saveArticles() {
    localStorage.setItem('blog_articles', JSON.stringify(articles));
    // 同时更新main.js中的数据
    if (window.articlesData) {
        window.articlesData = articles;
    }
}

// 渲染文章列表
function renderArticlesList() {
    const filteredArticles = getFilteredArticles();
    
    if (filteredArticles.length === 0) {
        articlesTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <div class="empty-state-icon">📝</div>
                    <h3>暂无文章</h3>
                    <p>点击"新建文章"开始创作吧！</p>
                </td>
            </tr>
        `;
        return;
    }
    
    const articlesHtml = filteredArticles.map(article => `
        <tr>
            <td>
                <div class="article-title">${article.title}</div>
            </td>
            <td>
                <span class="category-badge">${article.category}</span>
            </td>
            <td>
                <span class="status-badge status-${article.status}">
                    ${article.status === 'published' ? '已发布' : '草稿'}
                </span>
            </td>
            <td>
                <div class="article-date">${formatDate(article.createdAt)}</div>
            </td>
            <td>
                <div class="article-actions">
                    <button class="action-btn edit-btn" onclick="editArticle(${article.id})" title="编辑">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="action-btn delete-btn" onclick="confirmDeleteArticle(${article.id})" title="删除">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3,6 5,6 21,6"></polyline>
                            <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
    
    articlesTableBody.innerHTML = articlesHtml;
}

// 获取筛选后的文章
function getFilteredArticles() {
    let filtered = [...articles];
    
    // 分类筛选
    const categoryValue = categoryFilter.value;
    if (categoryValue) {
        filtered = filtered.filter(article => article.category === categoryValue);
    }
    
    // 状态筛选
    const statusValue = statusFilter.value;
    if (statusValue) {
        filtered = filtered.filter(article => article.status === statusValue);
    }
    
    // 搜索筛选
    const searchValue = articleSearch.value.toLowerCase();
    if (searchValue) {
        filtered = filtered.filter(article => 
            article.title.toLowerCase().includes(searchValue) ||
            article.excerpt.toLowerCase().includes(searchValue) ||
            article.tags.some(tag => tag.toLowerCase().includes(searchValue))
        );
    }
    
    // 按创建时间倒序排列
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return filtered;
}

// 绑定事件
function bindEvents() {
    // 新建文章
    newArticleBtn.addEventListener('click', () => {
        openArticleModal();
    });
    
    // AI配置
    aiConfigBtn.addEventListener('click', openAiConfigModal);
    
    // 关闭模态框
    modalClose.addEventListener('click', closeArticleModal);
    cancelBtn.addEventListener('click', closeArticleModal);
    
    // AI配置模态框
    aiConfigClose.addEventListener('click', closeAiConfigModal);
    aiConfigCancel.addEventListener('click', closeAiConfigModal);
    aiConfigSave.addEventListener('click', saveAiConfig);
    
    // AI配置交互
    apiSelect.addEventListener('change', updateApiInfo);
    toggleApiKey.addEventListener('click', toggleApiKeyVisibility);
    testApiBtn.addEventListener('click', testApiConnection);
    
    // 保存文章
    saveBtn.addEventListener('click', saveArticle);
    
    // 删除确认模态框
    deleteModalClose.addEventListener('click', closeDeleteModal);
    deleteCancel.addEventListener('click', closeDeleteModal);
    deleteConfirm.addEventListener('click', deleteArticle);
    
    // 筛选和搜索
    categoryFilter.addEventListener('change', renderArticlesList);
    statusFilter.addEventListener('change', renderArticlesList);
    articleSearch.addEventListener('input', debounce(renderArticlesList, 300));
    
    // 点击模态框外部关闭
    articleModal.addEventListener('click', (e) => {
        if (e.target === articleModal) {
            closeArticleModal();
        }
    });
    
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
            closeDeleteModal();
        }
    });
    
    aiConfigModal.addEventListener('click', (e) => {
        if (e.target === aiConfigModal) {
            closeAiConfigModal();
        }
    });
    
    // 封面图片上传事件
    coverPreview.addEventListener('click', () => {
        articleCover.click();
    });
    
    articleCover.addEventListener('change', handleCoverUpload);
    changeCoverBtn.addEventListener('click', () => {
        articleCover.click();
    });
    removeCoverBtn.addEventListener('click', removeCoverImage);
}

// 初始化编辑器
function initEditor() {
    const toolbar = document.querySelector('.editor-toolbar');
    
    toolbar.addEventListener('click', (e) => {
        const btn = e.target.closest('.toolbar-btn');
        if (!btn) return;
        
        const action = btn.dataset.action;
        handleEditorAction(action, btn);
    });
}

// 处理编辑器操作
function handleEditorAction(action, btn) {
    const textarea = articleContent;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    
    let replacement = '';
    let cursorOffset = 0;
    
    switch (action) {
        case 'bold':
            replacement = `**${selectedText || '粗体文本'}**`;
            cursorOffset = selectedText ? 0 : -4;
            break;
        case 'italic':
            replacement = `*${selectedText || '斜体文本'}*`;
            cursorOffset = selectedText ? 0 : -3;
            break;
        case 'heading':
            replacement = `## ${selectedText || '标题'}`;
            cursorOffset = selectedText ? 0 : -2;
            break;
        case 'link':
            replacement = `[${selectedText || '链接文本'}](url)`;
            cursorOffset = selectedText ? -5 : -9;
            break;
        case 'code':
            if (selectedText.includes('\n')) {
                replacement = `\`\`\`\n${selectedText || '代码'}\n\`\`\``;
                cursorOffset = selectedText ? 0 : -4;
            } else {
                replacement = `\`${selectedText || '代码'}\``;
                cursorOffset = selectedText ? 0 : -2;
            }
            break;
        case 'preview':
            togglePreview(btn);
            return;
    }
    
    // 替换选中文本
    const newValue = textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    textarea.value = newValue;
    
    // 设置光标位置
    const newCursorPos = start + replacement.length + cursorOffset;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
    textarea.focus();
}

// 切换预览模式
function togglePreview(btn) {
    isPreviewMode = !isPreviewMode;
    
    if (isPreviewMode) {
        // 显示预览
        articleContent.style.display = 'none';
        previewContent.style.display = 'block';
        previewContent.innerHTML = marked.parse(articleContent.value);
        btn.classList.add('active');
        
        // 代码高亮
        previewContent.querySelectorAll('pre code').forEach((block) => {
            hljs.highlightElement(block);
        });
    } else {
        // 显示编辑器
        articleContent.style.display = 'block';
        previewContent.style.display = 'none';
        btn.classList.remove('active');
    }
}

// 打开文章模态框
function openArticleModal(article = null) {
    currentEditingId = article ? article.id : null;
    modalTitle.textContent = article ? '编辑文章' : '新建文章';
    
    if (article) {
        // 编辑模式，填充表单
        document.getElementById('articleTitle').value = article.title;
        document.getElementById('articleCategory').value = article.category;
        document.getElementById('articleExcerpt').value = article.excerpt;
        document.getElementById('articleTags').value = article.tags.join(', ');
        document.getElementById('articleReadingTime').value = article.readingTime;
        document.getElementById('articleDate').value = article.date;
        document.getElementById('articleStatus').value = article.status;
        document.getElementById('articleContent').value = article.content;
        
        // 处理封面图片
        if (article.cover) {
            showCoverPreview(article.cover);
        } else {
            resetCoverUpload();
        }
    } else {
        // 新建模式，清空表单
        articleForm.reset();
        document.getElementById('articleStatus').value = 'draft';
        // 设置默认日期为今天
        document.getElementById('articleDate').value = new Date().toISOString().split('T')[0];
        // 重置封面图片
        resetCoverUpload();
    }
    
    // 重置预览模式
    isPreviewMode = false;
    articleContent.style.display = 'block';
    previewContent.style.display = 'none';
    document.querySelector('[data-action="preview"]').classList.remove('active');
    
    articleModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// 关闭文章模态框
function closeArticleModal() {
    articleModal.classList.remove('active');
    document.body.style.overflow = '';
    currentEditingId = null;
    // 重置封面图片
    resetCoverUpload();
}

// 保存文章
function saveArticle() {
    const formData = new FormData(articleForm);
    const articleData = {
        title: formData.get('title').trim(),
        category: formData.get('category'),
        excerpt: formData.get('excerpt').trim(),
        tags: formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag),
        readingTime: formData.get('readingTime').trim(),
        date: formData.get('date'),
        status: formData.get('status'),
        content: formData.get('content').trim()
    };
    
    // 获取封面图片
    const coverImageSrc = coverImage && coverImage.src && !coverImage.src.includes('placeholder') ? coverImage.src : null;
    if (coverImageSrc) {
        articleData.cover = coverImageSrc;
    }
    
    // 验证必填字段
    if (!articleData.title || !articleData.category || !articleData.content) {
        alert('请填写标题、分类和内容');
        return;
    }
    
    const now = new Date().toISOString();
    
    if (currentEditingId) {
        // 编辑现有文章
        const articleIndex = articles.findIndex(a => a.id === currentEditingId);
        if (articleIndex !== -1) {
            // 使用用户选择的日期更新createdAt时间戳
            const selectedDate = articleData.date || new Date().toISOString().split('T')[0];
            const createdAtTime = new Date(selectedDate + 'T10:00:00Z').toISOString();
            
            articles[articleIndex] = {
                ...articles[articleIndex],
                ...articleData,
                createdAt: createdAtTime,
                updatedAt: now
            };
        }
    } else {
        // 新建文章
        const newId = Math.max(...articles.map(a => a.id), 0) + 1;
        // 使用用户选择的日期生成createdAt时间戳
        const selectedDate = articleData.date || new Date().toISOString().split('T')[0];
        const createdAtTime = new Date(selectedDate + 'T10:00:00Z').toISOString();
        
        const newArticle = {
            id: newId,
            ...articleData,
            createdAt: createdAtTime,
            updatedAt: now
        };
        articles.unshift(newArticle);
    }
    
    saveArticles();
    renderArticlesList();
    closeArticleModal();
    
    // 显示成功消息
    showMessage(currentEditingId ? '文章更新成功！' : '文章创建成功！', 'success');
}

// 编辑文章
function editArticle(id) {
    const article = articles.find(a => a.id === id);
    if (article) {
        openArticleModal(article);
    }
}

// 确认删除文章
function confirmDeleteArticle(id) {
    currentEditingId = id;
    deleteModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// 关闭删除确认模态框
function closeDeleteModal() {
    deleteModal.classList.remove('active');
    document.body.style.overflow = '';
    currentEditingId = null;
}

// 删除文章
function deleteArticle() {
    if (currentEditingId) {
        articles = articles.filter(a => a.id !== currentEditingId);
        saveArticles();
        renderArticlesList();
        closeDeleteModal();
        showMessage('文章删除成功！', 'success');
    }
}

// 显示消息
function showMessage(message, type = 'info') {
    // 创建消息元素
    const messageEl = document.createElement('div');
    messageEl.className = `message message-${type}`;
    messageEl.textContent = message;
    
    // 添加样式
    Object.assign(messageEl.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        color: 'white',
        fontWeight: '600',
        zIndex: '9999',
        transform: 'translateX(100%)',
        transition: 'transform 0.3s ease'
    });
    
    // 设置背景色
    if (type === 'success') {
        messageEl.style.background = '#48bb78';
    } else if (type === 'error') {
        messageEl.style.background = '#e53e3e';
    } else {
        messageEl.style.background = '#667eea';
    }
    
    document.body.appendChild(messageEl);
    
    // 显示动画
    setTimeout(() => {
        messageEl.style.transform = 'translateX(0)';
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        messageEl.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(messageEl);
        }, 300);
    }, 3000);
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// AI配置相关函数
function openAiConfigModal() {
    // 初始化AI配置
    if (window.aiConfig) {
        const currentApi = window.aiConfig.getCurrentApi();
        apiSelect.value = currentApi;
        updateApiInfo();
        
        // 加载当前API的密钥
        const currentKey = window.aiConfig.getApiKey(currentApi);
        if (currentKey) {
            apiKey.value = currentKey;
        } else {
            apiKey.value = '';
        }
    }
    
    aiConfigModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeAiConfigModal() {
    aiConfigModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // 清空测试结果
    testResult.style.display = 'none';
    testResult.className = 'test-result';
}

function updateApiInfo() {
    if (!window.aiConfig) return;
    
    const selectedApi = apiSelect.value;
    const apiConfig = window.aiConfig.getApiConfig(selectedApi);
    
    if (apiConfig) {
        apiName.textContent = apiConfig.name;
        apiFree.textContent = apiConfig.free ? '免费' : '付费';
        apiDescription.textContent = apiConfig.description;
        
        // 更新状态
        const isConfigured = window.aiConfig.isApiConfigured(selectedApi);
        apiStatus.textContent = isConfigured ? '已配置' : '未配置';
        apiStatus.style.color = isConfigured ? '#059669' : '#dc2626';
        
        // 加载对应的API密钥
        const currentKey = window.aiConfig.getApiKey(selectedApi);
        apiKey.value = currentKey || '';
        
        // 更新API密钥输入框的placeholder
        if (apiConfig.keyPlaceholder) {
            apiKey.placeholder = apiConfig.keyPlaceholder;
        } else {
            apiKey.placeholder = '请输入API密钥';
        }
        
        // 显示/隐藏API密钥输入框
        const apiKeyGroup = document.getElementById('apiKeyGroup');
        if (apiConfig.keyRequired) {
            apiKeyGroup.style.display = 'block';
        } else {
            apiKeyGroup.style.display = 'none';
        }
    }
}

function toggleApiKeyVisibility() {
    const isPassword = apiKey.type === 'password';
    apiKey.type = isPassword ? 'text' : 'password';
    
    // 更新图标
    const icon = toggleApiKey.querySelector('svg');
    if (isPassword) {
        // 显示眼睛斜杠图标
        icon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
    } else {
        // 显示眼睛图标
        icon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
}

async function testApiConnection() {
    if (!window.aiApiClient) {
        showTestResult('AI API客户端未初始化', 'error');
        return;
    }
    
    const selectedApi = apiSelect.value;
    const keyValue = apiKey.value.trim();
    
    if (!keyValue) {
        showTestResult('请输入API密钥', 'error');
        return;
    }
    
    // 显示测试中状态
    testApiBtn.disabled = true;
    testApiBtn.textContent = '测试中...';
    
    try {
        const result = await window.aiApiClient.testApi(keyValue, selectedApi);
        
        if (result.success) {
            showTestResult(`连接成功！响应: ${result.response}`, 'success');
        } else {
            showTestResult(`连接失败: ${result.message}`, 'error');
        }
    } catch (error) {
        showTestResult(`测试失败: ${error.message}`, 'error');
    } finally {
        testApiBtn.disabled = false;
        testApiBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22,4 12,14.01 9,11.01"></polyline>
            </svg>
            测试连接
        `;
    }
}

function showTestResult(message, type) {
    testResult.textContent = message;
    testResult.className = `test-result ${type}`;
    testResult.style.display = 'block';
}

async function saveAiConfig() {
    if (!window.aiConfig) {
        showMessage('AI配置模块未初始化', 'error');
        return;
    }
    
    const selectedApi = apiSelect.value;
    const keyValue = apiKey.value.trim();
    
    try {
        // 保存当前选择的API
        await window.aiConfig.setCurrentApi(selectedApi);
        
        // 保存API密钥（如果有）
        if (keyValue) {
            const success = await window.aiConfig.setApiKey(selectedApi, keyValue);
            if (!success) {
                showMessage('API密钥保存失败', 'error');
                return;
            }
        }
        
        showMessage('AI配置保存成功', 'success');
        closeAiConfigModal();
        
        // 更新按钮状态
        await updateAiConfigButtonStatus();
    } catch (error) {
        showMessage(`保存配置失败: ${error.message}`, 'error');
    }
}

async function updateAiConfigButtonStatus() {
    if (!window.aiConfig) return;
    
    try {
        await window.aiConfig.loadConfig();
        const currentApi = window.aiConfig.getCurrentApi();
        const isConfigured = window.aiConfig.isApiConfigured(currentApi);
        
        if (isConfigured) {
            aiConfigBtn.style.background = '#10b981';
            aiConfigBtn.style.color = 'white';
            aiConfigBtn.title = `当前使用: ${window.aiConfig.getCurrentApiConfig().name}`;
        } else {
            aiConfigBtn.style.background = '';
            aiConfigBtn.style.color = '';
            aiConfigBtn.title = 'AI配置';
        }
    } catch (error) {
        console.error('更新AI配置按钮状态失败:', error);
    }
}

// 检查身份验证状态
async function checkAuthStatus() {
    try {
        const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/auth/status`, {
            method: 'GET',
            credentials: 'include'
        });
        const data = await response.json();
        
        if (!data.authenticated) {
            // 未登录，跳转到登录页面
            window.location.href = '/login.html';
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('检查身份验证状态失败:', error);
        window.location.href = '/login.html';
        return false;
    }
}

// 登出功能
async function logout() {
    try {
        const response = await fetch(`${window.APP_CONFIG.API_BASE_URL}/api/auth/logout`, {
            method: 'POST',
            credentials: 'include'
        });
        
        if (response.ok) {
            window.location.href = '/login.html';
        } else {
            showMessage('登出失败，请重试', 'error');
        }
    } catch (error) {
        console.error('登出失败:', error);
        showMessage('登出失败，请重试', 'error');
    }
}

// 处理封面图片上传
function handleCoverUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        showMessage('请选择图片文件', 'error');
        return;
    }
    
    // 验证文件大小（限制为5MB）
    if (file.size > 5 * 1024 * 1024) {
        showMessage('图片文件大小不能超过5MB', 'error');
        return;
    }
    
    // 读取文件并显示预览
    const reader = new FileReader();
    reader.onload = function(e) {
        showCoverPreview(e.target.result);
    };
    reader.readAsDataURL(file);
}

// 显示封面预览
function showCoverPreview(imageSrc) {
    coverPlaceholder.style.display = 'none';
    coverImage.src = imageSrc;
    coverImage.style.display = 'block';
    coverActions.style.display = 'flex';
}

// 移除封面图片
function removeCoverImage() {
    articleCover.value = '';
    coverImage.src = '';
    coverImage.style.display = 'none';
    coverActions.style.display = 'none';
    coverPlaceholder.style.display = 'block';
}

// 重置封面上传组件
function resetCoverUpload() {
    removeCoverImage();
}

// 页面初始化
document.addEventListener('DOMContentLoaded', async () => {
    // 首先检查身份验证状态
    const isAuthenticated = await checkAuthStatus();
    if (!isAuthenticated) {
        return; // 如果未认证，会自动跳转到登录页面
    }
    
    initAdminPage();
    
    // 绑定登出按钮事件
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // 初始化AI配置状态
    setTimeout(async () => {
        if (window.aiConfig) {
            await updateAiConfigButtonStatus();
        }
    }, 100);
});

// 导出数据供其他脚本使用
window.adminData = {
    articles,
    saveArticles,
    loadArticles
};