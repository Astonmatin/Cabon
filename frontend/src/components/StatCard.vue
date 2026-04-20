<script setup>
defineProps({
  label: String,
  value: String,
  note: String,
  icon: { type: String, default: '•' },
});
</script>

<template>
  <div class="card stat-card model-card">
    <div class="stat-icon">{{ icon }}</div>
    <p class="stat-label">{{ label }}</p>
    <h3>{{ value }}</h3>
    <p class="stat-note">{{ note }}</p>
  </div>
</template>
