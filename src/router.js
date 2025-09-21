import { createRouter, createWebHistory } from 'vue-router'
import MainView from './components/Main.vue'
import LoginView from './components/Login.vue'

const routes = [
    { path: '/', redirect: '/login' },  // 改为重定向到登录页面
    { path: '/login', component: LoginView },
    { path: '/main', component: MainView, meta: { requiresAuth: true } },  // 添加登录验证
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

export default router