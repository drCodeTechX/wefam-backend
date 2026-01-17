import Family from '../models/Family.js';
import Child from '../models/Child.js';

export const getMyFamily = async (req, res) => {
  try {
    const family = await Family.findById(req.familyId).select('-passwordHash');
    res.json({ success: true, data: family });
  } catch (error) {
    console.error('Get family error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const getMyChildren = async (req, res) => {
  try {
    const children = await Child.find({ familyId: req.familyId });
    res.json({ success: true, data: children });
  } catch (error) {
    console.error('Get children error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const addChild = async (req, res) => {
  try {
    const family = await Family.findById(req.familyId);

    if (!family.canEditChildren) {
      return res.status(403).json({ success: false, error: 'Not authorized to add children' });
    }

    const { name, phone, course, level } = req.body;

    if (!name || !phone || !course || !level) {
      return res.status(400).json({ success: false, error: 'All fields required' });
    }

    const child = new Child({
      familyId: req.familyId,
      name,
      phone,
      course,
      level,
      approved: false
    });

    await child.save();
    res.status(201).json({ success: true, data: child });
  } catch (error) {
    console.error('Add child error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const updateChild = async (req, res) => {
  try {
    const family = await Family.findById(req.familyId);

    if (!family.canEditChildren) {
      return res.status(403).json({ success: false, error: 'Not authorized to edit children' });
    }

    const { childId } = req.params;
    const { name, phone, course, level } = req.body;

    const child = await Child.findOne({ _id: childId, familyId: req.familyId });

    if (!child) {
      return res.status(404).json({ success: false, error: 'Child not found' });
    }

    if (name) child.name = name;
    if (phone) child.phone = phone;
    if (course) child.course = course;
    if (level) child.level = level;
    child.approved = false;

    await child.save();
    res.json({ success: true, data: child });
  } catch (error) {
    console.error('Update child error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};

export const deleteChild = async (req, res) => {
  try {
    const family = await Family.findById(req.familyId);

    if (!family.canEditChildren) {
      return res.status(403).json({ success: false, error: 'Not authorized to delete children' });
    }

    const { childId } = req.params;

    const child = await Child.findOneAndDelete({ _id: childId, familyId: req.familyId });

    if (!child) {
      return res.status(404).json({ success: false, error: 'Child not found' });
    }

    res.json({ success: true, data: { message: 'Child deleted successfully' } });
  } catch (error) {
    console.error('Delete child error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
};
