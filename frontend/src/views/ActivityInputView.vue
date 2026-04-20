<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import AppShell from '../components/AppShell.vue';
import { api } from '../utils/api';

const periods = ref([]);
const factors = ref([]);
const message = ref('');
const error = ref('');

const form = reactive({
  periodId: '',
  factorId: '',
  activityType: '',
  scope: '',
  unit: '',
  quantity: '',
  notes: '',
  location: '',
});

const selectedCategory = ref('electricity');

const categoryConfig = {
  electricity: {
    label: 'ไฟฟ้า/ก๊าซ',
    icon: '⚡',
    accent: 'amber',
    keywords: ['electricity', 'ไฟฟ้า', 'ก๊าซ', 'energy', 'utility'],
    quantityLabel: 'ปริมาณการใช้ไฟฟ้า',
    emptyFactorLabel: 'Emission Factor จะปรากฏเมื่อเลือกรายการ',
  },
  vehicle: {
    label: 'รถ',
    icon: '🚗',
    accent: 'blue',
    keywords: ['car', 'fuel', 'vehicle', 'travel', 'รถ', 'เดินทาง'],
    quantityLabel: 'ปริมาณการใช้เชื้อเพลิง/ระยะทาง',
    emptyFactorLabel: 'Emission Factor จะปรากฏเมื่อเลือกรายการ',
  },
  procurement: {
    label: 'การสั่งของ',
    icon: '🛍️',
    accent: 'green',
    keywords: ['paper', 'procurement', 'material', 'purchase', 'office', 'จัดซื้อ', 'วัสดุ'],
    quantityLabel: 'ปริมาณกิจกรรม',
    emptyFactorLabel: 'Emission Factor จะปรากฏเมื่อเลือกรายการ',
  },
};

function normalize(value) {
  return String(value || '').toLowerCase();
}

function detectCategory(factor) {
  const name = `${normalize(factor.activityType)} ${normalize(factor.scope)} ${normalize(factor.source)}`;
  if (categoryConfig.electricity.keywords.some((word) => name.includes(word))) return 'electricity';
  if (categoryConfig.vehicle.keywords.some((word) => name.includes(word))) return 'vehicle';
  return 'procurement';
}

const currentPeriod = computed(() => periods.value.find((item) => String(item.id) === String(form.periodId)) || null);
const isLocked = computed(() => currentPeriod.value?.status === 'LOCKED');

const categorizedFactors = computed(() => {
  return factors.value.map((item) => ({
    ...item,
    category: detectCategory(item),
  }));
});

const filteredFactors = computed(() => categorizedFactors.value.filter((item) => item.category === selectedCategory.value));
const selectedFactor = computed(() => filteredFactors.value.find((item) => String(item.id) === String(form.factorId)) || null);

const quantityUnitLabel = computed(() => {
  const unit = selectedFactor.value?.unit || form.unit;
  if (!unit) return categoryConfig[selectedCategory.value].quantityLabel;
  return `${categoryConfig[selectedCategory.value].quantityLabel} (${unit})`;
});

const estimatedCo2e = computed(() => Number(form.quantity || 0) * Number(selectedFactor.value?.factor || 0));

watch(selectedFactor, (factor) => {
  form.activityType = factor?.activityType || '';
  form.scope = factor?.scope || '';
  form.unit = factor?.unit || '';
});

watch(selectedCategory, () => {
  form.factorId = '';
  form.activityType = '';
  form.scope = '';
  form.unit = '';
  form.quantity = '';
  form.notes = '';
});

async function loadData() {
  const [periodList, factorList] = await Promise.all([
    api.get('/reporting-periods'),
    api.get('/emission-factors'),
  ]);
  periods.value = periodList;
  factors.value = factorList;

  const openPeriod = periodList.find((item) => item.status === 'OPEN') || periodList[0];
  if (openPeriod) form.periodId = String(openPeriod.id);
}

onMounted(loadData);

function resetForm() {
  form.factorId = '';
  form.activityType = '';
  form.scope = '';
  form.unit = '';
  form.quantity = '';
  form.notes = '';
  form.location = '';
}

