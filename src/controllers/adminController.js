import bcrypt from 'bcryptjs';
import Family from '../models/Family.js';
import Child from '../models/Child.js';
import Attendance from '../models/Attendance.js';

export const createFamily = async (req, res) => {
  try {
    const {
      username,
      password,
      familyName,
      parent1Name,
      parent1Phone,
      parent1Course,
      parent1Level,
      parent2Name,
      parent2Phone,
      parent2Course,
      parent2Level
    } = req.body;

    if (!username || !password || !familyName) {
      return res.status(400).json({ success: false, error: 'Username, password, and family name are required' });
    }

    if (!parent1Name || !parent1Phone || !parent1Course || !parent1Level) {
      return res.status(400).json({ success: false, error: 'Parent 1 complete information required' });
    }

    if (!parent2Name || !parent2Phone || !parent2Course || !parent2Level) {
      return res.status(400).json({ success: false, error: 'Parent 2 complete information required' });
    }

    const existingFamily = await Family.findOne({ username: username.toLowerCase() });
    if (existingFamily) {
      return res.status(400).json({ success: false, error: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const family = new Family({
      username: username.toLowerCase(),
      passwordHash: hashedPassword,
      familyName,
      parents: [
        {
          name: parent1Name,
          phone: parent1Phone,
          course: parent1Course,
          level: parent1Level
        },
        {
          name: parent2Name,
          phone: parent2Phone,
          course: parent2Course,
          level: parent2Level
        }
      ],
      isActive: true,
      isFirstLogin: true,
      childrenApproved: false,
      canEditChildren: false
    });

    await family.save();

    res.status(201).json({
      success: true,
      data: {
        id: family._id,
        username: family.username,
        familyName: family.familyName,
        parents: family.parents
      }
    });
  } catch (error) {
    console.error('Create family error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getAllFamilies = async (req, res) => {
  try {
    const families = await Family.find().select('-passwordHash').sort({ familyName: 1 });
    res.json({ success: true, data: families });
  } catch (error) {
    console.error('Get all families error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getFamilyById = async (req, res) => {
  try {
    const family = await Family.findById(req.params.familyId).select('-passwordHash');

    if (!family) {
      return res.status(404).json({ success: false, error: 'Family not found' });
    }

    const children = await Child.find({ familyId: family._id });

    res.json({ success: true, data: { family, children } });
  } catch (error) {
    console.error('Get family by id error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const updateFamily = async (req, res) => {
  try {
    const { familyId } = req.params;
    const updates = req.body;

    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(updates.password, 10);
      delete updates.password;
    }

    if (updates.username) {
      updates.username = updates.username.toLowerCase();
    }

    const family = await Family.findByIdAndUpdate(
      familyId,
      updates,
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!family) {
      return res.status(404).json({ success: false, error: 'Family not found' });
    }

    res.json({ success: true, data: family });
  } catch (error) {
    console.error('Update family error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const deleteFamily = async (req, res) => {
  try {
    const { familyId } = req.params;

    await Child.deleteMany({ familyId });
    await Attendance.deleteMany({ familyId });

    const family = await Family.findByIdAndDelete(familyId);

    if (!family) {
      return res.status(404).json({ success: false, error: 'Family not found' });
    }

    res.json({ success: true, data: { message: 'Family and related data deleted successfully' } });
  } catch (error) {
    console.error('Delete family error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const approveChild = async (req, res) => {
  try {
    const { childId } = req.params;

    const child = await Child.findByIdAndUpdate(
      childId,
      { approved: true },
      { new: true }
    );

    if (!child) {
      return res.status(404).json({ success: false, error: 'Child not found' });
    }

    await Family.findByIdAndUpdate(child.familyId, { childrenApproved: true });

    res.json({ success: true, data: child });
  } catch (error) {
    console.error('Approve child error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getAllChildren = async (req, res) => {
  try {
    const children = await Child.find()
      .populate('familyId', 'familyName course level')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: children });
  } catch (error) {
    console.error('Get all children error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const totalFamilies = await Family.countDocuments();
    const activeFamilies = await Family.countDocuments({ isActive: true });

    const todayAttendance = await Attendance.find({ date: today });
    const familiesWithAttendanceToday = new Set(
      todayAttendance.map(a => a.familyId.toString())
    );

    const totalAttendanceToday = todayAttendance.filter(a => a.present).length;
    const totalMembersToday = todayAttendance.length;
    const attendanceRateToday = totalMembersToday > 0
      ? ((totalAttendanceToday / totalMembersToday) * 100).toFixed(2)
      : 0;

    const familiesMissingToday = activeFamilies - familiesWithAttendanceToday.size;

    res.json({
      success: true,
      data: {
        totalFamilies,
        activeFamilies,
        attendanceRateToday: parseFloat(attendanceRateToday),
        familiesMissingToday,
        familiesWithAttendanceToday: familiesWithAttendanceToday.size
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getAttendanceAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = {};
    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query);

    const byDate = {};
    const byLevel = {};

    for (const record of attendance) {
      if (!byDate[record.date]) {
        byDate[record.date] = { total: 0, present: 0 };
      }
      byDate[record.date].total++;
      if (record.present) byDate[record.date].present++;
    }

    const families = await Family.find();
    for (const family of families) {
      if (!byLevel[family.level]) {
        byLevel[family.level] = { total: 0, present: 0 };
      }
    }

    for (const record of attendance) {
      const family = await Family.findById(record.familyId);
      if (family && byLevel[family.level]) {
        byLevel[family.level].total++;
        if (record.present) byLevel[family.level].present++;
      }
    }

    res.json({
      success: true,
      data: {
        byDate,
        byLevel,
        totalRecords: attendance.length
      }
    });
  } catch (error) {
    console.error('Get attendance analytics error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getFamilyRankings = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const families = await Family.find({ isActive: true });
    const rankings = [];

    for (const family of families) {
      const query = { familyId: family._id };
      if (startDate && endDate) {
        query.date = { $gte: startDate, $lte: endDate };
      }

      const attendance = await Attendance.find(query);
      const parentAttendance = attendance.filter(a => a.memberType === 'PARENT');
      const childAttendance = attendance.filter(a => a.memberType === 'CHILD');

      const parentPresent = parentAttendance.filter(a => a.present).length;
      const childPresent = childAttendance.filter(a => a.present).length;

      const parentRate = parentAttendance.length > 0
        ? (parentPresent / parentAttendance.length) * 100
        : 0;
      const childRate = childAttendance.length > 0
        ? (childPresent / childAttendance.length) * 100
        : 0;

      const overallScore = (parentRate * 0.4) + (childRate * 0.6);

      rankings.push({
        familyId: family._id,
        familyName: family.familyName,
        course: family.course,
        level: family.level,
        parentAttendanceRate: parseFloat(parentRate.toFixed(2)),
        childAttendanceRate: parseFloat(childRate.toFixed(2)),
        overallScore: parseFloat(overallScore.toFixed(2)),
        totalRecords: attendance.length
      });
    }

    rankings.sort((a, b) => b.overallScore - a.overallScore);

    const rankedFamilies = rankings.map((family, index) => ({
      rank: index + 1,
      ...family
    }));

    res.json({ success: true, data: rankedFamilies });
  } catch (error) {
    console.error('Get family rankings error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getFamilyAttendance = async (req, res) => {
  try {
    const { familyId, date } = req.query;

    if (!familyId || !date) {
      return res.status(400).json({ success: false, error: 'Family ID and date are required' });
    }

    const attendance = await Attendance.find({
      familyId,
      date
    });

    res.json({ success: true, data: attendance });
  } catch (error) {
    console.error('Get family attendance error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getDailyAttendance = async (req, res) => {
  try {
    const { familyId, range = 'week', date } = req.query; // range: week | month

    // Calculate date range
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to start of day

    let startDate, endDate;

    if (range === 'week') {
      // Last completed week (Mon-Sun)
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1) - 7; // Last Monday
      startDate = new Date(today);
      startDate.setDate(diff);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6); // Last Sunday
    } else if (range === 'month') {
      // Last 30 days
      endDate = new Date(today);
      startDate = new Date(today);
      startDate.setDate(startDate.getDate() - 30);
    }

    const startDateStr = startDate.toISOString().split('T')[0];
    const endDateStr = endDate.toISOString().split('T')[0];

    const query = {
      date: { $gte: startDateStr, $lte: endDateStr }
    };

    if (familyId) {
      query.familyId = familyId;
    }

    const attendance = await Attendance.find(query);

    // Initial structure for all days in range
    const dailyData = {};
    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      dailyData[dateStr] = { date: dateStr, count: 0, total: 0 };
      current.setDate(current.getDate() + 1);
    }

    // Process attendance
    if (familyId) {
      // For specific family, we might want rate if we know total members, 
      // but for now let's just count "Present" vs "Total Expected"?
      // Actually user asking for "Area chart... show for past week"
      // If specific family, shows who was there on specific days.
      // "if I select family without date, show area graph of their attendance"
      // Count of people present? Or percentage? 
      // Let's return count of 'present: true'.
      attendance.forEach(record => {
        if (dailyData[record.date] && record.present) {
          dailyData[record.date].count++;
        }
      });
    } else {
      // All families
      // "show area graph of families attendance plotted against the days"
      // Sum of all people present?
      attendance.forEach(record => {
        if (dailyData[record.date] && record.present) {
          dailyData[record.date].count++;
        }
      });
    }

    const result = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Get daily attendance error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getMemberAttendanceStats = async (req, res) => {
  try {
    const { familyId } = req.params;

    // Ranges
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Last Week (Last Mon-Sun)
    const day = today.getDay();
    const lastMonDiff = today.getDate() - day + (day === 0 ? -6 : 1) - 7;
    const lastWeekStart = new Date(today);
    lastWeekStart.setDate(lastMonDiff);
    const lastWeekEnd = new Date(lastWeekStart);
    lastWeekEnd.setDate(lastWeekStart.getDate() + 6);

    const lastWeekStartStr = lastWeekStart.toISOString().split('T')[0];
    const lastWeekEndStr = lastWeekEnd.toISOString().split('T')[0];

    // Last Month (Last 30 days)
    const lastMonthStart = new Date(today);
    lastMonthStart.setDate(lastMonthStart.getDate() - 30);
    const lastMonthStartStr = lastMonthStart.toISOString().split('T')[0];

    const family = await Family.findById(familyId);
    if (!family) {
      return res.status(404).json({ success: false, error: 'Family not found' });
    }

    const children = await Child.find({ familyId: family._id });

    // Build list of all members
    const members = [
      ...family.parents.map(p => ({
        id: p._id || p.name, // Fallback if no ID on subdoc
        name: p.name,
        type: 'PARENT'
      })),
      ...children.map(c => ({
        id: c._id,
        name: c.name,
        type: 'CHILD'
      }))
    ];

    const results = await Promise.all(members.map(async (member) => {
      // Last Week
      const weekAttendance = await Attendance.find({
        memberId: member.id,
        date: { $gte: lastWeekStartStr, $lte: lastWeekEndStr }
      });
      const weekPresent = weekAttendance.filter(a => a.present).length;
      // Ideally we should know how many "service days" there were. 
      // Assuming 1 service per day? Or checking distinct dates in global attendance?
      // Let's assume denominator is 7 for "weekly" or better, distinct dates where ANY attendance exists.
      // But simplifying: Count of present / Count of Total Records found for this member?
      // If they are absent, a record should exist (present: false).
      // So percentage = present / total_records * 100.
      const weekTotal = weekAttendance.length;
      const weekRate = weekTotal > 0 ? Math.round((weekPresent / weekTotal) * 100) : 0;

      // Last Month
      const monthAttendance = await Attendance.find({
        memberId: member.id,
        date: { $gte: lastMonthStartStr } // up to today?
      });
      const monthPresent = monthAttendance.filter(a => a.present).length;
      const monthTotal = monthAttendance.length;
      const monthRate = monthTotal > 0 ? Math.round((monthPresent / monthTotal) * 100) : 0;

      return {
        ...member,
        attendance: {
          lastWeek: weekRate,
          lastMonth: monthRate
        }
      };
    }));

    res.json({ success: true, data: results });

  } catch (error) {
    console.error('Get member stats error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getMetricsOverview = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate Last Week (Mon-Sun)
    const day = today.getDay();
    const lastMonDiff = today.getDate() - day + (day === 0 ? -6 : 1) - 7;
    const lastWeekStart = new Date(today);
    lastWeekStart.setDate(lastMonDiff);
    const lastWeekEnd = new Date(lastWeekStart);
    lastWeekEnd.setDate(lastWeekStart.getDate() + 6);

    const startStr = lastWeekStart.toISOString().split('T')[0];
    const endStr = lastWeekEnd.toISOString().split('T')[0];

    const attendance = await Attendance.find({
      date: { $gte: startStr, $lte: endStr }
    });

    // 1. Weekly High Attendance Day
    const dayCounts = {};
    attendance.forEach(a => {
      if (a.present) {
        dayCounts[a.date] = (dayCounts[a.date] || 0) + 1;
      }
    });

    let highDay = { date: '', count: 0 };
    Object.entries(dayCounts).forEach(([date, count]) => {
      if (count > highDay.count) {
        highDay = { date, count };
      }
    });

    // 2. Best Family Attendance (Last Week)
    const familyStats = {};
    const families = await Family.find({ isActive: true });

    // Initialize stats for all active families
    families.forEach(f => {
      familyStats[f._id] = {
        name: f.familyName,
        total: 0,
        present: 0,
        id: f._id
      };
    });

    attendance.forEach(a => {
      if (familyStats[a.familyId]) {
        familyStats[a.familyId].total++;
        if (a.present) familyStats[a.familyId].present++;
      }
    });

    let bestFamily = { name: 'N/A', rate: 0 };
    Object.values(familyStats).forEach(stat => {
      const rate = stat.total > 0 ? (stat.present / stat.total) * 100 : 0;
      if (rate > bestFamily.rate) {
        bestFamily = { name: stat.name, rate };
      }
    });

    // 3. Attendance Upload Metrics (Missing Uploads)
    const missingUploads = [];

    // Generate array of expected dates
    const expectedDates = [];
    const curr = new Date(lastWeekStart);
    while (curr <= lastWeekEnd) {
      expectedDates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }

    // Check each family for missing dates
    const existingFamilyDates = new Set();
    attendance.forEach(a => {
      existingFamilyDates.add(`${a.familyId.toString()}_${a.date}`);
    });

    families.forEach(f => {
      const missingDates = expectedDates.filter(date => !existingFamilyDates.has(`${f._id.toString()}_${date}`));
      if (missingDates.length > 0) {
        missingUploads.push({
          familyName: f.familyName,
          missingDates
        });
      }
    });

    res.json({
      success: true,
      data: {
        weeklyHighDay: {
          ...highDay,
          dayOfWeek: highDay.date ? new Date(highDay.date).toLocaleDateString('en-US', { weekday: 'long' }) : 'N/A'
        },
        bestFamily: {
          ...bestFamily,
          rate: Math.round(bestFamily.rate)
        },
        missingUploads
      }
    });

  } catch (error) {
    console.error('Get metrics overview error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
