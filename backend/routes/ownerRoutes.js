const express = require('express');
const {
  addPropertyController,
  getOwnerPropertiesController,
  updateOwnerPropertyController,
  deleteOwnerPropertyController,
  getOwnerBookingsController,
  handleBookingStatusController,
} = require('../controllers/ownerController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middlewares/authMiddleware');

function createOwnerRouter(upload) {
  const router = express.Router();

  router.use(authenticateToken, authorizeRoles('pemilik'));

  router.post(
    '/postproperty',
    upload.single('propertyImage'),
    addPropertyController
  );
  router.get('/getallproperties', getOwnerPropertiesController);
  router.patch(
    '/updateproperty/:propertyId',
    upload.single('propertyImage'),
    updateOwnerPropertyController
  );
  router.delete('/deleteproperty/:propertyId', deleteOwnerPropertyController);
  router.get('/getallbookings', getOwnerBookingsController);
  router.patch('/handlebookingstatus/:bookingId', handleBookingStatusController);

  return router;
}

module.exports = createOwnerRouter;
