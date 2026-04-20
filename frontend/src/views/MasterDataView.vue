<script setup>
import { onMounted, ref } from 'vue';
import AppShell from '../components/AppShell.vue';
import { api } from '../utils/api';

const data = ref({ activityTypes: [], scopes: [], units: [] });

onMounted(async () => {
  data.value = await api.get('/master-data');
});
</script>

<template>
  <AppShell>
    <div class="grid-3">
      <section class="card model-card">
        <div class="section-head compact-head"><h3>ประเภทกิจกรรม</h3></div>
        <ul class="tag-list">
          <li v-for="item in data.activityTypes" :key="item">{{ item }}</li>
        </ul>
      </section>
      <section class="card model-card">
        <div class="section-head compact-head"><h3>ขอบเขตการปล่อย</h3></div>
        <ul class="tag-list">
          <li v-for="item in data.scopes" :key="item">{{ item }}</li>
        </ul>
      </section>
      <section class="card model-card">
        <div class="section-head compact-head"><h3>หน่วยข้อมูล</h3></div>
        <ul class="tag-list">
          <li v-for="item in data.units" :key="item">{{ item }}</li>
        </ul>
      </section>
    </div>
  </AppShell>
</template>
