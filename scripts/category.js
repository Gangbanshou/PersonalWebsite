// 分类页面功能

// 从main.js获取文章数据
let articles = [];
let categories = {};
let selectedCategory = null;

// DOM元素变量
let categoryStats, categorySections;

// 初始化页面
function initCategoryPage() {
    // 获取DOM元素
    categoryStats = document.getElementById('categoryStats');
    categorySections = document.getElementById('categorySections');
    // 获取文章数据（从main.js）
    if (window.articlesData) {
        articles = window.articlesData;
    } 
    // else {
    //     // 如果main.js还没加载，使用本地数据
    //     articles = [
    //         {
    //             id: 1,
    //             title: "使用 Supabase 构建现代化 AI 应用",
    //             excerpt: "探索如何利用 Supabase 的强大功能，结合 AI 技术构建下一代应用程序。从数据库设计到实时功能，全面解析现代化开发流程。",
    //             content: "# 使用 Supabase 构建现代化 AI 应用\n\n在当今快速发展的技术环境中，开发者需要能够快速构建和部署现代化应用程序的工具。Supabase 作为一个开源的 Firebase 替代品，为开发者提供了构建现代化 AI 应用所需的所有工具。\n\n## 什么是 Supabase？\n\nSupabase 是一个开源的后端即服务（BaaS）平台，它提供了：\n\n- **PostgreSQL 数据库**：功能强大的关系型数据库\n- **实时订阅**：实时数据同步功能\n- **身份验证**：完整的用户管理系统\n- **即时 API**：自动生成的 RESTful API\n- **边缘函数**：服务器端逻辑处理\n- **存储**：文件上传和管理\n\n## 构建 AI 应用的优势\n\n### 1. 数据管理\n\nSupabase 的 PostgreSQL 数据库支持向量存储，这对于 AI 应用来说至关重要：\n\n```sql\n-- 创建向量表\nCREATE TABLE documents (\n  id SERIAL PRIMARY KEY,\n  content TEXT,\n  embedding VECTOR(1536)\n);\n\n-- 创建向量索引\nCREATE INDEX ON documents USING ivfflat (embedding vector_cosine_ops);\n```\n\n### 2. 实时功能\n\n利用 Supabase 的实时功能，可以构建响应式的 AI 聊天应用：\n\n```javascript\nconst supabase = createClient(url, key);\n\n// 监听新消息\nsupabase\n  .channel('messages')\n  .on('postgres_changes', {\n    event: 'INSERT',\n    schema: 'public',\n    table: 'messages'\n  }, (payload) => {\n    displayMessage(payload.new);\n  })\n  .subscribe();\n```\n\n### 3. 边缘函数集成\n\n使用 Supabase Edge Functions 可以轻松集成 AI 服务：\n\n```typescript\nimport { serve } from 'https://deno.land/std@0.168.0/http/server.ts';\nimport { createClient } from 'https://esm.sh/@supabase/supabase-js@2';\n\nserve(async (req) => {\n  const { message } = await req.json();\n  \n  // 调用 OpenAI API\n  const response = await fetch('https://api.openai.com/v1/chat/completions', {\n    method: 'POST',\n    headers: {\n      'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,\n      'Content-Type': 'application/json',\n    },\n    body: JSON.stringify({\n      model: 'gpt-3.5-turbo',\n      messages: [{ role: 'user', content: message }],\n    }),\n  });\n  \n  const data = await response.json();\n  return new Response(JSON.stringify(data));\n});\n```\n\n## 实际应用案例\n\n### 智能文档问答系统\n\n1. **文档向量化**：将文档内容转换为向量并存储\n2. **语义搜索**：基于用户问题进行向量相似度搜索\n3. **上下文生成**：结合搜索结果生成准确答案\n4. **实时交互**：提供流畅的问答体验\n\n### 个性化推荐引擎\n\n1. **用户行为追踪**：记录用户偏好和行为数据\n2. **特征工程**：提取用户和内容特征\n3. **模型训练**：使用机器学习算法训练推荐模型\n4. **实时推荐**：基于实时数据提供个性化推荐\n\n## 最佳实践\n\n### 1. 数据库设计\n\n- 合理设计表结构，考虑 AI 应用的特殊需求\n- 使用适当的索引优化查询性能\n- 实施行级安全策略保护数据\n\n### 2. 性能优化\n\n- 使用连接池管理数据库连接\n- 实施缓存策略减少 API 调用\n- 优化向量搜索查询\n\n### 3. 安全考虑\n\n- 实施适当的身份验证和授权\n- 保护 API 密钥和敏感信息\n- 使用 HTTPS 加密数据传输\n\n## 总结\n\nSupabase 为构建现代化 AI 应用提供了完整的解决方案。通过其强大的数据库功能、实时特性和边缘函数，开发者可以快速构建和部署高质量的 AI 应用程序。\n\n无论是构建聊天机器人、推荐系统还是智能分析工具，Supabase 都能提供所需的基础设施和工具，让开发者专注于核心业务逻辑和用户体验的优化。",
    //             category: "AI",
    //             tags: ["Supabase", "AI", "数据库", "实时应用"],
    //             date: "2025-01-15",
    //             readingTime: "8 分钟"
    //         },
    //         {
    //             id: 2,
    //             title: "《长安的荔枝》读后感：历史与人性的交织",
    //             excerpt: "马伯庸笔下的唐代长安，不仅仅是一个历史背景，更是人性复杂面的展现舞台。通过一颗荔枝的传奇旅程，我们看到了权力、欲望与人情的纠葛。",
    //             content: "# 《长安的荔枝》读后感：历史与人性的交织\n\n马伯庸的《长安的荔枝》是一部让人印象深刻的历史小说。作者以独特的视角，通过一个看似简单的故事——为杨贵妃运送荔枝，展现了唐代社会的复杂面貌和人性的多重层次。\n\n## 历史的细节与想象\n\n### 真实的历史背景\n\n小说以唐玄宗时期为背景，那个盛唐的黄金时代。作者在历史真实性和文学创作之间找到了完美的平衡点。书中对于唐代的政治制度、社会结构、商业贸易等方面的描述都有着扎实的史学基础。\n\n特别是对于荔枝运输这一历史事件的重新演绎，马伯庸没有简单地重复"一骑红尘妃子笑，无人知是荔枝来"的浪漫想象，而是深入探讨了这背后的政治考量、技术难题和人力成本。\n\n### 想象力的发挥\n\n在史实的基础上，作者发挥了丰富的想象力。主人公李善德这个小人物的设定，让整个故事有了更多的可能性。通过他的视角，我们看到了一个更加立体、更加真实的唐代社会。\n\n## 人物塑造的深度\n\n### 李善德：小人物的大智慧\n\n李善德这个角色的塑造是小说的一大亮点。他不是传统意义上的英雄，而是一个普通的官员，面对看似不可能完成的任务时，展现出的是普通人的智慧和坚韧。\n\n他的成长轨迹很有代表性：\n- **初期的迷茫**：面对任务时的无所适从\n- **逐渐的适应**：在困难中寻找解决方案\n- **最终的成熟**：理解了权力游戏的规则\n\n### 配角的丰满\n\n小说中的配角也都有着鲜明的个性：\n- **元载**：权谋家的典型代表\n- **杨贵妃**：不仅仅是美人，更是政治棋局中的关键人物\n- **各路商人**：展现了唐代商业的繁荣\n\n## 主题的多重解读\n\n### 权力与个人\n\n小说的核心主题之一是权力对个人命运的影响。李善德的荔枝之旅，表面上是完成皇帝的心愿，实际上是在权力游戏中求生存。\n\n这让我想到现代社会中，我们每个人都可能面临类似的处境：\n- 如何在体制中保持自我？\n- 如何在压力下做出正确的选择？\n- 如何平衡个人利益与集体利益？\n\n### 历史的偶然与必然\n\n马伯庸通过这个故事探讨了历史发展的偶然性和必然性。一颗荔枝的成功运输，可能改变一个人的命运，甚至影响历史的走向。\n\n但同时，这种偶然性背后又有着深刻的必然性：\n- 盛唐的国力为这种奢侈提供了可能\n- 政治需要为这种行为提供了动机\n- 技术发展为实现提供了条件\n\n## 现代意义的思考\n\n### 对当下的启示\n\n虽然是历史小说，但《长安的荔枝》对当下仍有重要启示：\n\n1. **创新思维的重要性**：李善德解决运输难题的过程，展现了创新思维的价值\n2. **团队协作的力量**：成功不是一个人的功劳，而是团队努力的结果\n3. **适应变化的能力**：在复杂环境中，适应能力比固守成规更重要\n\n### 对历史的反思\n\n小说也引发了我们对历史的反思：\n- 我们如何理解历史人物的选择？\n- 如何评价历史事件的意义？\n- 如何从历史中汲取智慧？\n\n## 文学技巧的运用\n\n### 叙事结构\n\n马伯庸采用了多线并进的叙事结构，既有主线的荔枝运输，也有支线的人物关系。这种结构让故事更加丰富，也更加引人入胜。\n\n### 语言风格\n\n作者的语言既有古典的韵味，又有现代的幽默。这种风格让历史小说读起来不会枯燥，反而充满了趣味性。\n\n## 总结\n\n《长安的荔枝》是一部成功的历史小说，它不仅仅是对历史的重现，更是对人性的探索。通过一个看似简单的故事，作者展现了历史的复杂性和人性的多面性。\n\n这本书让我重新思考了历史与现实的关系，也让我对那个遥远的盛唐时代有了更深的理解。正如书中所说，历史不仅仅是帝王将相的传奇，更是无数普通人的选择和努力。\n\n在这个快节奏的时代，我们或许都需要像李善德一样，在复杂的环境中保持初心，在困难面前展现智慧，在变化中寻找机遇。这或许就是这本书给我们最大的启示。",
    //             category: "生活感悟",
    //             tags: ["读书笔记", "历史小说", "马伯庸", "人性思考"],
    //             date: "2025-01-10",
    //             readingTime: "6 分钟"
    //         }
    //     ];
    // }
    
    // 处理分类数据
    processCategories();
    
    // 渲染页面
    renderCategoryStats();
    renderCategorySections();
    
    // 绑定事件
    bindEvents();
}

