<script setup>
import { onMounted, ref, computed } from 'vue';
import AppShell from '../components/AppShell.vue';
import { api } from '../utils/api';

const rows = ref([]);
const keyword = ref('');

const filteredRows = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  if (!q) return rows.value;
  return rows.value.filter((row) => [row.action, row.detail, row.username].join(' ').toLowerCase().includes(q));
});

onMounted(async () => {
  rows.value = await api.get('/audit-logs');
});
</script>

<template>
  <AppShell>
    <section class="card model-card">
      <div class="section-head compact-head">
        <div>
          <h3>บันทึกการใช้งานระบบ</h3>
          <p>ติดตามประวัติการใช้งานและการแก้ไขข้อมูลภายในระบบ</p>
        </div>
        <div class="search-box">
          <input v-model="keyword" placeholder="ค้นหา action / detail / username" />
        </div>
      </div>
      <table class="table table-modern">
        <thead>
          <tr>
            <th>วันและเวลา</th>
            <th>รายการทำงาน</th>
            <th>รายละเอียด</th>
            <th>ผู้ใช้งาน</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in filteredRows" :key="row.id">
            <td>{{ new Date(row.timestamp).toLocaleString() }}</td>
            <td><span class="status-pill soft-pill">{{ row.action }}</span></td>
            <td>{{ row.detail }}</td>
            <td>{{ row.username }}</td>
          </tr>
          <tr v-if="filteredRows.length === 0"><td colspan="4" class="table-empty">ไม่พบข้อมูลบันทึกการใช้งาน</td></tr>
        </tbody>
      </table>
    </section>
  </AppShell>
</template>
