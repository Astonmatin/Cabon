<script setup>
import { onMounted, ref, computed } from 'vue';
import AppShell from '../components/AppShell.vue';
import { api } from '../utils/api';

const rows = ref([]);
const keyword = ref('');

const filteredRows = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  if (!q) return rows.value;
  return rows.value.filter((row) => [row.activityType, row.scope, row.createdBy, row.unit].join(' ').toLowerCase().includes(q));
});

onMounted(async () => {
  rows.value = await api.get('/activities');
});
</script>

<template>
  <AppShell>
    <section class="card model-card">
      <div class="section-head compact-head">
        <div>
          <h3>ประวัติการบันทึกกิจกรรม</h3>
          <p>แสดงรายการกิจกรรมทั้งหมดที่ถูกบันทึกไว้ในระบบ</p>
        </div>
        <div class="search-box">
          <input v-model="keyword" placeholder="ค้นหาประเภทกิจกรรม / ขอบเขต / ผู้บันทึก" />
        </div>
      </div>
      <table class="table table-modern">
        <thead>
          <tr>
            <th>วันที่บันทึก</th>
            <th>ประเภทกิจกรรม</th>
            <th>ขอบเขต</th>
            <th>ปริมาณกิจกรรม</th>
            <th>ค่าการปล่อย</th>
            <th>ผลคำนวณ CO₂e</th>
            <th>ผู้บันทึก</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in filteredRows" :key="row.id">
            <td>{{ new Date(row.createdAt).toLocaleDateString() }}</td>
            <td>{{ row.activityType }}</td>
            <td><span class="status-pill soft-pill">{{ row.scope }}</span></td>
            <td>{{ row.quantity }} {{ row.unit }}</td>
            <td>{{ row.factorValue }}</td>
            <td>{{ row.co2eKg.toFixed(2) }}</td>
            <td>{{ row.createdBy }}</td>
          </tr>
          <tr v-if="filteredRows.length === 0"><td colspan="7" class="table-empty">ไม่พบข้อมูลที่ตรงกับเงื่อนไขค้นหา</td></tr>
        </tbody>
      </table>
    </section>
  </AppShell>
</template>
