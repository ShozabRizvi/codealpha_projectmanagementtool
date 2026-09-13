import express from 'express';
import { getWorkspaces, createWorkspace, getWorkspaceById, deleteWorkspace, inviteToWorkspace } from '../controllers/workspaceController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', asyncHandler(getWorkspaces));
router.post('/', asyncHandler(createWorkspace));
router.get('/:id', asyncHandler(getWorkspaceById));
router.delete('/:id', asyncHandler(deleteWorkspace));
router.post('/invite', asyncHandler(inviteToWorkspace));

export default router;
