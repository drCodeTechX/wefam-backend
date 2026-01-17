import Course from '../models/Course.js';

export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, data: courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch courses' });
  }
};

export const createCourse = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Course name is required' });
    }

    const existingCourse = await Course.findOne({ name: name.trim().toUpperCase() });
    if (existingCourse) {
      return res.status(400).json({ success: false, error: 'Course already exists' });
    }

    const course = new Course({
      name: name.trim().toUpperCase(),
      description: description?.trim() || ''
    });

    await course.save();
    res.status(201).json({ success: true, data: course });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ success: false, error: 'Failed to create course' });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    if (name !== undefined) course.name = name.trim().toUpperCase();
    if (description !== undefined) course.description = description.trim();
    if (isActive !== undefined) course.isActive = isActive;

    await course.save();
    res.json({ success: true, data: course });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ success: false, error: 'Failed to update course' });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByIdAndDelete(id);
    if (!course) {
      return res.status(404).json({ success: false, error: 'Course not found' });
    }

    res.json({ success: true, data: { message: 'Course deleted successfully' } });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete course' });
  }
};

export const initializeDefaultCourses = async () => {
  try {
    const defaultCourses = ['ODETE', 'ODEE', 'ODEBE', 'PWOGE'];

    for (const courseName of defaultCourses) {
      const exists = await Course.findOne({ name: courseName });
      if (!exists) {
        await Course.create({ name: courseName });
        console.log(`Default course created: ${courseName}`);
      }
    }
  } catch (error) {
    console.error('Initialize default courses error:', error);
  }
};
