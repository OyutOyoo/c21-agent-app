import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    listingType: { type: String, enum: ['sale', 'rent'], default: 'sale' },
    propertyType: {
      type: String,
      enum: ['apartment', 'house', 'land', 'office', 'commercial', 'other'],
      default: 'apartment',
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'reserved', 'sold', 'rented', 'withdrawn'],
      default: 'active',
    },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'MNT' },
    area: { type: Number, min: 0 }, // m2
    rooms: { type: Number, min: 0 },
    floor: { type: Number },
    totalFloors: { type: Number },
    yearBuilt: { type: Number },
    address: {
      city: { type: String, default: 'Ulaanbaatar' },
      district: String, // duureg
      khoroo: String,
      street: String,
      building: String,
    },
    images: [{ type: String }],
    features: [{ type: String }],
    owner: {
      name: String,
      phone: String,
    },
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

propertySchema.index({ title: 'text', description: 'text', 'address.street': 'text' });

export default mongoose.model('Property', propertySchema);
