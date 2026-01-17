import Attendance from '../models/Attendance.js';
import Family from '../models/Family.js';
import Child from '../models/Child.js';
import { isValidDate, isValidMemberType } from '../utils/validation.js';

export const submitAttendance = async (req, res) => {
  try {
    const { attendanceRecords } = req.body;

    if (!Array.isArray(attendanceRecords) || attendanceRecords.length === 0) {
      return res.status(400).json({ success: false, error: 'Attendance records required' });
    }

    const results = [];
    const errors = [];

    for (const record of attendanceRecords) {
      const { memberType, memberId, date, present } = record;

      if (!isValidMemberType(memberType)) {
        errors.push({ record, error: 'Invalid member type' });
        continue;
      }

      if (!isValidDate(date)) {
        errors.push({ record, error: 'Invalid date format' });
        continue;
      }

      if (typeof present !== 'boolean') {
        errors.push({ record, error: 'Present must be boolean' });
        continue;
      }

      try {
        const attendance = await Attendance.findOneAndUpdate(
          { memberId, date },
          {
            familyId: req.familyId,
            memberType,
            memberId,
            date,
            present
          },
          { upsert: true, new: true }
        );

        results.push(attendance);
      } catch (err) {
        errors.push({ record, error: err.message });
      }
    }

    res.json({
      success: true,
      data: {
        successCount: results.length,
        failedCount: errors.length,
        results,
        errors
      }
    });
  } catch (error) {
    console.error('Submit attendance error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getMyAttendance = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { familyId: req.familyId };

    if (startDate && endDate) {
      if (!isValidDate(startDate) || !isValidDate(endDate)) {
        return res.status(400).json({ success: false, error: 'Invalid date format' });
      }
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query).sort({ date: -1 });
    res.json({ success: true, data: attendance });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;

    if (!isValidDate(date)) {
      return res.status(400).json({ success: false, error: 'Invalid date format' });
    }

    const attendance = await Attendance.find({
      familyId: req.familyId,
      date
    });

    res.json({ success: true, data: attendance });
  } catch (error) {
    console.error('Get attendance by date error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
