import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import pinia from '../stores';
import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ActivityInputView from '../views/ActivityInputView.vue';
import ReportingPeriodView from '../views/ReportingPeriodView.vue';
import ActivityHistoryView from '../views/ActivityHistoryView.vue';
import EmissionFactorView from '../views/EmissionFactorView.vue';
import MasterDataView from '../views/MasterDataView.vue';
import AuditLogView from '../views/AuditLogView.vue';

const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { guestOnly: true } },
  { path: '/', redirect: '/dashboard' },
  { path: '/dashboard', name: 'dashboard', component: DashboardView, meta: { requiresAuth: true } },
  { path: '/activity-input', name: 'activity-input', component: ActivityInputView, meta: { requiresAuth: true } },
  { path: '/reporting-period', name: 'reporting-period', component: ReportingPeriodView, meta: { requiresAuth: true } },
  { path: '/activity-history', name: 'activity-history', component: ActivityHistoryView, meta: { requiresAuth: true } },
  { path: '/emission-factor', name: 'emission-factor', component: EmissionFactorView, meta: { requiresAuth: true } },
  { path: '/master-data', name: 'master-data', component: MasterDataView, meta: { requiresAuth: true } },
  { path: '/audit-log', name: 'audit-log', component: AuditLogView, meta: { requiresAuth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  const auth = useAuthStore(pinia);

  if (!auth.initialized) {
    await auth.validateSession();
  }

  if (to.meta.requiresAuth && !auth.token) return '/login';
  if (to.meta.requiresAuth && auth.token) {
    const ok = await auth.validateSession();
    if (!ok) return '/login';
  }

  if (to.meta.guestOnly && auth.token) {
    const ok = await auth.validateSession();
    if (ok) return '/dashboard';
  }

  return true;
});

export default router;
