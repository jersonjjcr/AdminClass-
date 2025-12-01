import mongoose from 'mongoose';

const gradeSchema = new mongoose.Schema({
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignment: {
    type: String,
    required: true,
    trim: true
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  maxScore: {
    type: Number,
    default: 100
  },
  weight: {
    type: Number,
    default: 1,
    min: 0
  },
  feedback: {
    type: String,
    trim: true
  },
  submittedDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

gradeSchema.index({ class: 1, student: 1 });

const Grade = mongoose.model('Grade', gradeSchema);

export default Grade;