// 处理分类数据
function processCategories() {
    categories = {};
    
    articles.forEach(article => {
        if (!categories[article.category]) {
            categories[article.category] = {
                name: article.category,
                articles: [],
                count: 0,
                icon: getCategoryIcon(article.category)
            };
        }
        categories[article.category].articles.push(article);
        categories[article.category].count++;
    });
}

// 获取分类图标
function getCategoryIcon(category) {
    const icons = {
        'AI': '🤖',
        '编程语言': '💻',
        '生活感悟': '📝',
        '技术分享': '⚡',
        '随笔': '✍️',
        '读书笔记': '📚'
    };
    return icons[category] || '📄';
}

// 渲染分类统计
function renderCategoryStats() {
    const statsHtml = Object.values(categories).map(category => `
        <div class="stat-card" data-category="${category.name}">
            <div class="stat-icon">${category.icon}</div>
            <div class="stat-title">${category.name}</div>
            <div class="stat-count">${category.count}</div>
            <div class="stat-description">${category.count} 篇文章</div>
        </div>
    `).join('');
    
    categoryStats.innerHTML = statsHtml;
}

// 渲染分类文章列表
function renderCategorySections() {
    const sectionsHtml = Object.values(categories).map(category => `
        <div class="category-section" id="${category.name}">
            <div class="category-header">
                <div class="category-icon">${category.icon}</div>
                <div class="category-info">
                    <h2>${category.name}</h2>
                    <div class="category-count">${category.count} 篇文章</div>
                </div>
            </div>
            <div class="articles-grid">
                ${category.articles.map(article => `
                    <div class="article-card" data-id="${article.id}">
                        <div class="article-image">${category.icon}</div>
                        <div class="article-content">
                            <div class="article-meta">
                                <div class="article-date">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                        <line x1="16" y1="2" x2="16" y2="6"></line>
                                        <line x1="8" y1="2" x2="8" y2="6"></line>
                                        <line x1="3" y1="10" x2="21" y2="10"></line>
                                    </svg>
                                    ${formatDate(article.date)}
                                </div>
                                <div class="article-reading-time">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <polyline points="12,6 12,12 16,14"></polyline>
                                    </svg>
                                    ${article.readingTime}
                                </div>
                            </div>
                            <h3 class="article-title">${article.title}</h3>
                            <p class="article-excerpt">${article.excerpt}</p>
                            <div class="article-tags">
                                ${article.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
    
    categorySections.innerHTML = sectionsHtml;
}

// 绑定事件
function bindEvents() {
    // 分类统计卡片点击
    categoryStats.addEventListener('click', (e) => {
        const statCard = e.target.closest('.stat-card');
        if (statCard) {
            const category = statCard.dataset.category;
            
            // 更新选中状态
            document.querySelectorAll('.stat-card').forEach(card => {
                card.classList.remove('active');
            });
            statCard.classList.add('active');
            
            // 滚动到对应分类
            const categorySection = document.getElementById(category);
            if (categorySection) {
                categorySection.scrollIntoView({ behavior: 'smooth' });
            }
            
            selectedCategory = category;
        }
    });
    
    // 文章卡片点击
    categorySections.addEventListener('click', (e) => {
        const articleCard = e.target.closest('.article-card');
        if (articleCard) {
            const articleId = articleCard.dataset.id;
            window.location.href = `article.html?id=${articleId}`;
        }
    });
    
    // 标签点击
    categorySections.addEventListener('click', (e) => {
        if (e.target.classList.contains('tag')) {
            e.stopPropagation();
            const tag = e.target.textContent;
            // 可以实现标签筛选功能
            console.log('点击标签:', tag);
        }
    });
}

// 格式化日期
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
        return '昨天';
    } else if (diffDays < 7) {
        return `${diffDays} 天前`;
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return `${weeks} 周前`;
    } else {
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initCategoryPage);

// 导出数据供其他页面使用
window.categoryData = {
    articles,
    categories,
    processCategories,
    getCategoryIcon
};