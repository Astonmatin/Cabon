<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();
const username = ref('staff01');
const password = ref('staff01');
const error = ref('');
const loading = ref(false);

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await auth.login(username.value, password.value);
    router.push('/dashboard');
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="login-layout model-login-bg">
    <div class="login-panel">
      <div class="login-showcase">
        <div>
          <div class="showcase-badge">🍃 Carbon Credit System</div>
          <h1>ระบบจัดการข้อมูลคาร์บอนเครดิตในรูปแบบที่ใกล้เคียงไฟล์ UX/UI ต้นแบบ</h1>
          <p>
            พัฒนาด้วย Vue.js และ Node.js พร้อมเชื่อมต่อฐานข้อมูล MySQL ผ่าน XAMPP
            รองรับการเข้าสู่ระบบ แดชบอร์ด การบันทึกกิจกรรม การจัดการงวดรายงาน และการตรวจสอบข้อมูลย้อนหลัง
          </p>
        </div>

        <div class="showcase-box glass-box">
          <p class="muted-light">จุดเด่นของเวอร์ชันนี้</p>
          <ul>
            <li>หน้า Dashboard สรุปภาพรวมแบบพร้อมนำเสนอ</li>
            <li>หน้า Form และ Table ปรับให้สอดคล้องกับต้นแบบมากขึ้น</li>
            <li>คงโครงสร้างการทำงานจริงของ Vue + Node + MySQL</li>
            <li>ใช้งานต่อยอดกับฐานข้อมูลเดิมได้ทันที</li>
          </ul>
        </div>
      </div>

      <div class="login-card model-login-card">
        <div class="login-top">
          <div class="login-logo">🍃</div>
          <h2>เข้าสู่ระบบ</h2>
          <p class="muted">กรอกข้อมูลบัญชีเพื่อเข้าใช้งานระบบ</p>
        </div>

        <form class="login-form" @submit.prevent="submit">
          <label>
            <span>ชื่อผู้ใช้</span>
            <input v-model="username" placeholder="เช่น staff01" />
          </label>
          <label>
            <span>รหัสผ่าน</span>
            <input v-model="password" type="password" placeholder="กรอกรหัสผ่าน" />
          </label>
          <button class="primary-btn login-btn" :disabled="loading">
            {{ loading ? 'กำลังตรวจสอบข้อมูล...' : 'เข้าสู่ระบบ' }}
          </button>
        </form>

        <p v-if="error" class="error-banner">{{ error }}</p>

        <div class="hint-box soft-box">
          <p><strong>บัญชีสำหรับทดสอบ</strong></p>
          <p>admin / admin01</p>
          <p>staff01 / staff01</p>
          <p>staff02 / staff02</p>
        </div>
      </div>
    </div>
  </div>
</template>
