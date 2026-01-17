import mongoose from 'mongoose';

const childSchema = new mongoose.Schema({
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  course: {
    type: String,
    required: true,
    trim: true
  },
  level: {
    type: String,
    required: true,
    enum: ["4", "5", "6", "7_0", "7_1", "7_2", "8"]
  },
  approved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

childSchema.index({ familyId: 1 });

const Child = mongoose.model('Child', childSchema);

export default Child;
