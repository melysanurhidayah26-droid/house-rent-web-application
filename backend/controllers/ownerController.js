const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

function makePropertyId() {
  return `PRP-${Math.floor(1000 + Math.random() * 9000)}${Date.now()
    .toString()
    .slice(-3)}`;
}

async function addPropertyController(req, res) {
  try {
    if (!req.user.granted) {
      return res.status(403).json({
        success: false,
        message:
          'Akun Pemilik Anda sedang menunggu persetujuan Admin sebelum dapat menambahkan properti baru.',
      });
    }

    const propertyType = ['Hunian', 'Komersial'].includes(req.body.propertyType)
      ? req.body.propertyType
      : 'Hunian';
    const propertyAdType = ['Sewa', 'Jual'].includes(req.body.propertyAdType)
      ? req.body.propertyAdType
      : 'Sewa';
    const propertyAddress =
      typeof req.body.propertyAddress === 'string'
        ? req.body.propertyAddress.trim()
        : '';
    const ownerContact =
      typeof req.body.ownerContact === 'string'
        ? req.body.ownerContact.trim()
        : '';
    const propertyAmt = Number(req.body.propertyAmt);
    const additionalInfo =
      typeof req.body.additionalInfo === 'string'
        ? req.body.additionalInfo.trim()
        : '';

    const uploadedPath = req.file ? `/uploads/${req.file.filename}` : null;
    const propertyImage =
      uploadedPath ||
      (typeof req.body.propertyImage === 'string'
        ? req.body.propertyImage.trim()
        : '');

    if (
      !propertyAddress ||
      !ownerContact ||
      !Number.isFinite(propertyAmt) ||
      propertyAmt <= 0 ||
      !propertyImage
    ) {
      return res.status(400).json({
        success: false,
        message: 'Alamat, kontak, harga valid, dan foto properti wajib diisi.',
      });
    }

    const property = await Property.create({
      propertyId: makePropertyId(),
      ownerId: req.user.userId,
      ownerName: req.user.name,
      ownerContact,
      propertyType,
      propertyAdType,
      propertyAddress,
      propertyAmt: Math.round(propertyAmt),
      propertyImage,
      additionalInfo,
      isAvailable: 'Tersedia',
    });

    return res.status(201).json({
      success: true,
      message: 'Properti baru berhasil ditambahkan.',
      data: property,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal menambahkan properti.',
    });
  }
}

async function getOwnerPropertiesController(req, res) {
  try {
    const properties = await Property.find({ ownerId: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: properties });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat properti Anda.',
    });
  }
}

async function updateOwnerPropertyController(req, res) {
  try {
    const propertyId = String(req.params.propertyId || '').trim();
    const property = await Property.findOne({ propertyId });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Properti tidak ditemukan.',
      });
    }
    if (property.ownerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak berwenang mengubah properti ini.',
      });
    }

    if (['Hunian', 'Komersial'].includes(req.body.propertyType)) {
      property.propertyType = req.body.propertyType;
    }
    if (['Sewa', 'Jual'].includes(req.body.propertyAdType)) {
      property.propertyAdType = req.body.propertyAdType;
    }
    if (
      typeof req.body.propertyAddress === 'string' &&
      req.body.propertyAddress.trim()
    ) {
      property.propertyAddress = req.body.propertyAddress.trim();
    }
    if (
      typeof req.body.ownerContact === 'string' &&
      req.body.ownerContact.trim()
    ) {
      property.ownerContact = req.body.ownerContact.trim();
    }
    if (req.body.propertyAmt !== undefined) {
      const amt = Number(req.body.propertyAmt);
      if (Number.isFinite(amt) && amt > 0) {
        property.propertyAmt = Math.round(amt);
      }
    }
    if (typeof req.body.additionalInfo === 'string') {
      property.additionalInfo = req.body.additionalInfo.trim();
    }
    if (['Tersedia', 'Tidak Tersedia'].includes(req.body.isAvailable)) {
      property.isAvailable = req.body.isAvailable;
    }
    if (req.file) {
      property.propertyImage = `/uploads/${req.file.filename}`;
    }

    await property.save();

    return res.status(200).json({
      success: true,
      message: 'Data properti berhasil diperbarui.',
      data: property,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui properti.',
    });
  }
}

async function deleteOwnerPropertyController(req, res) {
  try {
    const propertyId = String(req.params.propertyId || '').trim();
    const property = await Property.findOne({ propertyId });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Properti tidak ditemukan.',
      });
    }
    if (property.ownerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak berwenang menghapus properti ini.',
      });
    }

    await Property.deleteOne({ propertyId });
    await Booking.deleteMany({ propertyId });

    return res.status(200).json({
      success: true,
      message: 'Properti berhasil dihapus.',
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus properti.',
    });
  }
}

async function getOwnerBookingsController(req, res) {
  try {
    const bookings = await Booking.find({ ownerId: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: bookings });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memuat daftar pemesanan.',
    });
  }
}

async function handleBookingStatusController(req, res) {
  try {
    const bookingId = String(req.params.bookingId || '').trim();
    const nextStatus = req.body.bookingStatus;

    if (!['menunggu', 'dipesan'].includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status pemesanan tidak valid.',
      });
    }

    const booking = await Booking.findOne({ bookingId });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Pemesanan tidak ditemukan.',
      });
    }
    if (booking.ownerId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak berwenang memperbarui pemesanan ini.',
      });
    }

    booking.bookingStatus = nextStatus;
    await booking.save();

    await Property.updateOne(
      { propertyId: booking.propertyId },
      {
        $set: {
          isAvailable: nextStatus === 'dipesan' ? 'Tidak Tersedia' : 'Tersedia',
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Status pemesanan berhasil diperbarui.',
      data: booking,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Gagal memperbarui status pemesanan.',
    });
  }
}

module.exports = {
  addPropertyController,
  getOwnerPropertiesController,
  updateOwnerPropertyController,
  deleteOwnerPropertyController,
  getOwnerBookingsController,
  handleBookingStatusController,
};
