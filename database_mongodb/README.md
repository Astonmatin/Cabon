# MongoDB Database

ไม่ต้องใช้ไฟล์ SQL อีกแล้ว

## วิธีสร้างข้อมูลเริ่มต้น
รันคำสั่งนี้ใน terminal:
```bash
cd backend
npm install
node src/seeds/seed.js
```

MongoDB Compass จะแสดง database ชื่อ `carbon_credit`
พร้อม collections ดังนี้:
- users
- sessions
- reportingperiods
- emissionfactors
- activities
- masterdatas
- auditlogs
