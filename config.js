// 环境配置文件
const config = {
  development: {
    apiUrl: 'http://localhost:3000'
  },
  production: {
    // 部署后需要替换为实际的Railway URL
    apiUrl: 'https://your-app-name.up.railway.app'
  }
};

// 检测当前环境
const isProduction = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
const currentEnv = isProduction ? 'production' : 'development';

// 导出当前环境配置
const currentConfig = config[currentEnv];

// 全局配置对象
window.APP_CONFIG = {
  API_BASE_URL: currentConfig.apiUrl,
  ENVIRONMENT: currentEnv
};

console.log('当前环境:', currentEnv);
console.log('API地址:', currentConfig.apiUrl);