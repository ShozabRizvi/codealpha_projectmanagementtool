import express from 'express';
import { getProjects, createProject, getProjectById, deleteProject } from '../controllers/projectController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

router.get('/workspace/:workspaceId', asyncHandler(getProjects));
router.post('/workspace/:workspaceId', asyncHandler(createProject));
router.get('/:id', asyncHandler(getProjectById));
router.delete('/:id', asyncHandler(deleteProject));

export default router;
