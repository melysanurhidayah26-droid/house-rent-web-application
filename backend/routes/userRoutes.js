const express = require('express');
const {
  registerController,
  loginController,
  forgotPasswordController,
  getAllPropertiesController,
  createBookingController,
  getMyBookingsController,
} = require('../controllers/userController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', registerController);
router.post('/login', loginController);
router.post('/forgotpassword', forgotPasswordController);
router.get('/getallproperties', getAllPropertiesController);
router.post(
  '/bookinghandle',
  authenticateToken,
  authorizeRoles('penyewa'),
  createBookingController
);
router.get(
  '/getallbookings',
  authenticateToken,
  authorizeRoles('penyewa'),
  getMyBookingsController
);

module.exports = router;
