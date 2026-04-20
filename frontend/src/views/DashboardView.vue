<script setup>
import { onMounted, ref, computed } from 'vue';
import AppShell from '../components/AppShell.vue';
import StatCard from '../components/StatCard.vue';
import { api } from '../utils/api';

const loading = ref(true);
const error = ref('');
const dashboard = ref(null);
const monthNames = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const statusMap = { OPEN: 'เปิดใช้งาน', SUBMITTED: 'ส่งข้อมูลแล้ว', LOCKED: 'ปิดงวดแล้ว' };
const scopeColors = {
  'Scope 1': '#3b82f6',
  'Scope 2': '#f59e0b',
  'Scope 3': '#10b981',
};
const fallbackColors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444'];

const monthLabel = computed(() => {
  const p = dashboard.value?.currentPeriod;
  return p ? `${monthNames[p.month - 1]} ${p.year}` : '-';
});

const currentStatus = computed(() => statusMap[dashboard.value?.summary?.status] || dashboard.value?.summary?.status || '-');
const trendRows = computed(() => dashboard.value?.monthlyTrend || []);
const yearlyTrendRows = computed(() => dashboard.value?.yearlyTrend || []);
const currentEmission = computed(() => Number(dashboard.value?.summary?.currentEmissionKg || 0));
const yearlyEmission = computed(() => Number(dashboard.value?.summary?.yearlyEmissionKg || 0));

const scopeColorFor = (scope, index = 0) => scopeColors[scope] || fallbackColors[index % fallbackColors.length];

const allScopes = computed(() => {
  const found = new Set();
  [...(dashboard.value?.scopeBreakdown || [])].forEach((row) => found.add(row.scope));
  trendRows.value.forEach((row) => (row.scopes || []).forEach((item) => found.add(item.scope)));
  yearlyTrendRows.value.forEach((row) => (row.scopes || []).forEach((item) => found.add(item.scope)));

  const defaultOrder = ['Scope 1', 'Scope 2', 'Scope 3'];
  const merged = [...defaultOrder.filter((scope) => found.has(scope)), ...[...found].filter((scope) => !defaultOrder.includes(scope))];
  return merged.map((scope, index) => ({ scope, color: scopeColorFor(scope, index) }));
});

