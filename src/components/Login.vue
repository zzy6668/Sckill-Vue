<template>
  <div class="auth-container">
    <!-- 背景装饰元素 -->
    <div class="background-decoration"></div>

    <!-- 主卡片容器 -->
    <div class="auth-card">
      <!-- 标题和切换按钮 -->
      <div class="auth-header">
        <h1 class="auth-title">
          {{ isLoginMode ? '欢迎回来' : '创建账号' }}
        </h1>
        <p class="auth-subtitle">
          {{ isLoginMode ? '请登录您的账号' : '开始您的新旅程' }}
        </p>
        <button
            @click="toggleMode"
            class="mode-toggle"
        >
          {{ isLoginMode ? '没有账号？注册' : '已有账号？登录' }}
        </button>
      </div>

      <!-- 表单 -->
      <form @submit.prevent="handleSubmit" class="auth-form">
        <!-- 注册模式特有字段 - 用户名 -->
        <div v-if="!isLoginMode" class="form-group">
          <label for="username" class="form-label">用户名</label>
          <input
              type="text"
              id="username"
              v-model="formData.username"
              class="form-input"
              placeholder="请输入用户名"
              required
          >
          <p v-if="errors.username" class="error-message">{{ errors.username }}</p>
        </div>

        <!-- 通用字段 - 手机号 -->
        <div class="form-group">
          <label for="phone" class="form-label">手机号</label>
          <input
              type="tel"
              id="phone"
              v-model="formData.phone"
              class="form-input"
              placeholder="请输入手机号"
              required
          >
          <p v-if="errors.phone" class="error-message">{{ errors.phone }}</p>
        </div>

        <!-- 通用字段 - 密码 -->
        <div class="form-group">
          <label for="password" class="form-label">密码</label>
          <input
              type="password"
              id="password"
              v-model="formData.password"
              class="form-input"
              placeholder="请输入密码"
              required
          >
          <p v-if="errors.password" class="error-message">{{ errors.password }}</p>
        </div>

        <!-- 注册模式特有字段 - 确认密码 -->
        <div v-if="!isLoginMode" class="form-group">
          <label for="confirmPassword" class="form-label">确认密码</label>
          <input
              type="password"
              id="confirmPassword"
              v-model="formData.confirmPassword"
              class="form-input"
              placeholder="请再次输入密码"
              required
          >
          <p v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</p>
        </div>

        <!-- 记住我选项（仅登录模式） -->
        <div v-if="isLoginMode" class="remember-me">
          <input type="checkbox" id="remember" v-model="formData.remember">
          <label for="remember">记住我</label>
        </div>

        <!-- 提交按钮 -->
        <button type="submit" class="submit-btn">
          {{ isLoginMode ? '登录' : '注册' }}
        </button>
      </form>
    </div>

    <!-- 新增：提示弹窗组件 -->
    <div
        v-if="toast.show"
        class="toast-container"
        :class="{'toast-error': toast.type === 'error', 'toast-success': toast.type === 'success'}"
    >
      <!-- 图标区分类型 -->
      <div class="toast-icon">
        <span v-if="toast.type === 'success'">✓</span>
        <span v-else-if="toast.type === 'error'">!</span>
      </div>
      <div class="toast-content">{{ toast.message }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import axios from "axios";
import { useRouter } from 'vue-router'
const router = useRouter()

// 状态管理
const isLoginMode = ref(true);
const formData = reactive({
  username: '',    // 用户名（仅注册）
  phone: '',       // 手机号（登录和注册都使用）
  password: '',
  confirmPassword: '',
  remember: false
});
const errors = reactive({});

// 新增：弹窗状态管理
const toast = reactive({
  show: false,        // 是否显示弹窗
  message: '',        // 弹窗内容
  type: 'success',    // 弹窗类型：success/error
  duration: 3000      // 自动关闭时间（毫秒）
});

// 新增：显示提示弹窗方法
const showToast = (message, type = 'success', duration = 3000) => {
  // 更新弹窗状态
  toast.message = message;
  toast.type = type;
  toast.show = true;
  toast.duration = duration;

  // 自动关闭弹窗
  clearTimeout(window.toastTimer); // 清除之前的定时器，避免多个弹窗叠加
  window.toastTimer = setTimeout(() => {
    toast.show = false;
  }, duration);
};

// 切换登录/注册模式
const toggleMode = () => {
  isLoginMode.value = !isLoginMode.value;
  // 重置表单和错误信息
  Object.keys(formData).forEach(key => {
    formData[key] = key === 'remember' ? false : '';
  });
  Object.keys(errors).forEach(key => {
    errors[key] = '';
  });
};

// 表单验证
const validateForm = () => {
  let isValid = true;
  const newErrors = {};

  // 注册模式特有验证 - 用户名
  if (!isLoginMode.value) {
    if (!formData.username) {
      newErrors.username = '请输入用户名';
      isValid = false;
    } else if (formData.username.length < 2 || formData.username.length > 20) {
      newErrors.username = '用户名长度必须在2-20个字符之间';
      isValid = false;
    }
  }

  // 手机号验证（登录和注册都需要）
  if (!formData.phone) {
    newErrors.phone = '请输入手机号';
    isValid = false;
  } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
    newErrors.phone = '请输入有效的手机号';
    isValid = false;
  }

  // 密码验证
  if (!formData.password) {
    newErrors.password = '请输入密码';
    isValid = false;
  } else if (formData.password.length < 6) {
    newErrors.password = '密码长度至少为6位';
    isValid = false;
  }

  // 确认密码验证（仅注册模式）
  if (!isLoginMode.value && formData.password !== formData.confirmPassword) {
    newErrors.confirmPassword = '两次输入的密码不一致';
    isValid = false;
  }

  // 更新错误信息
  Object.assign(errors, newErrors);
  return isValid;
};

