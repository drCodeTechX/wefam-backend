import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  familyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Family',
    required: true
  },
  memberType: {
    type: String,
    required: true,
    enum: ['PARENT', 'CHILD']
  },
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  date: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/
  },
  present: {
    type: Boolean,
    required: true
  }
}, {
  timestamps: true
});

attendanceSchema.index({ memberId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ familyId: 1, date: 1 });
attendanceSchema.index({ date: 1 });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
