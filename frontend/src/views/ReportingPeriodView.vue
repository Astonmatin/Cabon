<script setup>
import { computed, onMounted, ref } from 'vue';
import AppShell from '../components/AppShell.vue';
import { api } from '../utils/api';

const periods = ref([]);
const loading = ref(false);
const saving = ref(false);
const error = ref('');
const successMessage = ref('');
const showCreateDialog = ref(false);
const year = ref(new Date().getFullYear());
const month = ref(new Date().getMonth() + 1);

const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

const statusConfig = {
  OPEN: {
    label: 'OPEN',
    thaiLabel: 'เปิดใช้งาน',
    icon: '🔓',
    badgeClass: 'period-status-open',
    bannerClass: 'period-banner-open',
    note: 'สามารถบันทึกและแก้ไขข้อมูลกิจกรรมของงวดนี้ได้',
  },
  SUBMITTED: {
    label: 'SUBMITTED',
    thaiLabel: 'ส่งข้อมูลแล้ว',
    icon: '📤',
    badgeClass: 'period-status-submitted',
    bannerClass: 'period-banner-submitted',
    note: 'ข้อมูลถูกส่งเข้าสู่ขั้นตอนตรวจสอบและเตรียมปิดงวด',
  },
  LOCKED: {
    label: 'LOCKED',
    thaiLabel: 'ปิดงวดแล้ว',
    icon: '🔒',
    badgeClass: 'period-status-locked',
    bannerClass: 'period-banner-locked',
    note: 'ไม่สามารถแก้ไขข้อมูลของงวดนี้ได้อีก เพื่อความถูกต้องในการตรวจสอบย้อนหลัง',
  },
};

const sortedPeriods = computed(() =>
  [...periods.value].sort((a, b) => (b.year - a.year) || (b.month - a.month)),
);

const currentOpenPeriod = computed(() => sortedPeriods.value.find((item) => item.status === 'OPEN') || null);
const submittedCount = computed(() => sortedPeriods.value.filter((item) => item.status === 'SUBMITTED').length);
const lockedCount = computed(() => sortedPeriods.value.filter((item) => item.status === 'LOCKED').length);

const latestYear = computed(() => sortedPeriods.value[0]?.year || year.value);

function getMonthLabel(value) {
  return monthNames[Number(value) - 1] || `เดือน ${value}`;
}

function formatPeriodLabel(period) {
  return `${getMonthLabel(period.month)} ${period.year}`;
}

