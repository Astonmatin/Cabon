<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();

const menu = [
  { label: 'แดชบอร์ด', path: '/dashboard', icon: '▦' },
  { label: 'บันทึกกิจกรรม', path: '/activity-input', icon: '✎' },
  { label: 'ควบคุมงวดเดือน', path: '/reporting-period', icon: '🗓' },
  { label: 'ประวัติกิจกรรม', path: '/activity-history', icon: '🕘' },
  { label: 'ค่า Emission Factor', path: '/emission-factor', icon: '⚙' },
  { label: 'ข้อมูลพื้นฐาน', path: '/master-data', icon: '🗃' },
  { label: 'Audit Log', path: '/audit-log', icon: '☰' },
];

const roleLabel = computed(() => {
  const role = auth.user?.role || 'staff';
  if (role === 'admin') return 'ผู้ดูแลระบบ';
  if (role === 'staff') return 'เจ้าหน้าที่';
  return role;
});

const pageTitle = computed(() => menu.find((item) => item.path === route.path)?.label || 'ระบบคาร์บอนเครดิต');
const pageSubtitle = computed(() => {
  const map = {
    '/dashboard': 'ภาพรวมการปล่อยคาร์บอน สถานะงวดรายงาน และรายการล่าสุด',
    '/activity-input': 'บันทึกข้อมูลกิจกรรมเพื่อคำนวณปริมาณการปล่อยก๊าซเรือนกระจก',
    '/reporting-period': 'สร้างงวดรายงานและปรับสถานะการใช้งานแต่ละรอบ',
    '/activity-history': 'ตรวจสอบข้อมูลกิจกรรมที่บันทึกไว้ทั้งหมดในระบบ',
    '/emission-factor': 'จัดการค่าการปล่อยที่ใช้เป็นฐานในการคำนวณ CO₂e',
    '/master-data': 'ข้อมูลพื้นฐานสำหรับการบันทึกและจัดหมวดหมู่ข้อมูล',
    '/audit-log': 'ประวัติการเข้าใช้งานและการเปลี่ยนแปลงข้อมูลสำคัญ',
  };
  return map[route.path] || 'ระบบจัดการข้อมูลคาร์บอนเครดิต';
});

const pageCode = computed(() => {
  const map = {
    '/dashboard': 'CF-01',
    '/activity-input': 'CF-02',
    '/reporting-period': 'CF-03',
    '/activity-history': 'CF-04',
    '/emission-factor': 'CF-05',
    '/master-data': 'CF-06',
    '/audit-log': 'CF-07',
  };
  return map[route.path] || 'CF-00';
});

async function logout() {
  await auth.logout();
  router.push('/login');
}
</script>

<template>
  <div class="shell">
    <aside class="sidebar">
      <div>
        <div class="brand brand-block">
          <div class="brand-icon">🍃</div>
          <div>
            <h1>Carbon Footprint</h1>
            <p>Carbon Credit Management</p>
          </div>
        </div>

        <div class="profile-card profile-card-compact">
          <div class="profile-avatar">👤</div>
          <div class="profile-meta">
            <strong>{{ auth.user?.fullName || 'ผู้ใช้งานระบบ' }}</strong>
            <p>{{ roleLabel }} · {{ auth.user?.username || '-' }}</p>
          </div>
        </div>

        <nav class="nav-list">
          <RouterLink
            v-for="item in menu"
            :key="item.path"
            :to="item.path"
            class="nav-item"
            :class="{ active: route.path === item.path }"
          >
            <span class="nav-icon">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>
      </div>

      <div class="sidebar-footer">
        <button class="ghost-btn ghost-full ghost-dark" @click="logout">ออกจากระบบ</button>
      </div>
    </aside>

    <main class="content">
      <div class="page-topbar">
        <div>
          <span class="page-chip">{{ pageCode }}</span>
          <div class="page-header page-header-inline no-margin">
            <div>
              <h2>{{ pageTitle }}</h2>
              <p>{{ pageSubtitle }}</p>
            </div>
          </div>
        </div>

        <div class="topbar-meta">
          <div class="topbar-card">
            <span class="topbar-label">สิทธิ์การใช้งาน</span>
            <strong>{{ roleLabel }}</strong>
          </div>
          <div class="topbar-card">
            <span class="topbar-label">ผู้ใช้งาน</span>
            <strong>{{ auth.user?.username || '-' }}</strong>
          </div>
        </div>
      </div>

      <slot />
    </main>
  </div>
</template>
