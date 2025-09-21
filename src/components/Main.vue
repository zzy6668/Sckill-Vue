<template>
  <div class="seckill-container">
    <!-- 页面头部 -->
    <header class="header">
      <div class="logo">秒杀商城</div>
      <div class="seckill-time">
        <span class="time-label">今日秒杀结束时间:</span>
        <div class="countdown" v-if="countdown">
          <span class="time-box">{{ countdown.hours }}</span>
          <span class="colon">:</span>
          <span class="time-box">{{ countdown.minutes }}</span>
          <span class="colon">:</span>
          <span class="time-box">{{ countdown.seconds }}</span>
        </div>
      </div>
    </header>

    <!-- 商品列表区域 -->
    <main class="product-list">
      <h2 class="section-title">秒杀商品</h2>

      <!-- 加载状态 -->
      <div class="loading" v-if="loading">
        <div class="spinner"></div>
        <p>正在加载商品...</p>
      </div>

      <!-- 错误状态 -->
      <div class="error-message" v-if="error">
        <i class="icon-error"></i>
        <p>{{ error }}</p>
        <button @click="fetchProducts" class="retry-btn">重试</button>
      </div>

      <!-- 商品列表 -->
      <div class="products-grid" v-if="!loading && !error && products.length">
        <div class="product-card" v-for="product in products" :key="product.id">
          <div class="product-info">
            <h3 class="product-name">{{ product.name }}</h3>
            <div class="product-price">
              <span class="current-price">¥{{ product.price.toFixed(2) }}</span>
            </div>
            <div class="product-stock">
              <span>库存: {{ product.stock }}</span>
              <span class="stock-status" :class="{ 'stock-low': product.stock <= 10, 'stock-out': product.stock === 0 }">
                {{ product.stock === 0 ? '已抢完' : product.stock <= 10 ? '库存紧张' : '库存充足' }}
              </span>
            </div>
          </div>
          <button
              class="seckill-btn"
              @click="handleSeckill(product.id)"
              :disabled="product.stock === 0 || seckilling[product.id]"
          >
            <span v-if="!seckilling[product.id]">立即秒杀</span>
            <span v-if="seckilling[product.id]">秒杀中...</span>
          </button>
        </div>
      </div>

      <!-- 空状态 -->
      <div class="empty-state" v-if="!loading && !error && products.length === 0">
        <i class="icon-empty"></i>
        <p>当前暂无秒杀商品</p>
      </div>
    </main>

    <!-- 秒杀成功提示 -->
    <div class="modal" v-if="showSuccessModal">
      <div class="modal-content">
        <h3>秒杀成功!</h3>
        <p>您已成功秒杀 <span class="success-product">{{ successProductName }}</span></p>
        <button class="confirm-btn" @click="showSuccessModal = false">确定</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
const router = useRouter();

// 状态管理
const products = ref([]);
const loading = ref(true);
const error = ref('');
const seckilling = ref({});
const showSuccessModal = ref(false);
const successProductName = ref('');
const countdown = ref(null);

// 格式化数字为两位数
const formatNumber = (num) => {
  return num.toString().padStart(2, '0');
};

