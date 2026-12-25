require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const connectDatabase = require('./config/connect');
const userRoutes = require('./routes/userRoutes');
const createOwnerRouter = require('./routes/ownerRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 8000;
const ALLOWED_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';

const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)
      ? ext
      : '.jpg';
    const uniqueName = `prop-${Date.now()}-${crypto
      .randomBytes(6)
      .toString('hex')}${safeExt}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error('Format gambar harus JPG, PNG, atau WEBP.'));
    }
    cb(null, true);
  },
});

app.use(
  cors({
    origin: ALLOWED_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'RentEase API' });
});

app.use('/api/user', userRoutes);
app.use('/api/owner', createOwnerRouter(upload));
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError || err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Terjadi kesalahan pada unggahan berkas.',
    });
  }
  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server.',
  });
});

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Server RentEase berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Gagal menjalankan server RentEase:', error.message);
    process.exit(1);
  }
}

startServer();
