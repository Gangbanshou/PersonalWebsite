// 文章页面JavaScript功能

// 模拟文章内容数据
const articleData = {
    1: {
        title: "基于 Supabase 的 AI 应用开发探索",
        category: "编程语言",
        date: "2025-08-24",
        readTime: "15 分钟",
        tags: ["Supabase", "AI", "Agent", "Serverless", "RAG"],
        cover: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
        content: `
# 基于 Supabase 的 AI 应用开发探索

## 引言

在当今快速发展的 AI 时代，开发者面临着如何快速构建和部署 AI 应用的挑战。Supabase 作为一个现代化的后端即服务（BaaS）平台，为 AI 应用开发提供了理想的基础设施。

## Supabase 的核心优势

### 1. 开箱即用的 BaaS 特性

Supabase 提供了完整的后端服务栈：

- **PostgreSQL 数据库**：强大的关系型数据库
- **实时订阅**：WebSocket 支持
- **身份验证**：多种认证方式
- **存储服务**：文件上传和管理
- **Edge Functions**：无服务器函数

### 2. 向量数据库支持

通过 pgvector 扩展，Supabase 原生支持向量存储和相似度搜索：

\`\`\`sql
-- 创建向量表
CREATE TABLE documents (
  id SERIAL PRIMARY KEY,
  content TEXT,
  embedding VECTOR(1536)
);

-- 创建向量索引
CREATE INDEX ON documents USING ivfflat (embedding vector_cosine_ops);
\`\`\`

### 3. RAG 应用实现

检索增强生成（RAG）是当前 AI 应用的重要模式：

\`\`\`javascript
// 向量相似度搜索
const { data, error } = await supabase
  .rpc('match_documents', {
    query_embedding: queryVector,
    match_threshold: 0.8,
    match_count: 5
  });
\`\`\`

## Edge Functions 与 AI 智能体

Supabase Edge Functions 为构建 AI 智能体提供了理想的运行环境：

\`\`\`typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { message } = await req.json()
  
  // AI 处理逻辑
  const response = await processWithAI(message)
  
  return new Response(
    JSON.stringify({ response }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
\`\`\`

## 最佳实践

### 1. 数据表设计

合理的数据表结构是 AI 应用的基础：

- **用户表**：存储用户信息和偏好
- **对话表**：记录 AI 对话历史
- **知识库表**：存储向量化的知识内容
- **模型配置表**：管理 AI 模型参数

### 2. 向量索引优化

选择合适的向量索引类型和参数：

\`\`\`sql
-- IVFFlat 索引（适合大多数场景）
CREATE INDEX ON embeddings USING ivfflat (vector vector_cosine_ops) WITH (lists = 100);

-- HNSW 索引（更高精度）
CREATE INDEX ON embeddings USING hnsw (vector vector_cosine_ops);
\`\`\`

### 3. 安全性考虑

- 使用 Row Level Security (RLS)
- API 密钥管理
- 数据加密和隐私保护

## 总结

Supabase 为 AI 应用开发提供了强大而灵活的基础设施。通过其向量数据库支持、Edge Functions 和完整的 BaaS 服务，开发者可以快速构建功能丰富的 AI 应用。

在未来的 AI 发展中，像 Supabase 这样的平台将继续发挥重要作用，降低 AI 应用的开发门槛，让更多开发者能够参与到 AI 创新中来。
        `
    },
    2: {
        title: "盛世幻象：从荔枝看盛唐的兴衰",
        category: "生活感悟",
        date: "2025-07-22",
        readTime: "12 分钟",
        tags: ["长安", "随笔", "影评", "长安的荔枝"],
        content: `
# 盛世幻象：从荔枝看盛唐的兴衰

> "一骑红尘妃子笑，无人知是荔枝来。" —— 杜牧

## 荔枝的隐喻

当我们谈论盛唐时，总是会想到那个金碧辉煌的长安城，想到李白的诗酒人生，想到杨贵妃的倾国倾城。但在这些光鲜亮丽的表象背后，隐藏着怎样的真相？

荔枝，这个看似普通的水果，在唐代却成为了权力、奢华和民生的象征。为了满足杨贵妃的口腹之欲，唐玄宗不惜动用国家机器，建立起一条从岭南到长安的荔枝专线。

## 《长安的荔枝》中的现实主义

马伯庸的《长安的荔枝》以小见大，通过一个小官员李善德的视角，展现了盛唐表面繁华下的种种问题：

- **官僚体系的腐败**
- **民生的艰难**
- **资源的浪费**
- **权力的任性**

### 权力的游戏

在这个故事中，荔枝不仅仅是水果，更是权力意志的体现。皇帝的一句话，就能调动整个帝国的资源，而底层百姓的生死，却无人关心。

\`\`\`
权力如荔枝，外表鲜美，内核却可能有毒。
\`\`\`

## 历史的镜鉴

### 盛世的代价

盛唐的繁华建立在什么基础之上？

1. **农民的血汗**：赋税沉重，民不聊生
2. **边疆的战争**：开疆拓土的背后是无数生命的代价
3. **环境的破坏**：过度开发导致生态失衡
4. **社会的分化**：贫富差距日益扩大

### 安史之乱的必然性

当我们回顾历史，会发现安史之乱并非偶然：

- 中央集权的弊端
- 军阀势力的崛起
- 民族矛盾的激化
- 经济结构的失衡

## 现代启示

### 发展的可持续性

盛唐的兴衰给我们什么启示？

- **发展不能以牺牲民生为代价**
- **权力需要制约和监督**
- **资源配置要合理公平**
- **文化繁荣要有坚实的基础**

### 理性看待"盛世"

我们应该如何理性看待历史上的"盛世"？

1. **多角度审视**：不仅看到光鲜的一面
2. **关注底层**：听到普通人的声音
3. **分析结构**：理解制度的优劣
4. **汲取教训**：为现在和未来提供借鉴

## 结语

荔枝的故事告诉我们，真正的盛世不应该建立在少数人的奢华和多数人的痛苦之上。历史的车轮滚滚向前，但人性的光辉和阴暗却始终如一。

我们纪念盛唐，不是为了怀念那个时代的奢华，而是要从中汲取智慧，建设一个更加公正、可持续的社会。

正如杜牧所言，"一骑红尘妃子笑"，但我们更应该问：这笑容的背后，有多少人在哭泣？
        `
    }
};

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