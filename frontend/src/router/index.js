import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "../store/auth";
import Login from "../views/Login.vue";
import ProductListView from "../views/ProductListView.vue";
import ProductCreateView from "../views/ProductCreateView.vue";
import ProductEditView from "../views/ProductEditView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "login",
      component: Login,
      meta: { guestOnly: true },
    },
    {
      // Group: semua route di dalam children wajib login
      path: "/",
      redirect: "/products",
      meta: { requiresAuth: true },
      children: [
        {
          path: "products",
          name: "products.index",
          component: ProductListView,
        },
        {
          path: "products/create",
          name: "products.create",
          component: ProductCreateView,
        },
        {
          path: "products/:id/edit",
          name: "products.edit",
          component: ProductEditView,
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuth();

  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: "login", query: { redirect: to.fullPath } };
  }

  if (to.meta.guestOnly && auth.isLoggedIn) {
    return { name: "products.index" };
  }

  if (auth.isLoggedIn && !auth.user) {
    try {
      await auth.fetchUser();
    } catch {
      return { name: "login" };
    }
  }
});

export default router;
