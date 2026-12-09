<template>
  <router-view />
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';

function syncAppBounds() {
  const app = document.getElementById('app');
  if (!app) return;
  const rect = app.getBoundingClientRect();
  document.documentElement.style.setProperty('--app-width', `${rect.width}px`);
  document.documentElement.style.setProperty('--app-left', `${rect.left}px`);
}

let observer;

onMounted(() => {
  syncAppBounds();
  window.addEventListener('resize', syncAppBounds);
  const app = document.getElementById('app');
  if (app && 'ResizeObserver' in window) {
    observer = new ResizeObserver(syncAppBounds);
    observer.observe(app);
  }
});

onUnmounted(() => {
  window.removeEventListener('resize', syncAppBounds);
  observer?.disconnect();
});
</script>
