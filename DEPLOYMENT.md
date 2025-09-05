# 部署指南 - Vercel + Railway

本指南将帮助您使用 Vercel（前端）+ Railway（后端）免费部署您的个人博客网站。

## 部署架构

- **前端**: Vercel（静态文件托管）
- **后端**: Railway（Node.js API服务）
- **数据存储**: 浏览器 localStorage（可升级为数据库）

## 第一步：准备代码

### 1. 推送代码到 GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

## 第二步：部署后端到 Railway

### 1. 访问 Railway
- 前往 [railway.app](https://railway.app)
- 使用 GitHub 账户登录

### 2. 创建新项目
- 点击 "New Project"
- 选择 "Deploy from GitHub repo"
- 选择您的仓库

### 3. 配置环境变量
在 Railway 项目设置中添加以下环境变量：

```
NODE_ENV=production
PORT=3000
ADMIN_USERNAME=gangbanshou
ADMIN_PASSWORD=wyd20010523.
SESSION_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
JWT_SECRET=jwt_secret_key_2025_random_string_xyz
FRONTEND_URL=https://your-vercel-app.vercel.app

# AI API 密钥（根据需要添加）
GEMINI_API_KEY=your_gemini_api_key
GLM_API_KEY=your_glm_api_key
ERNIE_API_KEY=bce-v3/ALTAK-qRMsBECBTXN2tXnanJQbb/0caf89ddf07482c0f1ac760930e707e2d0af7fc3
ERNIE_SECRET_KEY=your_ernie_secret_key
# ... 其他 AI API 密钥
```

### 4. 获取后端 URL
部署完成后，Railway 会提供一个 URL，格式类似：
`https://your-app-name.up.railway.app`

## 第三步：部署前端到 Vercel

### 1. 访问 Vercel
- 前往 [vercel.com](https://vercel.com)
- 使用 GitHub 账户登录

### 2. 导入项目
- 点击 "New Project"
- 选择您的 GitHub 仓库
- Vercel 会自动检测到这是一个静态网站项目

### 3. 配置构建设置
- **Framework Preset**: Other
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 4. 部署
点击 "Deploy" 开始部署

## 第四步：更新 API 地址

部署完成后，您需要更新前端代码中的 API 地址：

### 1. 更新 API 配置文件

在以下文件中，将 `http://localhost:3000` 替换为您的 Railway 后端 URL：

- `ai-api.js`
- `ai-chat.js`
- `ai-config.js`
- `admin.js`
- `login.html`

### 2. 创建环境配置

您可以创建一个配置文件来管理不同环境的 API 地址：

```javascript
// config.js
const config = {
  development: {
    apiUrl: 'http://localhost:3000'
  },
  production: {
    apiUrl: 'https://your-app-name.up.railway.app'
  }
};

const currentConfig = config[process.env.NODE_ENV] || config.production;
export default currentConfig;
```

### 3. 重新部署

更新代码后，推送到 GitHub：

```bash
git add .
git commit -m "Update API URLs for production"
git push
```

Vercel 会自动重新部署。

## 第五步：配置自定义域名（可选）

### Vercel 域名配置
1. 在 Vercel 项目设置中点击 "Domains"
2. 添加您的自定义域名
3. 按照指示配置 DNS 记录

### Railway 域名配置
1. 在 Railway 项目设置中点击 "Domains"
2. 添加自定义域名（如 api.yourdomain.com）
3. 更新前端配置中的 API 地址

## 注意事项

### 1. 数据持久化
当前使用 localStorage 存储数据，这意味着：
- 数据只存储在用户浏览器中
- 清除浏览器数据会丢失文章
- 不同设备间数据不同步

建议升级为数据库存储（如 Railway 提供的 PostgreSQL）。

### 2. 安全性
- 确保使用强密码
- 定期更新 API 密钥
- 在生产环境中启用 HTTPS

### 3. 成本
- Vercel: 免费套餐提供 100GB 带宽/月
- Railway: 免费套餐提供 $5 信用额度/月
- 超出限制后需要付费

### 4. 监控
- 在 Railway 和 Vercel 控制台监控使用情况
- 设置使用量警报

## 故障排除

### 常见问题

1. **CORS 错误**
   - 确保在 Railway 中设置了正确的 `FRONTEND_URL`
   - 检查前端是否使用了正确的后端 URL

2. **API 调用失败**
   - 检查 Railway 服务是否正常运行
   - 验证环境变量是否正确设置

3. **构建失败**
   - 检查 `package.json` 中的依赖
   - 查看 Vercel 构建日志

4. **AI 功能不工作**
   - 确保在 Railway 中设置了正确的 AI API 密钥
   - 检查 API 密钥是否有效且有足够额度

## 升级建议

1. **数据库集成**
   - 使用 Railway PostgreSQL 替代 localStorage
   - 实现用户注册和多用户支持

2. **CDN 优化**
   - 使用 Vercel 的 Edge Functions
   - 优化图片和静态资源

3. **监控和分析**
   - 集成 Google Analytics
   - 添加错误监控（如 Sentry）

---

部署完成后，您的网站将可以通过 Vercel 提供的 URL 访问，后端 API 将在 Railway 上运行。