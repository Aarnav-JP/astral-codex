import mongoose from 'mongoose';

const TagSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tag name is required'],
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: [50, 'Tag name cannot exceed 50 characters'],
  },
  color: {
    type: String,
    default: '#00f0ff',
  },
}, {
  timestamps: true,
});

export default mongoose.models.Tag || mongoose.model('Tag', TagSchema);
