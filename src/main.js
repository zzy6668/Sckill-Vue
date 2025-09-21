import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
import axios from 'axios';
axios.defaults.withCredentials = true;
app.use(router)
app.mount('#app')