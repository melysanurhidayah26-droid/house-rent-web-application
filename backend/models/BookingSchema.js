const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    propertyId: {
      type: String,
      required: true,
      index: true,
    },
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: [true, 'Nama penyewa wajib diisi'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Nomor telepon penyewa wajib diisi'],
      trim: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    bookingStatus: {
      type: String,
      enum: ['menunggu', 'dipesan'],
      default: 'menunggu',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
