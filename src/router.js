import { createRouter, createWebHistory } from 'vue-router';
import Login from './views/Login.vue';
import Home from './views/Home.vue';
import ObjectDetail from './views/ObjectDetail.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: Login },
    { path: '/', component: Home, meta: { requiresAuth: true } },
    { path: '/detail', component: ObjectDetail, meta: { requiresAuth: true } },
  ],
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    try {
      const res = await fetch('/api/me');
      if (!res.ok) return { path: '/login' };
    } catch {
      return { path: '/login' };
    }
  }
  return true;
});

export default router;
