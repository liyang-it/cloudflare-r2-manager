import { createApp } from 'vue';
import router from './router';
import App from './App.vue';
import './style.css';

const app = createApp(App);
app.use(router);

router.isReady().finally(() => {
  const loading = document.getElementById('global-loading');
  if (loading) loading.remove();
  app.mount('#app');
});
