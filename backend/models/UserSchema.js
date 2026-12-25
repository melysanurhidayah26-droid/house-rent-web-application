const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Nama lengkap wajib diisi'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Alamat email wajib diisi'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Kata sandi wajib diisi'],
    },
    type: {
      type: String,
      enum: ['penyewa', 'pemilik', 'admin'],
      default: 'penyewa',
      required: true,
    },
    granted: {
      type: Boolean,
      default: function () {
        return this.type !== 'pemilik';
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