function formatRange(period) {
  const yearValue = Number(period.year);
  const monthValue = Number(period.month);
  const lastDay = new Date(yearValue, monthValue, 0).getDate();
  return `${yearValue}-${String(monthValue).padStart(2, '0')}-01 ถึง ${yearValue}-${String(monthValue).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
}

function getStatusMeta(status) {
  return statusConfig[status] || statusConfig.OPEN;
}

function resetMessages() {
  error.value = '';
  successMessage.value = '';
}

async function loadData() {
  loading.value = true;
  resetMessages();
  try {
    periods.value = await api.get('/reporting-periods');
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);

function openCreateDialog() {
  resetMessages();
  showCreateDialog.value = true;
}

function closeCreateDialog() {
  showCreateDialog.value = false;
}

async function createPeriod() {
  saving.value = true;
  resetMessages();
  try {
    await api.post('/reporting-periods', { year: year.value, month: month.value });
    successMessage.value = `สร้างงวดรายงาน ${getMonthLabel(month.value)} ${year.value} เรียบร้อยแล้ว`;
    showCreateDialog.value = false;
    await loadData();
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
}

async function updateStatus(period, status) {
  const labels = {
    OPEN: 'เปิดงวด',
    SUBMITTED: 'ส่งข้อมูลงวด',
    LOCKED: 'ปิดงวด',
  };

  const confirmed = window.confirm(`ยืนยันการ${labels[status]}สำหรับ ${formatPeriodLabel(period)} ใช่หรือไม่?`);
  if (!confirmed) return;

  saving.value = true;
  resetMessages();
  try {
    await api.patch(`/reporting-periods/${period.id}/status`, { status });
    successMessage.value = `${labels[status]}เรียบร้อยแล้ว: ${formatPeriodLabel(period)}`;
    await loadData();
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <AppShell>
    <section class="hero-panel reporting-hero">
      <div>
        <span class="hero-badge">Reporting Period Control</span>
        <h3>ควบคุมงวดเดือนและสถานะการรายงาน</h3>
        <p>
          จัดการรอบการบันทึกข้อมูลในแต่ละเดือน ตั้งแต่งวดที่เปิดใช้งาน งวดที่ส่งข้อมูลแล้ว
          ไปจนถึงงวดที่ปิดล็อก เพื่อให้การตรวจสอบย้อนหลังทำได้อย่างเป็นระบบ
        </p>
      </div>
      <div class="hero-metric reporting-hero-metric">
        <span>งวดที่เปิดใช้งานล่าสุด</span>
        <strong>{{ currentOpenPeriod ? formatPeriodLabel(currentOpenPeriod) : 'ยังไม่มีงวดเปิดใช้งาน' }}</strong>
        <p>{{ currentOpenPeriod ? 'พร้อมสำหรับการบันทึกข้อมูลกิจกรรม' : 'กรุณาเปิดงวดใหม่เพื่อเริ่มต้นใช้งาน' }}</p>
      </div>
    </section>

    <section class="stats-grid mt-18 reporting-summary-grid">
      <article class="card stat-card model-card emphasis-card">
        <div class="stat-icon">🗓</div>
        <span class="stat-label">จำนวนงวดทั้งหมด</span>
        <h3>{{ sortedPeriods.length }}</h3>
        <p class="stat-note">ปีล่าสุดในระบบ {{ latestYear }}</p>
      </article>
      <article class="card stat-card model-card emphasis-card">
        <div class="stat-icon">🔓</div>
        <span class="stat-label">งวดที่เปิดใช้งาน</span>
        <h3>{{ currentOpenPeriod ? 1 : 0 }}</h3>
        <p class="stat-note">ระบบรองรับงวดเปิดใช้งานเพียง 1 งวดในเวลาเดียวกัน</p>
      </article>
      <article class="card stat-card model-card emphasis-card">
        <div class="stat-icon">📤</div>
        <span class="stat-label">งวดที่ส่งข้อมูลแล้ว</span>
        <h3>{{ submittedCount }}</h3>
        <p class="stat-note">รอตรวจสอบก่อนดำเนินการปิดงวด</p>
      </article>
      <article class="card stat-card model-card emphasis-card">
        <div class="stat-icon">🔒</div>
        <span class="stat-label">งวดที่ปิดงวดแล้ว</span>
        <h3>{{ lockedCount }}</h3>
        <p class="stat-note">คงสภาพข้อมูลเพื่อการอ้างอิงย้อนหลัง</p>
      </article>
    </section>

    <section class="grid-feature mt-18 reporting-top-grid">
      <article class="card model-card action-card">
        <div class="section-head compact-head">
          <div>
            <h3>เปิดงวดรายงานใหม่</h3>
            <p>กำหนดเดือนและปีสำหรับเริ่มต้นรอบการบันทึกข้อมูลถัดไป</p>
          </div>
          <button class="primary-btn" :disabled="saving" @click="openCreateDialog">+ เปิดงวดใหม่</button>
        </div>

        <div class="reporting-open-card">
          <div class="reporting-open-icon">📅</div>
          <div>
            <strong>{{ currentOpenPeriod ? formatPeriodLabel(currentOpenPeriod) : 'ยังไม่มีงวดเปิดใช้งาน' }}</strong>
            <p>
              {{ currentOpenPeriod
                ? `ช่วงวันที่ ${formatRange(currentOpenPeriod)}`
                : 'ระบบยังไม่พบงวดที่มีสถานะ OPEN ในขณะนี้' }}
            </p>
          </div>
        </div>

        <div v-if="successMessage" class="reporting-alert success-alert mt-12">{{ successMessage }}</div>
        <div v-if="error" class="reporting-alert error-alert mt-12">{{ error }}</div>
      </article>

      <article class="card model-card dark-card">
        <div class="section-head compact-head dark-head">
          <div>
            <h3>แนวทางการจัดการงวด</h3>
            <p>อ้างอิงตาม flow เดียวกับต้นแบบ เพื่อให้ผู้ใช้งานเข้าใจสถานะได้ทันที</p>
          </div>
        </div>
        <div class="feature-list white-list">
          <div class="feature-item translucent-item">
            <strong>OPEN</strong>
            <p>งวดที่พร้อมบันทึกและแก้ไขข้อมูลกิจกรรมในรอบเดือนปัจจุบัน</p>
          </div>
          <div class="feature-item translucent-item">
            <strong>SUBMITTED</strong>
            <p>งวดที่ผู้ใช้งานส่งข้อมูลเรียบร้อยแล้วและอยู่ระหว่างรอการตรวจสอบ</p>
          </div>
          <div class="feature-item translucent-item">
            <strong>LOCKED</strong>
            <p>งวดที่ปิดล็อกถาวรแล้ว เพื่อคงความถูกต้องของข้อมูลในการออกรายงาน</p>
          </div>
        </div>
      </article>
    </section>

    <section class="mt-18 reporting-list-wrap">
      <div class="section-head compact-head">
        <div>
          <h3>รายการงวดรายงานทั้งหมด</h3>
          <p>เรียงจากใหม่ไปเก่า พร้อมปุ่มดำเนินการตามสถานะแต่ละงวด</p>
        </div>
      </div>

      <div v-if="loading" class="card model-card empty-inline">กำลังโหลดข้อมูลงวดรายงาน...</div>
      <div v-else-if="sortedPeriods.length === 0" class="card model-card empty-inline">ยังไม่มีงวดรายงานในระบบ</div>

      <div v-else class="reporting-period-list">
        <article
          v-for="period in sortedPeriods"
          :key="period.id"
          class="card model-card reporting-period-card"
        >
          <div class="reporting-period-head">
            <div class="reporting-period-title-wrap">
              <div class="reporting-period-icon">🗓</div>
              <div>
                <h4>{{ formatPeriodLabel(period) }}</h4>
                <p>งวดที่: {{ formatRange(period) }}</p>
              </div>
            </div>
            <span class="status-pill reporting-status-pill" :class="getStatusMeta(period.status).badgeClass">
              <span>{{ getStatusMeta(period.status).icon }}</span>
              {{ getStatusMeta(period.status).label }}
            </span>
          </div>

          <div class="reporting-period-meta-grid">
            <div class="reporting-meta-item">
              <span>สถานะการใช้งาน</span>
              <strong>{{ getStatusMeta(period.status).thaiLabel }}</strong>
            </div>
            <div class="reporting-meta-item">
              <span>เดือนรายงาน</span>
              <strong>{{ getMonthLabel(period.month) }}</strong>
            </div>
            <div class="reporting-meta-item">
              <span>ปีรายงาน</span>
              <strong>{{ period.year }}</strong>
            </div>
            <div class="reporting-meta-item">
              <span>สร้างงวดเมื่อ</span>
              <strong>{{ String(period.createdAt || '').slice(0, 10) || '-' }}</strong>
            </div>
          </div>

          <div class="reporting-period-banner" :class="getStatusMeta(period.status).bannerClass">
            <strong>{{ getStatusMeta(period.status).thaiLabel }}</strong>
            <p>{{ getStatusMeta(period.status).note }}</p>
          </div>

          <div class="reporting-actions">
            <button
              class="ghost-btn"
              :disabled="saving || period.status === 'OPEN'"
              @click="updateStatus(period, 'OPEN')"
            >
              เปิดงวด
            </button>
            <button
              class="ghost-btn"
              :disabled="saving || period.status === 'SUBMITTED'"
              @click="updateStatus(period, 'SUBMITTED')"
            >
              ส่งข้อมูล
            </button>
            <button
              class="ghost-btn ghost-dark"
              :disabled="saving || period.status === 'LOCKED'"
              @click="updateStatus(period, 'LOCKED')"
            >
              ปิดงวด
            </button>
          </div>
        </article>
      </div>
    </section>

    <div v-if="showCreateDialog" class="reporting-modal-backdrop" @click.self="closeCreateDialog">
      <div class="reporting-modal-card">
        <div class="section-head compact-head">
          <div>
            <h3>สร้างงวดรายงานใหม่</h3>
            <p>ระบุเดือนและปีที่ต้องการเพิ่มเข้าสู่ระบบ</p>
          </div>
          <button class="ghost-btn" @click="closeCreateDialog">ปิด</button>
        </div>

        <div class="form-grid compact">
          <label>
            <span>ปี</span>
            <input v-model.number="year" type="number" min="2000" max="2100" />
          </label>
          <label>
            <span>เดือน</span>
            <select v-model.number="month">
              <option v-for="(name, index) in monthNames" :key="name" :value="index + 1">
                {{ name }}
              </option>
            </select>
          </label>
          <div class="reporting-preview full-span">
            <span>งวดที่กำลังจะสร้าง</span>
            <strong>{{ getMonthLabel(month) }} {{ year }}</strong>
          </div>
          <div class="reporting-modal-actions full-span">
            <button class="ghost-btn" :disabled="saving" @click="closeCreateDialog">ยกเลิก</button>
            <button class="primary-btn" :disabled="saving" @click="createPeriod">
              {{ saving ? 'กำลังบันทึก...' : 'ยืนยันการสร้างงวด' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AppShell>
</template>
