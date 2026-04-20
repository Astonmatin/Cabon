import Session from '../models/Session.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if (!token) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const session = await Session.findOne({ token }).populate('userId');
    if (!session || !session.userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }

    const user = session.userId;
    req.user = {
      id:       user._id,
      username: user.username,
      fullName: user.fullName,
      role:     user.role,
    };
    req.token = token;
    next();
  } catch (error) {
    next(error);
  }
}
