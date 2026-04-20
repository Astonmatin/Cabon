import { Router } from 'express';
import { nanoid } from 'nanoid';
import { requireAuth } from '../middleware/auth.js';
import { addAuditLog } from '../utils/audit.js';
import { sanitizeUser } from '../utils/helpers.js';
import User from '../models/User.js';
import Session from '../models/Session.js';

const router = Router();

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    const user = await User.findOne({ username });
    if (!user || user.password !== password) {
      return res.status(401).json({ success: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    // ลบ session เก่า แล้วสร้างใหม่
    await Session.deleteMany({ userId: user._id });
    const token = nanoid(32);
    await Session.create({ token, userId: user._id });

    await addAuditLog('LOGIN', `ผู้ใช้ ${user.username} เข้าสู่ระบบ`, user.username);

    res.json({
      success: true,
      data: { token, user: sanitizeUser(user) },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, data: req.user });
});

router.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await Session.deleteOne({ token: req.token });
    await addAuditLog('LOGOUT', `ผู้ใช้ ${req.user.username} ออกจากระบบ`, req.user.username);
    res.json({ success: true, data: true });
  } catch (error) {
    next(error);
  }
});

export default router;