const scopeChart = computed(() => {
  const rows = dashboard.value?.scopeBreakdown || [];
  const total = rows.reduce((sum, row) => sum + Number(row.totalCo2eKg || 0), 0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return {
    total,
    segments: rows.map((row, index) => {
      const value = Number(row.totalCo2eKg || 0);
      const fraction = total > 0 ? value / total : 0;
      const length = circumference * fraction;
      const segment = {
        ...row,
        value,
        color: scopeColorFor(row.scope, index),
        percentage: fraction * 100,
        dasharray: `${length} ${circumference - length}`,
        dashoffset: -offset,
      };
      offset += length;
      return segment;
    }),
  };
});

const buildStackedBars = (rows, labelKey, emptyLabelFormatter) => {
  const totals = rows.map((row) => Number(row.totalCo2eKg || 0));
  const maxTotal = Math.max(...totals, 1);

  return rows.map((row, index) => {
    const total = Number(row.totalCo2eKg || 0);
    const scopeRows = row.scopes || [];
    const minHeight = total > 0 ? 16 : 4;
    const totalHeight = Math.max((total / maxTotal) * 100, minHeight);

    let consumed = 0;
    const segments = allScopes.value
      .map((scopeMeta) => {
        const matched = scopeRows.find((item) => item.scope === scopeMeta.scope);
        const value = Number(matched?.totalCo2eKg || 0);
        if (value <= 0 || total <= 0) return null;
        const rawHeight = (value / total) * totalHeight;
        const segmentHeight = Math.max(rawHeight, 8);
        consumed += segmentHeight;
        return {
          scope: scopeMeta.scope,
          value,
          color: scopeMeta.color,
          height: segmentHeight,
          percent: total > 0 ? (value / total) * 100 : 0,
        };
      })
      .filter(Boolean);

    if (segments.length > 0 && consumed > totalHeight) {
      const diff = consumed - totalHeight;
      segments[segments.length - 1].height = Math.max(8, segments[segments.length - 1].height - diff);
    }

    return {
      ...row,
      label: row[labelKey] || emptyLabelFormatter(index, row),
      total,
      segments,
      totalHeight,
    };
  });
};

const monthlyBars = computed(() => buildStackedBars(
  trendRows.value.map((row) => ({ ...row, label: monthNames[row.month - 1] })),
  'label',
  () => '-',
));

const yearlyBars = computed(() => buildStackedBars(
  yearlyTrendRows.value.map((row) => ({ ...row, label: String(row.year) })),
  'label',
  (_, row) => String(row.year),
));

onMounted(async () => {
  try {
    dashboard.value = await api.get('/dashboard');
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <AppShell>
    <div v-if="loading" class="empty-state">กำลังโหลดข้อมูลแดชบอร์ด...</div>
    <div v-else-if="error" class="empty-state danger">ไม่สามารถโหลดข้อมูลได้: {{ error }}</div>
    <div v-else class="stack-lg">
      <section class="hero-panel">
        <div>
          <span class="hero-badge">สรุปภาพรวมล่าสุด</span>
          <h3>งวดรายงาน {{ monthLabel }}</h3>
          <p>สถานะปัจจุบัน {{ currentStatus }} พร้อมสรุปข้อมูลสำคัญสำหรับการติดตามผลและนำเสนอ</p>
        </div>
        <div class="hero-metric">
          <span>การปล่อยรวมงวดนี้</span>
          <strong>{{ dashboard.summary.currentEmissionKg.toFixed(2) }} kgCO₂e</strong>
        </div>
      </section>

      <div class="stats-grid">
        <StatCard icon="🗓" label="งวดรายงานปัจจุบัน" :value="monthLabel" :note="currentStatus" />
        <StatCard icon="📋" label="จำนวนกิจกรรมในงวดนี้" :value="String(dashboard.summary.totalActivities)" note="รายการที่บันทึกแล้ว" />
        <StatCard icon="⚡" label="ปริมาณรวมของงวดนี้" :value="`${dashboard.summary.currentEmissionKg.toFixed(2)} kgCO₂e`" note="คำนวณจากกิจกรรมที่ถูกบันทึก" />
        <StatCard icon="📈" label="ปริมาณรวมทั้งปี" :value="`${dashboard.summary.yearlyEmissionKg.toFixed(2)} kgCO₂e`" :note="`สรุปสะสมปี ${dashboard.currentPeriod?.year || '-'} `" />
      </div>

      <div class="dashboard-grid">
        <section class="card model-card emphasis-card">
          <div class="section-head compact-head">
            <div>
              <h3>สรุปการปล่อยแยกตามขอบเขต</h3>
              <p>เรียงตามปริมาณการปล่อยสูงสุดของงวดปัจจุบัน</p>
            </div>
            <span class="status-pill soft-pill">{{ dashboard.scopeBreakdown.length }} ขอบเขต</span>
          </div>

          <div v-if="dashboard.scopeBreakdown.length === 0" class="empty-inline">
            ยังไม่มีข้อมูลสำหรับงวดรายงานนี้
          </div>

          <div v-else class="scope-chart-wrap">
            <div class="donut-layout">
              <div class="donut-chart-box">
                <svg viewBox="0 0 200 200" class="donut-chart" aria-label="กราฟสรุปการปล่อยแยกตามขอบเขต">
                  <circle class="donut-base" cx="100" cy="100" r="72"></circle>
                  <circle
                    v-for="segment in scopeChart.segments"
                    :key="segment.scope"
                    class="donut-segment"
                    cx="100"
                    cy="100"
                    r="72"
                    :stroke="segment.color"
                    :stroke-dasharray="segment.dasharray"
                    :stroke-dashoffset="segment.dashoffset"
                  ></circle>
                </svg>
                <div class="donut-center">
                  <strong>{{ currentEmission.toFixed(2) }}</strong>
                  <span>kgCO₂e</span>
                </div>
              </div>

              <div class="scope-legend-list">
                <div v-for="segment in scopeChart.segments" :key="`legend-${segment.scope}`" class="scope-legend-item">
                  <span class="scope-dot" :style="{ backgroundColor: segment.color }"></span>
                  <div class="scope-legend-copy">
                    <strong>{{ segment.scope }}</strong>
                    <p>{{ segment.recordCount }} รายการ • {{ segment.percentage.toFixed(0) }}%</p>
                  </div>
                  <span class="scope-legend-value">{{ segment.value.toFixed(2) }} kgCO₂e</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="card model-card action-card">
          <div class="section-head compact-head">
            <div>
              <h3>ทางลัดการใช้งาน</h3>
              <p>เมนูสำคัญสำหรับการทำงานประจำวัน</p>
            </div>
          </div>

          <div class="quick-grid quick-grid-single">
            <RouterLink to="/activity-input" class="quick-link">
              <strong>บันทึกกิจกรรม</strong>
              <span>เพิ่มข้อมูลกิจกรรมเพื่อคำนวณ CO₂e</span>
            </RouterLink>
            <RouterLink to="/reporting-period" class="quick-link">
              <strong>จัดการงวดรายงาน</strong>
              <span>เปิดงวด ส่งข้อมูล และปิดงวด</span>
            </RouterLink>
            <RouterLink to="/activity-history" class="quick-link">
              <strong>ตรวจสอบประวัติ</strong>
              <span>ดูรายการที่ถูกบันทึกไว้ทั้งหมด</span>
            </RouterLink>
            <RouterLink to="/audit-log" class="quick-link">
              <strong>Audit Log</strong>
              <span>ติดตามการเปลี่ยนแปลงข้อมูลในระบบ</span>
            </RouterLink>
          </div>
        </section>
      </div>

      <div class="grid-2">
        <section class="card model-card">
          <div class="section-head compact-head">
            <div>
              <h3>แนวโน้มรายเดือน</h3>
              <p>แสดงผลทั้ง 12 เดือนแบบแผนภูมิแท่งพร้อมสัดส่วนแต่ละขอบเขต</p>
            </div>
            <span class="badge">รวมทั้งปี {{ yearlyEmission.toFixed(2) }} kgCO₂e</span>
          </div>

          <div v-if="monthlyBars.length === 0" class="empty-inline">
            ยังไม่มีข้อมูลแนวโน้มรายเดือนสำหรับปีนี้
          </div>
          <div v-else class="stacked-chart-card">
            <div class="stacked-grid-lines">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>
            <div class="stacked-chart-wrap monthly-wrap">
              <div v-for="row in monthlyBars" :key="`trend-${row.month}`" class="stacked-bar-item">
                <span class="stacked-bar-value">{{ row.total.toFixed(2) }}</span>
                <div class="stacked-bar-column">
                  <div
                    v-for="segment in row.segments"
                    :key="`${row.month}-${segment.scope}`"
                    class="stacked-segment"
                    :style="{ height: `${segment.height}%`, background: segment.color }"
                    :title="`${segment.scope}: ${segment.value.toFixed(2)} kgCO₂e (${segment.percent.toFixed(0)}%)`"
                  ></div>
                </div>
                <strong>{{ row.label }}</strong>
              </div>
            </div>
            <div class="chart-legend">
              <span v-for="scopeMeta in allScopes" :key="`monthly-legend-${scopeMeta.scope}`" class="chart-legend-item">
                <i :style="{ backgroundColor: scopeMeta.color }"></i>{{ scopeMeta.scope }}
              </span>
            </div>
          </div>
        </section>

        <section class="card model-card">
          <div class="section-head compact-head">
            <div>
              <h3>แนวโน้มรายปี</h3>
              <p>แสดงผลย้อนหลังไม่เกิน 10 ปี พร้อมสัดส่วนของแต่ละขอบเขต</p>
            </div>
            <span class="badge">ช่วงข้อมูลสูงสุด 10 ปี</span>
          </div>

          <div v-if="yearlyBars.length === 0" class="empty-inline">
            ยังไม่มีข้อมูลแนวโน้มรายปี
          </div>
          <div v-else class="stacked-chart-card yearly-card">
            <div class="stacked-grid-lines">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>
            <div class="stacked-chart-wrap yearly-wrap">
              <div v-for="row in yearlyBars" :key="`year-${row.year}`" class="stacked-bar-item compact-year-item">
                <span class="stacked-bar-value">{{ row.total.toFixed(2) }}</span>
                <div class="stacked-bar-column year-column">
                  <div
                    v-for="segment in row.segments"
                    :key="`${row.year}-${segment.scope}`"
                    class="stacked-segment"
                    :style="{ height: `${segment.height}%`, background: segment.color }"
                    :title="`${segment.scope}: ${segment.value.toFixed(2)} kgCO₂e (${segment.percent.toFixed(0)}%)`"
                  ></div>
                </div>
                <strong>{{ row.label }}</strong>
              </div>
            </div>
            <div class="chart-legend">
              <span v-for="scopeMeta in allScopes" :key="`yearly-legend-${scopeMeta.scope}`" class="chart-legend-item">
                <i :style="{ backgroundColor: scopeMeta.color }"></i>{{ scopeMeta.scope }}
              </span>
            </div>
          </div>
        </section>
      </div>

      <section class="card model-card">
        <div class="section-head compact-head">
          <div>
            <h3>รายการกิจกรรมล่าสุด</h3>
            <p>ข้อมูลล่าสุดที่ถูกนำมาคำนวณและแสดงผลในระบบ</p>
          </div>
        </div>
        <table class="table table-modern">
          <thead>
            <tr>
              <th>ประเภทกิจกรรม</th>
              <th>ขอบเขต</th>
              <th>ปริมาณกิจกรรม</th>
              <th>ผลคำนวณ CO₂e</th>
              <th>ผู้บันทึก</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in dashboard.recentActivities" :key="row.id">
              <td>{{ row.activityType }}</td>
              <td><span class="status-pill soft-pill">{{ row.scope }}</span></td>
              <td>{{ row.quantity }} {{ row.unit }}</td>
              <td>{{ row.co2eKg.toFixed(2) }} kgCO₂e</td>
              <td>{{ row.createdBy }}</td>
            </tr>
            <tr v-if="dashboard.recentActivities.length === 0">
              <td colspan="5" class="table-empty">ยังไม่มีรายการกิจกรรมล่าสุด</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </AppShell>
</template>
