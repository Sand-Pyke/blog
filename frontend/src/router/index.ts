import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";
import { useAuthStore } from "../stores/auth";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: () => import("../views/HomeView.vue"),
  },
  {
    path: "/login",
    name: "login",
    component: () => import("../views/LoginView.vue"),
    meta: { guest: true },
  },
  {
    path: "/blog",
    name: "blog",
    component: () => import("../views/BlogView.vue"),
  },
  {
    path: "/blog/:slug",
    name: "blog-detail",
    component: () => import("../views/BlogDetailView.vue"),
  },
  {
    path: "/daily",
    name: "daily",
    component: () => import("../views/DailyView.vue"),
  },
  {
    path: "/editor",
    name: "editor",
    component: () => import("../views/EditorView.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/skills",
    name: "skills",
    component: () => import("../views/SkillManagerView.vue"),
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Navigation guard
router.beforeEach(async (to, from) => {
  const authStore = useAuthStore();

  // Initialize auth state from localStorage
  if (!authStore.user && localStorage.getItem("token")) {
    try {
      await authStore.initAuth();
    } catch {
      // initAuth 失败时不清除已有token，允许继续导航
      // 因为可能是网络临时故，尝试稍后重试
      // 例如：await authStore.initAuth();
      // 因为可能是网络临时故，尝试稍后重试
    }

    const isAuthenticated = !!authStore.token; // 只要token 就认为已登录，不依赖 /auth/me
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
    const isGuestOnly = to.matched.some((record) => record.meta.guest);

    if (requiresAuth && !isAuthenticated) {
      // Redirect to login if not authenticated
      return { name: "login", query: { redirect: to.fullPath } };
    } else if (isGuestOnly && isAuthenticated) {
      // Redirect to home if already authenticated
      return { name: "home" };
    }
    // Allow navigation by returning nothing (or true)
  }
});

export default router;
