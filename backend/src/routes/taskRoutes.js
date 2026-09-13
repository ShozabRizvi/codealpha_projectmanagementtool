import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { getTasks, createTask, updateTaskStatus, deleteTask, uploadTaskImage } from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'));
  }
});

const upload = multer({ storage });

const router = express.Router();

router.use(requireAuth);

router.get('/project/:projectId', asyncHandler(getTasks));
router.post('/project/:projectId', asyncHandler(createTask));
router.patch('/:id/status', asyncHandler(updateTaskStatus));
router.post('/:id/upload', upload.single('image'), asyncHandler(uploadTaskImage));
router.delete('/:id', asyncHandler(deleteTask));

export default router;
