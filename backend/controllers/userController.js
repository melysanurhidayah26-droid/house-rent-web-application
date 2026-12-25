const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');
const { getJwtSecret } = require('../middlewares/authMiddleware');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':');
  if (!salt || !key) return false;
  const keyBuffer = Buffer.from(key, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

function makeId(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}${Date.now()
    .toString()
    .slice(-3)}`;
}

async function registerController(req, res) {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email =
      typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password =
      typeof req.body.password === 'string' ? req.body.password : '';
    const requestedType =
      req.body.type === 'pemilik' ? 'pemilik' : 'penyewa';

    if (!name || !email || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.',
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Alamat email sudah terdaftar.',
      });
    }

    const user = await User.create({
      userId: makeId('USR'),
      name,
      email,
      password: hashPassword(password),
      type: requestedType,
      granted: requestedType !== 'pemilik',
    });

    return res.status(201).json({
      success: true,
      message:
        requestedType === 'pemilik'
          ? 'Pendaftaran Pemilik berhasil. Menunggu persetujuan Admin.'
          : 'Pendaftaran akun berhasil.',
      data: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        type: user.type,
        granted: user.granted,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mendaftarkan pengguna.',
    });
  }
}

async function loginController(req, res) {
  try {
    const email =
      typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password =
      typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kata sandi wajib diisi.',
      });
    }

    const user = await User.findOne({ email });
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({
        success: false,
        message: 'Email atau kata sandi salah.',
      });
    }

    const token = jwt.sign(
      { userId: user.userId, type: user.type },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Berhasil masuk ke RentEase.',
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email,
        type: user.type,
        granted: user.granted,
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memproses login.',
    });
  }
}

async function forgotPasswordController(req, res) {
  try {
    const email =
      typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const newPassword =
      typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

    if (!email || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kata sandi baru minimal 6 karakter wajib diisi.',
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Email tidak ditemukan.',
      });
    }

    user.password = hashPassword(newPassword);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Kata sandi berhasil diperbarui.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui kata sandi.',
    });
  }
}

async function getAllPropertiesController(req, res) {
  try {
    const query = {};
    if (
      typeof req.query.propertyAdType === 'string' &&
      ['Sewa', 'Jual'].includes(req.query.propertyAdType)
    ) {
      query.propertyAdType = req.query.propertyAdType;
    }
    if (
      typeof req.query.propertyType === 'string' &&
      ['Hunian', 'Komersial'].includes(req.query.propertyType)
    ) {
      query.propertyType = req.query.propertyType;
    }

    let properties = await Property.find(query).sort({ createdAt: -1 }).lean();

    if (typeof req.query.searchAddress === 'string' && req.query.searchAddress.trim()) {
      const needle = req.query.searchAddress.trim().toLowerCase();
      properties = properties.filter((item) =>
        item.propertyAddress.toLowerCase().includes(needle)
      );
    }

    return res.status(200).json({
      success: true,
      data: properties,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar properti.',
    });
  }
}

async function createBookingController(req, res) {
  try {
    const propertyId =
      typeof req.body.propertyId === 'string' ? req.body.propertyId.trim() : '';
    const userName =
      typeof req.body.userName === 'string' ? req.body.userName.trim() : '';
    const phone =
      typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
    const notes =
      typeof req.body.notes === 'string' ? req.body.notes.trim() : '';

    if (!propertyId || !userName || !phone) {
      return res.status(400).json({
        success: false,
        message: 'ID Properti, nama penyewa, dan nomor telepon wajib diisi.',
      });
    }

    const property = await Property.findOne({ propertyId });
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Properti tidak ditemukan.',
      });
    }
    if (property.isAvailable !== 'Tersedia') {
      return res.status(400).json({
        success: false,
        message: 'Properti sedang tidak tersedia.',
      });
    }

    const booking = await Booking.create({
      bookingId: makeId('BKG'),
      propertyId: property.propertyId,
      ownerId: property.ownerId,
      userId: req.user.userId,
      userName,
      phone,
      notes,
      bookingStatus: 'menunggu',
    });

    return res.status(201).json({
      success: true,
      message: 'Pengajuan pemesanan berhasil dibuat.',
      data: booking,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal membuat pemesanan.',
    });
  }
}

async function getMyBookingsController(req, res) {
  try {
    const bookings = await Booking.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat pemesanan.',
    });
  }
}

module.exports = {
  registerController,
  loginController,
  forgotPasswordController,
  getAllPropertiesController,
  createBookingController,
  getMyBookingsController,
};
