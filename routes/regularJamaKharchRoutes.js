const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const regularJamaKharchController = require('../controllers/regularJamaKharchController');

// Silver routes
router.post('/silver', authenticate, regularJamaKharchController.createSilverTransaction);
router.get('/silver', authenticate, regularJamaKharchController.getSilverTransactions);
router.get('/silver/analysis', authenticate, regularJamaKharchController.getSilverAnalysis);
router.get('/silver/pdf', authenticate, regularJamaKharchController.downloadSilverPDF);
router.put('/silver/:id', authenticate, regularJamaKharchController.updateSilverTransaction);
router.delete('/silver/:id', authenticate, regularJamaKharchController.deleteSilverTransaction);

// Cash routes
router.post('/cash', authenticate, regularJamaKharchController.createCashTransaction);
router.get('/cash', authenticate, regularJamaKharchController.getCashTransactions);
router.get('/cash/analysis', authenticate, regularJamaKharchController.getCashAnalysis);
router.get('/cash/pdf', authenticate, regularJamaKharchController.downloadCashPDF);
router.put('/cash/:id', authenticate, regularJamaKharchController.updateCashTransaction);
router.delete('/cash/:id', authenticate, regularJamaKharchController.deleteCashTransaction);

module.exports = router;
