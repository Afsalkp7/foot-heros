import express from 'express';
import { getStandings, updateStandingsGroups } from '../controllers/standingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/:tournamentId', getStandings);
router.put('/:tournamentId/groups', protect, updateStandingsGroups);

export default router;
