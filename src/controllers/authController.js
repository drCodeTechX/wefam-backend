import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Family from '../models/Family.js';

export const familyLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password required' });
    }

    const family = await Family.findOne({ username: username.toLowerCase() });

    if (!family) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (!family.isActive) {
      return res.status(403).json({ success: false, error: 'Account is deactivated' });
    }

    const isPasswordValid = await bcrypt.compare(password, family.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { familyId: family._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      data: {
        token,
        family: {
          id: family._id,
          username: family.username,
          familyName: family.familyName,
          course: family.course,
          level: family.level,
          parents: family.parents,
          isFirstLogin: family.isFirstLogin,
          childrenApproved: family.childrenApproved,
          canEditChildren: family.canEditChildren
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password required' });
    }

    if (
      username === process.env.ADMIN_USERNAME &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(
        { role: 'admin', username },
        process.env.JWT_ADMIN_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      res.json({
        success: true,
        data: {
          token,
          admin: { username }
        }
      });
    } else {
      res.status(401).json({ success: false, error: 'Invalid admin credentials' });
    }
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current and new password required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
    }

    const family = await Family.findById(req.familyId);
    const isPasswordValid = await bcrypt.compare(currentPassword, family.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    family.passwordHash = hashedPassword;
    family.isFirstLogin = false;
    await family.save();

    res.json({ success: true, data: { message: 'Password changed successfully' } });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
