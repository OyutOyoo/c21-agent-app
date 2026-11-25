import mongoose from 'mongoose';

const dealSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    stage: {
      type: String,
      enum: ['offer', 'negotiation', 'contract', 'closed_won', 'closed_lost'],
      default: 'offer',
    },
    amount: { type: Number, required: true, min: 0 },
    commissionRate: { type: Number, default: 3, min: 0, max: 100 }, // percent
    closedAt: Date,
    notes: { type: String, trim: true },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

dealSchema.virtual('commission').get(function commission() {
  return Math.round((this.amount * (this.commissionRate || 0)) / 100);
});

dealSchema.pre('save', function setClosedAt() {
  if (this.isModified('stage') && this.stage.startsWith('closed_') && !this.closedAt) {
    this.closedAt = new Date();
  }
});

export default mongoose.model('Deal', dealSchema);
