import express from 'express';
import { register, login } from '../controllers/authController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.post('/register', asyncHandler(register));
router.post('/login', asyncHandler(login));
router.get('/github', (req, res) => res.status(501).json({ error: 'OAuth not implemented yet' }));

export default router;
