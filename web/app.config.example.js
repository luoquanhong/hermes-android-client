// ===================================================================
// 应用配置模板（占位符，复制为 app.config.js 后填入真实值）
// 复制命令：cp app.config.example.js app.config.js
// ===================================================================
window.APP_CONFIG = {
  // 默认 API 服务器地址（你的服务器公网IP:端口）
  default_server: 'http://YOUR_SERVER_IP:1933',
  // 受信任的同源地址列表
  server_origins: [
    'http://localhost:1933',
    'http://127.0.0.1:1933',
    'http://YOUR_SERVER_IP:1933'
  ]
};
