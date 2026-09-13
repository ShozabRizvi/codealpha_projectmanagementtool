import express from 'express';
import { globalSearch } from '../controllers/searchController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', asyncHandler(globalSearch));

export default router;
