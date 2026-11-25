import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  { text: { type: String, required: true }, author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } },
  { timestamps: true }
);

const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    type: { type: String, enum: ['buyer', 'seller', 'tenant', 'landlord'], default: 'buyer' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'qualified', 'negotiating', 'won', 'lost'],
      default: 'new',
    },
    source: { type: String, trim: true }, // facebook, referral, walk-in ...
    budgetMin: Number,
    budgetMax: Number,
    preferences: { type: String, trim: true },
    notes: [noteSchema],
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Client', clientSchema);
