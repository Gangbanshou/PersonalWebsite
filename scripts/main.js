// 文章数据 - 从localStorage加载或使用空数组
let articlesData = [];

// 加载文章数据
function loadArticlesData() {
    const savedArticles = localStorage.getItem('blog_articles');
    if (savedArticles) {
        articlesData = JSON.parse(savedArticles);
    } else {
        // 如果没有保存的文章，显示欢迎信息
        articlesData = [];
    }
}

// DOM 元素变量
let articlesGrid, filterTabs, searchBtn, searchOverlay, searchInput, searchResults, loadMoreBtn, mobileMenuBtn;

// 状态管理
let currentFilter = 'all';
let displayedArticles = 6;
let searchIndex;

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    articlesGrid = document.getElementById('articlesGrid');
    filterTabs = document.querySelectorAll('.filter-tab');
    searchBtn = document.getElementById('searchBtn');
    searchOverlay = document.getElementById('searchOverlay');
    searchInput = document.getElementById('searchInput');
    searchResults = document.getElementById('searchResults');
    loadMoreBtn = document.getElementById('loadMoreBtn');
    mobileMenuBtn = document.getElementById('mobileMenuBtn');
    
    loadArticlesData();
    initializeSearch();
    renderArticles();
    setupEventListeners();
    setupScrollEffects();
});

// 初始化搜索
function initializeSearch() {
    // 使用 Fuse.js 进行模糊搜索
    const options = {
        keys: ['title', 'excerpt', 'tags'],
        threshold: 0.3,
        includeScore: true
    };
    searchIndex = new Fuse(articlesData, options);
}

// 渲染文章
function renderArticles(articlesToRender = null) {
    const articlesData = articlesToRender || getFilteredArticles();
    const articlesToShow = articlesData.slice(0, displayedArticles);
    
    if (articlesToShow.length === 0) {
        articlesGrid.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">✍️</div>
                <h2>欢迎来到您的个人博客！</h2>
                <p>您还没有发布任何文章。点击下方按钮开始创作您的第一篇文章吧！</p>
                <a href="admin.html" class="cta-button">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 5v14M5 12h14"></path>
                    </svg>
                    创建第一篇文章
                </a>
            </div>
        `;
        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        return;
    }
    
    articlesGrid.innerHTML = articlesToShow.map(article => `
        <article class="article-card" onclick="openArticle(${article.id}, event)">
            ${article.cover ? `<div class="article-image">
                <img src="${article.cover}" alt="${article.title}" loading="lazy">
            </div>` : ''}
            <div class="article-content">
                <div class="article-meta">
                    <span class="article-category">${article.category || '未分类'}</span>
                    <span>${article.date || '未知日期'}</span>
                </div>
                <h3 class="article-title">${article.title || '无标题'}</h3>
                <p class="article-excerpt">${article.excerpt || '暂无摘要'}</p>
                <div class="article-tags">
                    ${(article.tags || []).map(tag => `<span class="article-tag">${tag}</span>`).join('')}
                </div>
            </div>
        </article>
    `).join('');
    
    // 更新加载更多按钮状态
    if (loadMoreBtn) {
        if (articlesToShow.length >= articlesData.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
        }
    }
}

// 获取筛选后的文章
function getFilteredArticles() {
    if (currentFilter === 'all') {
        return articlesData;
    }
    return articlesData.filter(article => article.category === currentFilter);
}

// 设置事件监听器
function setupEventListeners() {
    // 分类筛选
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.category;
            displayedArticles = 6;
            renderArticles();
        });
    });
    
    // 搜索功能
    searchBtn.addEventListener('click', function() {
        searchOverlay.classList.add('active');
        searchInput.focus();
    });
    
    searchOverlay.addEventListener('click', function(e) {
        if (e.target === searchOverlay) {
            searchOverlay.classList.remove('active');
            searchInput.value = '';
            searchResults.innerHTML = '';
        }
    });
    
    searchInput.addEventListener('input', function() {
        const query = this.value.trim();
        if (query.length > 0) {
            performSearch(query);
        } else {
            searchResults.innerHTML = '';
        }
    });
    
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            searchOverlay.classList.remove('active');
            this.value = '';
            searchResults.innerHTML = '';
        }
    });
    
    // 加载更多
    loadMoreBtn.addEventListener('click', function() {
        displayedArticles += 6;
        renderArticles();
    });
    
    // 移动端菜单
    mobileMenuBtn.addEventListener('click', function() {
        // 这里可以添加移动端菜单切换逻辑
        console.log('Mobile menu clicked');
    });
    
    // 导航链接点击事件
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href !== '#' && !href.startsWith('http')) {
                // 内部页面跳转
                window.location.href = href;
            }
            // 外部链接保持默认行为
        });
    });
}

// 执行搜索
function performSearch(query) {
    const results = searchIndex.search(query);
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-result-item">没有找到相关文章</div>';
        return;
    }
    
    searchResults.innerHTML = results.slice(0, 5).map(result => {
        const article = result.item;
        return `
            <div class="search-result-item" onclick="openArticle(${article.id}); closeSearch();">
                <h4>${highlightText(article.title, query)}</h4>
                <p>${highlightText(article.excerpt.substring(0, 100) + '...', query)}</p>
                <small>${article.category} • ${article.date}</small>
            </div>
        `;
    }).join('');
}

// 高亮搜索文本
function highlightText(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

// 关闭搜索
function closeSearch() {
    searchOverlay.classList.remove('active');
    searchInput.value = '';
    searchResults.innerHTML = '';
}

// 打开文章
function openArticle(articleId, event) {
    // 防止标签点击时触发卡片点击
    if (event && event.target.classList.contains('article-tag')) {
        return;
    }
    // 跳转到文章详情页
    window.location.href = `article.html?id=${articleId}`;
}

// 滚动效果
function setupScrollEffects() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
    
    // 平滑滚动到顶部
    window.scrollToTop = function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };
}

// 工具函数：格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// 工具函数：截取文本
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// 导出函数供其他脚本使用
window.BlogApp = {
    articlesData,
    openArticle,
    performSearch,
    renderArticles
};