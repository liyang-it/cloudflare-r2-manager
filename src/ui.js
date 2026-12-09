import { createDiscreteApi } from 'naive-ui';

const themeOverrides = {
  common: {
    primaryColor: '#f38020',
    primaryColorHover: '#ea580c',
    primaryColorPressed: '#c2410c',
    primaryColorSuppl: '#f38020',
    borderRadius: '8px',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
};

const discreteApi = createDiscreteApi(['dialog', 'message'], {
  configProviderProps: {
    themeOverrides,
  },
});

// 弹窗默认会锁定 body 滚动；移动端弹窗按 #app 定位，锁定会导致容器尺寸抖动，因此全局关闭。
export const dialog = new Proxy(discreteApi.dialog, {
  get(target, prop, receiver) {
    const value = Reflect.get(target, prop, receiver);
    if (typeof value !== 'function') return value;
    return (options = {}) => value({ blockScroll: false, ...options });
  },
});

export const { message } = discreteApi;
