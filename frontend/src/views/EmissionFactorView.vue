<script setup>
import { onMounted, ref } from 'vue';
import AppShell from '../components/AppShell.vue';
import { api } from '../utils/api';

const rows = ref([]);

onMounted(async () => {
  rows.value = await api.get('/emission-factors');
});
</script>

<template>
  <AppShell>
    <section class="card model-card">
      <div class="section-head compact-head">
        <div>
          <h3>รายการค่า Emission Factor</h3>
          <p>ค่ามาตรฐานที่ใช้สำหรับคำนวณปริมาณ CO₂e ของแต่ละกิจกรรม</p>
        </div>
        <span class="badge">{{ rows.length }} รายการ</span>
      </div>
      <table class="table table-modern">
        <thead>
          <tr>
            <th>ประเภทกิจกรรม</th>
            <th>ขอบเขต</th>
            <th>หน่วย</th>
            <th>ค่าการปล่อย</th>
            <th>แหล่งอ้างอิง</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id">
            <td>{{ row.activityType }}</td>
            <td><span class="status-pill soft-pill">{{ row.scope }}</span></td>
            <td>{{ row.unit }}</td>
            <td>{{ row.factor }}</td>
            <td>{{ row.source }}</td>
          </tr>
          <tr v-if="rows.length === 0"><td colspan="5" class="table-empty">ยังไม่มีข้อมูล Emission Factor</td></tr>
        </tbody>
      </table>
    </section>
  </AppShell>
</template>