// 计算倒计时
const calculateCountdown = () => {
  const now = new Date();
  const endTime = new Date();
  endTime.setHours(23, 59, 59, 999); // 每天23:59:59结束

  const diff = endTime - now;
  if (diff <= 0) {
    return { hours: '00', minutes: '00', seconds: '00' };
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return {
    hours: formatNumber(hours),
    minutes: formatNumber(minutes),
    seconds: formatNumber(seconds)
  };
};

// 获取商品列表
const fetchProducts = async () => {
  loading.value = true;
  error.value = '';

  try {
    console.log('初始化商品列表');
    const response = await axios.get('/api/product/list');
    console.log(response);
    if (response.data.code === 0)
      products.value = response.data.data || [];
  } catch (err) {
    console.error('获取商品失败:', err);
    error.value = '获取商品列表失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};

// 处理秒杀
const handleSeckill = async (productId) => {
  // 查找商品信息
  const product = products.value.find(p => p.id === productId);
  if (!product || product.stock === 0) return;
  // 设置秒杀状态
  seckilling.value[productId] = true;
  try {
    // 调用秒杀接口
    const response = await axios.post('/api/product/seckill', {
      productId: productId
    });
    console.log(response)
    // 兼容后端返回空体或非标准结构（例如 200 无内容/204）
    const respData = response?.data;
    const code = typeof respData === 'object' && respData !== null ? respData.code : 0;
    const message = typeof respData === 'object' && respData !== null ? respData.message : 'success';
    if (code === 0) {
      successProductName.value = product.name;
      showSuccessModal.value = true;
      await fetchProducts();
    } else {
      // 后端返回非0，直接提示后端信息
      alert('秒杀失败: ' + (message || '请稍后重试'));
      return;
    }
  } catch (err) {
    console.error('秒杀失败:', err);
    const status = err?.response?.status;
    const serverMsg = err?.response?.data?.message || err?.response?.data?.error;
    // 未登录/无权限，跳转到登录
    if (status === 401 || status === 403) {
      alert('未登录或无权限，请先登录');
      await router.push('/login');
      return;
    }
    alert('秒杀失败: ' + (serverMsg || err.message || '网络错误，请重试'));
  } finally {
    // 重置秒杀状态
    seckilling.value[productId] = false;
  }
};

// 初始化
onMounted(async () => {
  // 加载商品
  await fetchProducts();

  // 初始化倒计时并每秒更新
  countdown.value = calculateCountdown();
  const timer = setInterval(() => {
    countdown.value = calculateCountdown();
  }, 1000);

  // 组件卸载时清除定时器
  const cleanup = () => clearInterval(timer);
  window.addEventListener('beforeunload', cleanup);

  return () => {
    cleanup();
    window.removeEventListener('beforeunload', cleanup);
  };
});
</script>

<style scoped>
/* 全局样式 */
.seckill-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  font-family: 'Arial', sans-serif;
  color: #333;
}

/* 头部样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #eee;
  margin-bottom: 30px;
}

.logo {
  font-size: 24px;
  font-weight: bold;
  color: #e63946;
}

.seckill-time {
  display: flex;
  align-items: center;
}

.time-label {
  margin-right: 15px;
  font-weight: 500;
  color: #555;
}

.countdown {
  display: flex;
  align-items: center;
}

.time-box {
  display: inline-block;
  width: 40px;
  height: 40px;
  background-color: #333;
  color: white;
  text-align: center;
  line-height: 40px;
  border-radius: 4px;
  font-weight: bold;
}

.colon {
  margin: 0 8px;
  font-size: 20px;
  color: #333;
}

/* 商品列表样式 */
.product-list {
  margin-bottom: 50px;
}

.section-title {
  font-size: 22px;
  margin-bottom: 20px;
  color: #333;
  border-left: 4px solid #e63946;
  padding-left: 10px;
}

/* 加载状态 */
.loading {
  text-align: center;
  padding: 50px 0;
}

.spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 15px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #e63946;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误状态 */
.error-message {
  text-align: center;
  padding: 50px 0;
  color: #e63946;
}

.icon-error {
  font-size: 40px;
  margin-bottom: 15px;
  display: inline-block;
}

.retry-btn {
  background-color: #e63946;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 10px;
  transition: background-color 0.3s;
}

.retry-btn:hover {
  background-color: #c8102e;
}

/* 商品网格 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.product-card {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 20px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s, box-shadow 0.3s;
  display: flex;
  flex-direction: column;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.product-name {
  font-size: 18px;
  margin-bottom: 15px;
  color: #333;
  flex-grow: 1;
}

.product-price {
  margin-bottom: 15px;
}

.current-price {
  font-size: 22px;
  color: #e63946;
  font-weight: bold;
}

.product-stock {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  font-size: 14px;
  color: #666;
}

.stock-status {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.stock-low {
  background-color: #fff3cd;
  color: #856404;
}

.stock-out {
  background-color: #f8d7da;
  color: #721c24;
}

.seckill-btn {
  background-color: #e63946;
  color: white;
  border: none;
  padding: 10px 0;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s;
  width: 100%;
}

.seckill-btn:hover:not(:disabled) {
  background-color: #c8102e;
}

.seckill-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80px 0;
  color: #999;
}

.icon-empty {
  font-size: 60px;
  margin-bottom: 20px;
  display: inline-block;
}

/* 模态框 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  text-align: center;
  width: 90%;
  max-width: 400px;
}

.modal-content h3 {
  color: #28a745;
  margin-bottom: 15px;
  font-size: 20px;
}

.success-product {
  font-weight: bold;
  color: #e63946;
}

.confirm-btn {
  background-color: #28a745;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 20px;
  font-size: 16px;
  transition: background-color 0.3s;
}

.confirm-btn:hover {
  background-color: #218838;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
  }

  .seckill-time {
    margin-top: 15px;
    align-self: flex-start;
  }

  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(100%, 1fr));
  }
}
</style>