// 处理表单提交
const handleSubmit = async () => {
  if (validateForm()) {
    try {
      if (isLoginMode.value) {
        // 登录请求
        console.log("登录操作");
        const response = await axios.post('/api/user/login', {
          phone: formData.phone,
          password: formData.password
        });
        // 登录成功 - 调用成功提示
        showToast('登录成功！即将跳转首页', 'success');
        // 这里可添加登录后的逻辑（如存储token、跳转页面等）
        await router.push('/main')
      } else {
        // 注册请求
        const response = await axios.post('/api/user/register', {
          username: formData.username,
          phone: formData.phone,
          password: formData.password
        });
        console.log(response);
        // 注册成功 - 调用成功提示，并切换到登录模式
        showToast('注册成功！请登录', 'success');
        toggleMode(); // 自动切换到登录页
      }
    } catch (error) {
      // 接口请求失败 - 调用错误提示
      const errorMsg = error.response?.data?.error || '网络异常，请稍后重试';
      showToast(errorMsg, 'error');
      console.error(error);
    }
  } else {
    // 表单验证失败 - 调用错误提示（可选，也可仅显示字段错误）
    showToast('请完善表单信息后提交', 'error');
  }
};
</script>

<style>
/* 全局样式重置和基础设置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* 确保页面不会滚动 */
html, body {
  height: 100%;
  overflow: hidden;
  background-color: #f0f2f5;
}

/* 容器样式 */
.auth-container {
  position: relative;
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 30% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 40%),
  radial-gradient(circle at 70% 80%, rgba(16, 185, 129, 0.1) 0%, transparent 40%);
  z-index: 1;
}

/* 卡片样式 */
.auth-card {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 400px;
  background-color: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  padding: 40px 30px;
  transition: all 0.3s ease;
  max-height: 90vh;
  overflow-y: auto;
}

.auth-card:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.12);
}

/* 标题样式 */
.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

.auth-title {
  font-size: 26px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 8px;
}

.auth-subtitle {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 20px;
}

/* 模式切换按钮 */
.mode-toggle {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.mode-toggle:hover {
  color: #2563eb;
  text-decoration: underline;
}

/* 表单样式 */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #334155;
}

.form-input {
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* 错误信息 */
.error-message {
  font-size: 13px;
  color: #ef4444;
  height: 16px;
}

/* 记住我选项 */
.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #334155;
}

/* 提交按钮 */
.submit-btn {
  padding: 14px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.submit-btn:hover {
  background-color: #2563eb;
  transform: translateY(-2px);
}

.submit-btn:active {
  transform: translateY(0);
}

/* 新增：提示弹窗样式 */
.toast-container {
  position: fixed;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9999; /* 确保弹窗在最上层 */
  transition: opacity 0.3s ease, transform 0.3s ease;
  opacity: 1;
}

/* 成功弹窗样式 */
.toast-success {
  background-color: #10b981; /* 绿色系 */
}

/* 错误弹窗样式 */
.toast-error {
  background-color: #ef4444; /* 红色系 */
}

/* 弹窗图标样式 */
.toast-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

/* 响应式调整 */
@media (max-width: 480px) {
  .auth-card {
    padding: 30px 20px;
  }

  .auth-title {
    font-size: 24px;
  }

  /* 弹窗响应式调整 */
  .toast-container {
    width: 85%;
    max-width: 300px;
    padding: 10px 16px;
    font-size: 13px;
  }
}
</style>