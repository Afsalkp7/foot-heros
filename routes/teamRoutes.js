import express from 'express';
import {
    getTeam,
    updateTeam,
    deleteTeam
} from '../controllers/teamController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/:id')
    .get(protect, getTeam)
    .put(protect, upload.single('logo'), updateTeam)
    .delete(protect, deleteTeam);

export default router;
