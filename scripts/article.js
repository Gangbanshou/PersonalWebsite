// 文章页面JavaScript功能

// 从localStorage加载文章数据
function loadArticlesData() {
    const savedArticles = localStorage.getItem('blog_articles');
    if (savedArticles) {
        return JSON.parse(savedArticles);
    }
    return [];
}

// 将文章数组转换为以ID为键的对象
function convertArticlesToObject(articles) {
    const articleData = {};
    articles.forEach(article => {
        articleData[article.id] = {
            title: article.title,
            category: article.category,
            date: article.date,
            readTime: article.readingTime || '5 分钟',
            tags: article.tags || [],
            cover: article.cover,
            content: article.content
        };
    });
    return articleData;
}

// 获取文章数据
function getArticleData() {
    const articles = loadArticlesData();
    return convertArticlesToObject(articles);
}





// 获取URL参数
function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

// 初始化文章页面
document.addEventListener('DOMContentLoaded', function() {
    const articleId = getUrlParameter('id') || '1';
    loadArticle(articleId);
    setupArticleEventListeners();
    setupScrollEffects();
});

// 加载文章内容
function loadArticle(articleId) {
    const articleData = getArticleData();
    const article = articleData[articleId];
    
    if (!article) {
        document.getElementById('articleContent').innerHTML = '<div class="loading">文章不存在</div>';
        return;
    }
    
    // 更新文章信息
    document.getElementById('articleTitle').textContent = article.title;
    document.getElementById('articleCategory').textContent = article.category;
    document.getElementById('articleCategoryTag').textContent = article.category;
    document.getElementById('articleDate').textContent = article.date;
    document.getElementById('articleReadTime').textContent = article.readTime;
    
    // 处理封面图片
    const coverContainer = document.getElementById('articleCover');
    const coverImage = document.getElementById('articleCoverImage');
    
    if (article.cover) {
        coverImage.src = article.cover;
        coverImage.alt = article.title;
        coverContainer.style.display = 'block';
    } else {
        coverContainer.style.display = 'none';
    }
    
    // 更新页面标题
    document.title = `${article.title} - 钢板兽`;
    
    // 渲染标签
    const tagsContainer = document.getElementById('articleTags');
    tagsContainer.innerHTML = article.tags.map(tag => 
        `<span class="article-tag">${tag}</span>`
    ).join('');
    
    // 渲染文章内容
    const contentContainer = document.getElementById('articleContent');
    
    // 配置 marked
    marked.setOptions({
        highlight: function(code, lang) {
            if (lang && hljs.getLanguage(lang)) {
                return hljs.highlight(code, { language: lang }).value;
            }
            return hljs.highlightAuto(code).value;
        },
        breaks: true,
        gfm: true
    });
    
    // 渲染 Markdown
    contentContainer.innerHTML = marked.parse(article.content);
    
    // 生成目录
    generateTableOfContents();
    
    // 加载相关文章
    loadRelatedArticles(article.category, articleId);
    
    // 设置文章导航
    setupArticleNavigation(articleId);
}

// 生成目录
function generateTableOfContents() {
    const content = document.getElementById('articleContent');
    const headings = content.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const tocContainer = document.getElementById('tableOfContents');
    
    if (headings.length === 0) {
        tocContainer.innerHTML = '<p>暂无目录</p>';
        return;
    }
    
    let tocHTML = '<ul>';
    
    headings.forEach((heading, index) => {
        const id = `heading-${index}`;
        heading.id = id;
        
        const level = heading.tagName.toLowerCase();
        const text = heading.textContent;
        
        tocHTML += `<li><a href="#${id}" class="toc-${level}">${text}</a></li>`;
    });
    
    tocHTML += '</ul>';
    tocContainer.innerHTML = tocHTML;
    
    // 添加目录点击事件
    tocContainer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// 加载相关文章
function loadRelatedArticles(category, currentId) {
    const articleData = getArticleData();
    const relatedContainer = document.getElementById('relatedArticles');
    const relatedArticles = Object.entries(articleData)
        .filter(([id, article]) => id !== currentId && article.category === category)
        .slice(0, 3);
    
    if (relatedArticles.length === 0) {
        relatedContainer.innerHTML = '<p>暂无相关文章</p>';
        return;
    }
    
    relatedContainer.innerHTML = relatedArticles.map(([id, article]) => `
        <a href="article.html?id=${id}" class="related-article">
            <div class="related-title">${article.title}</div>
            <div class="related-meta">${article.date} • ${article.readTime}</div>
        </a>
    `).join('');
}

// 设置文章导航
function setupArticleNavigation(currentId) {
    const articleData = getArticleData();
    const articleIds = Object.keys(articleData).sort((a, b) => {
        const dateA = new Date(articleData[a].date);
        const dateB = new Date(articleData[b].date);
        return dateB - dateA;
    });
    
    const currentIndex = articleIds.indexOf(currentId);
    const prevArticle = document.getElementById('prevArticle');
    const nextArticle = document.getElementById('nextArticle');
    
    // 上一篇文章
    if (currentIndex > 0) {
        const prevId = articleIds[currentIndex - 1];
        const prevData = articleData[prevId];
        prevArticle.href = `article.html?id=${prevId}`;
        prevArticle.querySelector('.nav-title').textContent = prevData.title;
        prevArticle.style.display = 'block';
    } else {
        prevArticle.style.display = 'none';
    }
    
    // 下一篇文章
    if (currentIndex < articleIds.length - 1) {
        const nextId = articleIds[currentIndex + 1];
        const nextData = articleData[nextId];
        nextArticle.href = `article.html?id=${nextId}`;
        nextArticle.querySelector('.nav-title').textContent = nextData.title;
        nextArticle.style.display = 'block';
    } else {
        nextArticle.style.display = 'none';
    }
}

// 设置文章页面事件监听器
function setupArticleEventListeners() {
    // 点赞功能
    const likeBtn = document.getElementById('likeBtn');
    likeBtn.addEventListener('click', function() {
        this.classList.toggle('liked');
        const span = this.querySelector('span');
        span.textContent = this.classList.contains('liked') ? '已点赞' : '点赞';
    });
    
    // 分享功能
    const shareBtn = document.getElementById('shareBtn');
    shareBtn.addEventListener('click', function() {
        if (navigator.share) {
            navigator.share({
                title: document.title,
                url: window.location.href
            });
        } else {
            // 复制链接到剪贴板
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert('链接已复制到剪贴板');
            });
        }
    });
}

// 设置滚动效果
function setupScrollEffects() {
    const backToTopBtn = document.getElementById('backToTop');
    const tocLinks = document.querySelectorAll('.table-of-contents a');
    
    window.addEventListener('scroll', function() {
        // 回到顶部按钮
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
        
        // 目录高亮
        updateTocHighlight();
    });
}

// 更新目录高亮
function updateTocHighlight() {
    const headings = document.querySelectorAll('#articleContent h1, #articleContent h2, #articleContent h3, #articleContent h4, #articleContent h5, #articleContent h6');
    const tocLinks = document.querySelectorAll('.table-of-contents a');
    
    let currentHeading = null;
    
    headings.forEach(heading => {
        const rect = heading.getBoundingClientRect();
        if (rect.top <= 100) {
            currentHeading = heading;
        }
    });
    
    tocLinks.forEach(link => {
        link.classList.remove('active');
        if (currentHeading && link.getAttribute('href') === `#${currentHeading.id}`) {
            link.classList.add('active');
        }
    });
}

// 滚动到顶部
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// 导出函数
window.ArticleApp = {
    loadArticle,
    generateTableOfContents,
    scrollToTop
};