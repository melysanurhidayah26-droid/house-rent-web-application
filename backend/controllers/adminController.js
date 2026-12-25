const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

async function getAllUsersController(req, res) {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: users });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar pengguna.',
    });
  }
}

async function handleOwnerGrantController(req, res) {
  try {
    const userId = String(req.params.userId || '').trim();
    const granted = Boolean(req.body.granted);

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }
    if (user.type !== 'pemilik') {
      return res.status(400).json({
        success: false,
        message: 'Izin hanya berlaku untuk pengguna dengan peran Pemilik.',
      });
    }

    user.granted = granted;
    await user.save();

    return res.status(200).json({
      success: true,
      message: granted
        ? 'Izin Pemilik Properti berhasil diberikan.'
        : 'Izin Pemilik Properti telah dicabut.',
      data: {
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
      message: 'Gagal memperbarui izin pengguna.',
    });
  }
}

async function getAdminPropertiesController(req, res) {
  try {
    const properties = await Property.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: properties });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar properti.',
    });
  }
}

async function deleteAdminPropertyController(req, res) {
  try {
    const propertyId = String(req.params.propertyId || '').trim();
    const deleted = await Property.findOneAndDelete({ propertyId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Properti tidak ditemukan.',
      });
    }
    await Booking.deleteMany({ propertyId });

    return res.status(200).json({
      success: true,
      message: 'Properti berhasil dihapus oleh Admin.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus properti.',
    });
  }
}

async function getAdminBookingsController(req, res) {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, data: bookings });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat semua pemesanan.',
    });
  }
}

module.exports = {
  getAllUsersController,
  handleOwnerGrantController,
  getAdminPropertiesController,
  deleteAdminPropertyController,
  getAdminBookingsController,
};
