# 秒杀系统前端 (Seckill Vue)

一个基于 Vue 3 + Vite 构建的现代化秒杀系统前端应用，提供用户注册登录、商品展示、秒杀抢购等核心功能。

## 🚀 项目特性

- **现代化技术栈**: Vue 3 + Vite + Vue Router 4
- **响应式设计**: 支持移动端和桌面端适配
- **用户认证**: 完整的登录注册功能
- **实时倒计时**: 秒杀活动倒计时显示
- **商品管理**: 商品列表展示和库存状态
- **秒杀功能**: 一键秒杀抢购
- **状态管理**: 完善的加载、错误、成功状态处理
- **API代理**: 开发环境API代理配置

## 📋 功能模块

### 1. 用户认证模块
- 用户注册（用户名、手机号、密码）
- 用户登录（手机号、密码）
- 表单验证和错误提示
- 记住我功能
- 登录状态管理

### 2. 商品展示模块
- 商品列表展示
- 商品价格和库存信息
- 库存状态提示（充足/紧张/售罄）
- 加载状态和错误处理

### 3. 秒杀功能模块
- 实时倒计时显示
- 一键秒杀抢购
- 秒杀状态管理
- 成功提示弹窗

## 🛠️ 技术栈

- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite 7.0.6
- **路由管理**: Vue Router 4.5.1
- **HTTP客户端**: Axios 1.11.0
- **开发工具**: Vue DevTools
- **样式**: 原生CSS (响应式设计)

## 📦 项目结构

```
seckill-vue-master/
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Login.vue          # 登录注册组件
│   │   └── Main.vue           # 主页面组件
│   ├── App.vue                # 根组件
│   ├── main.js                # 应用入口
│   └── router.js              # 路由配置
├── index.html                 # HTML模板
├── package.json               # 项目配置
├── vite.config.js             # Vite配置
└── README.md                  # 项目说明
```

## 🚀 快速开始

### 环境要求

- Node.js >= 20.19.0 或 >= 22.12.0
- npm 或 yarn

### 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd seckill-vue-master

# 安装依赖
npm install
# 或
yarn install
```

### 开发环境

```bash
# 启动开发服务器
npm run dev
# 或
yarn dev
```

访问 http://localhost:5175 查看应用

### 生产构建

```bash
# 构建生产版本
npm run build
# 或
yarn build

# 预览生产构建
npm run preview
# 或
yarn preview
```

## ⚙️ 配置说明

### API代理配置

项目配置了开发环境API代理，将 `/api` 请求代理到后端服务器：

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',  // 后端服务器地址
      changeOrigin: true,
      rewrite: (path) => path
    }
  }
}
```

### 路由配置

- `/` - 重定向到登录页
- `/login` - 登录注册页面
- `/main` - 主页面（需要登录）

## 🔧 开发指南

### 组件说明

#### Login.vue
- 用户登录和注册功能
- 表单验证和错误处理
- 响应式设计
- 提示弹窗组件

#### Main.vue
- 商品列表展示
- 秒杀功能实现
- 倒计时组件
- 状态管理

### API接口

项目需要以下后端API接口：

#### 用户相关
- `POST /api/user/register` - 用户注册
- `POST /api/user/login` - 用户登录

#### 商品相关
- `GET /api/product/list` - 获取商品列表
- `POST /api/product/seckill` - 执行秒杀

### 样式规范

- 使用原生CSS，支持响应式设计
- 采用现代UI设计风格
- 统一的颜色主题和交互效果
- 移动端优先的响应式布局

## 📱 浏览器支持

- Chrome >= 87
- Firefox >= 78
- Safari >= 14
- Edge >= 88

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件
- 项目讨论区

---

**注意**: 这是一个前端项目，需要配合相应的后端API才能完整运行。请确保后端服务正常运行并正确配置API接口。