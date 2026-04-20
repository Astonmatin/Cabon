# Carbon Credit Vue + Node + MySQL (Thai UI)

เวอร์ชันนี้ปรับ UX/UI ให้ใกล้เคียงไฟล์ต้นแบบ **Carbon Credit System UI_UX (2)** มากขึ้น โดยยังคงใช้
- Frontend: Vue.js + Vite
- Backend: Node.js + Express
- Database: MySQL (XAMPP)

## สิ่งที่ปรับแล้ว
- ปรับหน้า Login ให้มีฝั่งแนะนำระบบและรูปแบบการ์ดตามแนวทางต้นแบบ
- ปรับ Sidebar / Topbar / Card / Table / Form ให้มีภาพรวมใกล้ต้นแบบมากขึ้น
- ปรับ Dashboard ให้มีส่วนสรุปภาพรวม, การ์ดสถิติ, เปรียบเทียบแนวโน้ม, quick action และรายการล่าสุด
- ปรับหน้าบันทึกกิจกรรม, งวดรายงาน, ประวัติกิจกรรม, Emission Factor, Master Data, Audit Log ให้ใช้ภาษาทางการและรูปแบบเดียวกัน
- คงการเชื่อมต่อ API เดิมเพื่อให้ใช้งานจริงกับ Node.js + MySQL ได้

## การรันระบบ
### 1) ฐานข้อมูล
- เปิด XAMPP และ Start `Apache` + `MySQL`
- Import ไฟล์ `database_xampp/carbon_credit_vue_node.sql`
- ชื่อฐานข้อมูลแนะนำ: `carbon_credit_vue_node`

### 2) Backend
ไปที่โฟลเดอร์ `backend`
```bash
cp .env.example .env
npm install
npm run dev
```

### 3) Frontend
ไปที่โฟลเดอร์ `frontend`
```bash
cp .env.example .env
npm install
npm run dev
```

## หมายเหตุ
ไฟล์ที่อัปมาเดิมมี `node_modules` บางส่วนที่ไม่ครบสำหรับการ build ใน container นี้ โดยเฉพาะ optional dependency ของ Rollup/Vite
ดังนั้นก่อนรันบนเครื่องผู้ใช้ แนะนำให้สั่ง `npm install` ใหม่ทั้งใน `frontend` และ `backend` เพื่อให้ dependency ครบและตรงกับเครื่องใช้งานจริง
