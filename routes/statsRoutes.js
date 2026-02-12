import express from 'express';
import { getTopScorers, getTeamDetails } from '../controllers/statsController.js';

const router = express.Router();

router.get('/:tournamentId/top-scorers', getTopScorers);
router.get('/team/:teamId', getTeamDetails);

export default router;
