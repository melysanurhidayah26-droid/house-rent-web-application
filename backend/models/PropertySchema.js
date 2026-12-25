const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    propertyId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
    },
    ownerContact: {
      type: String,
      required: [true, 'Nomor kontak pemilik wajib diisi'],
      trim: true,
    },
    propertyType: {
      type: String,
      enum: ['Hunian', 'Komersial'],
      required: true,
    },
    propertyAdType: {
      type: String,
      enum: ['Sewa', 'Jual'],
      required: true,
    },
    propertyAddress: {
      type: String,
      required: [true, 'Alamat properti wajib diisi'],
      trim: true,
    },
    propertyAmt: {
      type: Number,
      required: [true, 'Harga properti wajib diisi'],
      min: 1,
    },
    propertyImage: {
      type: String,
      required: true,
    },
    additionalInfo: {
      type: String,
      default: '',
      trim: true,
    },
    isAvailable: {
      type: String,
      enum: ['Tersedia', 'Tidak Tersedia'],
      default: 'Tersedia',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);
