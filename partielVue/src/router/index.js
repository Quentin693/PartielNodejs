import { createRouter, createWebHistory } from 'vue-router'
import HomeView         from '../views/HomeView.vue'
import EventDetailView  from '../views/EventDetailView.vue'
import CreateEventView  from '../views/CreateEventView.vue'
import LoginView        from '../views/LoginView.vue'
import RegisterView     from '../views/RegisterView.vue'

const routes = [
  { path: '/',          component: HomeView },
  { path: '/events/:id', component: EventDetailView },
  { path: '/create',    component: CreateEventView, meta: { requiresAuth: true } },
  { path: '/login',     component: LoginView,       meta: { guestOnly: true } },
  { path: '/register',  component: RegisterView,    meta: { guestOnly: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' }),
})

router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')

  if (to.meta.requiresAuth && !token) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && token) {
    return { path: '/' }
  }
})

export default router
