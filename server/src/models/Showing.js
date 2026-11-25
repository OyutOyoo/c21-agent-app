import mongoose from 'mongoose';

const showingSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scheduledAt: { type: Date, required: true, index: true },
    durationMin: { type: Number, default: 30 },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled', 'no_show'], default: 'scheduled' },
    feedback: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('Showing', showingSchema);
