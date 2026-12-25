const express = require('express');
const {
  getAllUsersController,
  handleOwnerGrantController,
  getAdminPropertiesController,
  deleteAdminPropertyController,
  getAdminBookingsController,
} = require('../controllers/adminController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authenticateToken, authorizeRoles('admin'));

router.get('/getallusers', getAllUsersController);
router.patch('/handlestatus/:userId', handleOwnerGrantController);
router.get('/getallproperties', getAdminPropertiesController);
router.delete('/deleteproperty/:propertyId', deleteAdminPropertyController);
router.get('/getallbookings', getAdminBookingsController);

module.exports = router;
