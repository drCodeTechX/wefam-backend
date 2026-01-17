import mongoose from 'mongoose';

const parentSchema = new mongoose.Schema({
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
  }
});

const familySchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  familyName: {
    type: String,
    required: true,
    trim: true
  },
  parents: {
    type: [parentSchema],
    validate: {
      validator: function(v) {
        return v.length === 2;
      },
      message: 'A family must have exactly 2 parents'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFirstLogin: {
    type: Boolean,
    default: true
  },
  childrenApproved: {
    type: Boolean,
    default: false
  },
  canEditChildren: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const Family = mongoose.model('Family', familySchema);

export default Family;