async function submit() {
  error.value = '';
  message.value = '';
  try {
    await api.post('/activities', {
      periodId: Number(form.periodId),
      factorId: Number(form.factorId),
      activityType: form.activityType,
      scope: form.scope,
      unit: form.unit,
      quantity: Number(form.quantity || 0),
      notes: form.notes,
    });
    message.value = 'บันทึกกิจกรรมเรียบร้อยแล้ว';
    resetForm();
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <AppShell>
    <div class="activity-page">
      <div class="activity-page__header">
        <h1>บันทึกกิจกรรม</h1>
        <p>กรอกข้อมูลกิจกรรมเพื่อนำมาคำนวณการปล่อยคาร์บอน</p>
      </div>

      <section class="period-card" :class="{ locked: isLocked }">
        <div class="period-card__left">
          <div class="period-card__icon">{{ isLocked ? '🔒' : '🔓' }}</div>
          <div>
            <span class="period-card__eyebrow">งวดเดือนปัจจุบัน</span>
            <strong>{{ currentPeriod ? `${currentPeriod.month} ${currentPeriod.year}` : '-' }}</strong>
          </div>
        </div>
        <div class="period-card__right">
          <span class="status-pill" :class="{ locked: isLocked }">{{ currentPeriod?.status || 'N/A' }}</span>
          <p>{{ currentPeriod ? `${currentPeriod.startDate} ถึง ${currentPeriod.endDate}` : 'ยังไม่พบข้อมูลงวดรายงาน' }}</p>
        </div>
      </section>

      <section class="surface-card">
        <div class="surface-card__title">เลือกประเภทกิจกรรม</div>
        <div class="activity-type-grid">
          <button
            v-for="(item, key) in categoryConfig"
            :key="key"
            type="button"
            class="type-card"
            :class="[`accent-${item.accent}`, { active: selectedCategory === key }]"
            :disabled="isLocked"
            @click="selectedCategory = key"
          >
            <div class="type-card__icon">{{ item.icon }}</div>
            <div class="type-card__label">{{ item.label }}</div>
          </button>
        </div>
      </section>

      <form @submit.prevent="submit">
        <section class="surface-card form-card">
          <div class="surface-card__title">กรอกข้อมูลกิจกรรม</div>

          <div class="field-grid">
            <label class="field full-span">
              <span>อาคาร/สถานที่</span>
              <select v-model="form.location" :disabled="isLocked">
                <option value="">-- เลือกอาคาร --</option>
                <option value="สำนักงานใหญ่">สำนักงานใหญ่</option>
                <option value="อาคารสำนักงาน A">อาคารสำนักงาน A</option>
                <option value="อาคารสำนักงาน B">อาคารสำนักงาน B</option>
                <option value="คลังสินค้า">คลังสินค้า</option>
              </select>
            </label>

            <label class="field full-span">
              <span>รายการกิจกรรม / Emission Factor</span>
              <select v-model="form.factorId" :disabled="isLocked">
                <option value="">-- เลือกรายการ --</option>
                <option v-for="factor in filteredFactors" :key="factor.id" :value="String(factor.id)">
                  {{ factor.activityType }} / {{ factor.scope }} / {{ factor.unit }} / {{ factor.factor }}
                </option>
              </select>
            </label>

            <label class="field">
              <span>ประเภทกิจกรรม</span>
              <input :value="form.activityType || '-'" readonly />
            </label>

            <label class="field">
              <span>ขอบเขตการปล่อย</span>
              <input :value="form.scope || '-'" readonly />
            </label>

            <label class="field full-span">
              <span>{{ quantityUnitLabel }}</span>
              <input
                v-model="form.quantity"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                :disabled="isLocked"
              />
            </label>

            <div class="factor-banner full-span" :class="`accent-${categoryConfig[selectedCategory].accent}`">
              <template v-if="selectedFactor">
                Emission Factor: {{ Number(selectedFactor.factor).toFixed(4) }} kgCO₂e/{{ selectedFactor.unit }}
              </template>
              <template v-else>
                {{ categoryConfig[selectedCategory].emptyFactorLabel }}
              </template>
            </div>

            <label class="field full-span">
              <span>รายละเอียดเพิ่มเติม (ถ้ามี)</span>
              <textarea
                v-model="form.notes"
                rows="4"
                placeholder="กรอกรายละเอียดเพิ่มเติม"
                :disabled="isLocked"
              ></textarea>
            </label>
          </div>
        </section>

        <section class="result-card">
          <div class="result-card__eyebrow">🧮 ผลการคำนวณ (Real-time)</div>
          <div class="result-card__value">{{ estimatedCo2e.toFixed(2) }} <span>kgCO₂e</span></div>
          <p>คาร์บอนฟุตพริ้นท์ที่คำนวณได้จากกิจกรรมนี้</p>
        </section>

        <div class="helper-actions">
          <button type="button" class="secondary-btn" @click="resetForm" :disabled="isLocked">รีเซ็ตแบบฟอร์ม</button>
          <button class="submit-btn" :disabled="isLocked || !form.factorId || !form.quantity || estimatedCo2e <= 0">
            {{ isLocked ? 'งวดนี้ถูกล็อกแล้ว' : 'บันทึกข้อมูล' }}
          </button>
        </div>

        <p v-if="message" class="success-text">{{ message }}</p>
        <p v-if="error" class="error-text">{{ error }}</p>
      </form>
    </div>
  </AppShell>
</template>

<style scoped>
.activity-page {
  max-width: 980px;
  margin: 0 auto;
}

.activity-page__header {
  margin-bottom: 20px;
}

.activity-page__header h1 {
  margin: 0;
  font-size: 34px;
  font-weight: 700;
  color: #111827;
}

.activity-page__header p {
  margin-top: 6px;
  color: #6b7280;
}

.surface-card,
.period-card,
.result-card {
  border-radius: 22px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.04);
}

.period-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px;
  margin-bottom: 18px;
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.period-card.locked {
  background: #fef2f2;
  border-color: #fecaca;
}

.period-card__left,
.period-card__right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.period-card__right {
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.period-card__icon {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: #dcfce7;
  font-size: 24px;
}

.period-card.locked .period-card__icon {
  background: #fee2e2;
}

.period-card__eyebrow {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
  color: #6b7280;
}

.period-card strong {
  font-size: 28px;
  color: #111827;
}

.period-card p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 86px;
  padding: 8px 14px;
  border-radius: 12px;
  background: #bbf7d0;
  color: #166534;
  font-size: 13px;
  font-weight: 700;
}

.status-pill.locked {
  background: #fecaca;
  color: #991b1b;
}

.surface-card {
  padding: 22px;
  margin-bottom: 18px;
}

.surface-card__title {
  margin-bottom: 16px;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.activity-type-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.type-card {
  border: 1.5px solid #e5e7eb;
  border-radius: 18px;
  background: #fff;
  padding: 18px 16px;
  min-height: 118px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.type-card:hover {
  transform: translateY(-1px);
  border-color: #cbd5e1;
}

.type-card.active.accent-amber {
  background: #fef3c7;
  border-color: #f59e0b;
}

.type-card.active.accent-blue {
  background: #dbeafe;
  border-color: #3b82f6;
}

.type-card.active.accent-green {
  background: #dcfce7;
  border-color: #22c55e;
}

.type-card__icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: #f3f4f6;
  font-size: 22px;
}

.type-card__label {
  font-weight: 600;
  color: #111827;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field {
  display: grid;
  gap: 8px;
}

.field.full-span,
.factor-banner.full-span {
  grid-column: 1 / -1;
}

.field span {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.field select,
.field input,
.field textarea {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 14px;
  padding: 14px 16px;
  background: #fff;
  color: #111827;
  outline: none;
}

.field select:focus,
.field input:focus,
.field textarea:focus {
  border-color: #22c55e;
  box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.12);
}

.field input[readonly] {
  background: #f9fafb;
  color: #6b7280;
}

.factor-banner {
  border: 1px solid transparent;
  border-radius: 14px;
  padding: 14px 16px;
  font-size: 14px;
  font-weight: 500;
}

.factor-banner.accent-amber {
  background: #fff7ed;
  border-color: #fcd34d;
  color: #9a3412;
}

.factor-banner.accent-blue {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1d4ed8;
}

.factor-banner.accent-green {
  background: #f0fdf4;
  border-color: #86efac;
  color: #166534;
}

.result-card {
  margin-bottom: 18px;
  padding: 24px;
  background: linear-gradient(135deg, #9333ea 0%, #4f46e5 100%);
  color: #ffffff;
  border: none;
}

.result-card__eyebrow {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 10px;
}

.result-card__value {
  font-size: 54px;
  font-weight: 800;
  line-height: 1;
}

.result-card__value span {
  font-size: 28px;
  font-weight: 600;
}

.result-card p {
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.85);
}

.helper-actions {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 12px;
}

.secondary-btn,
.submit-btn {
  border: none;
  border-radius: 16px;
  padding: 16px 18px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}

.secondary-btn {
  background: #eef2ff;
  color: #4338ca;
}

.submit-btn {
  background: #16a34a;
  color: #fff;
}

.secondary-btn:disabled,
.submit-btn:disabled,
.type-card:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.success-text,
.error-text {
  margin-top: 14px;
  font-weight: 600;
}

.success-text { color: #15803d; }
.error-text { color: #dc2626; }

@media (max-width: 900px) {
  .period-card,
  .helper-actions,
  .field-grid {
    grid-template-columns: 1fr;
  }

  .period-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .period-card__right {
    align-items: flex-start;
  }

  .activity-type-grid {
    grid-template-columns: 1fr;
  }

  .helper-actions {
    display: flex;
    flex-direction: column;
  }

  .activity-page__header h1 {
    font-size: 28px;
  }

  .result-card__value {
    font-size: 42px;
  }
}
</style>
