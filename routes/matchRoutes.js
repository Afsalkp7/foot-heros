import express from 'express';
import {
    generateFixtures,
    getFixtures,
    updateScore,
    updateFixture,
    reorderMatches,
    clearFixtures,
    advanceToKnockout,
    getMatchById,
    updateMatchStats,
    addMatchEvent,
    deleteMatchEvent,
    startMatch,
    pauseMatch,
    endMatch
} from '../controllers/matchController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.delete('/:tournamentId', protect, clearFixtures);
router.patch('/reorder', protect, reorderMatches);
router.post('/:tournamentId/generate', protect, generateFixtures);
router.post('/:tournamentId/advance', protect, advanceToKnockout);

router.get('/:tournamentId', getFixtures);
router.get('/detail/:id', getMatchById); // Public
router.patch('/:matchId/score', protect, updateScore);
router.patch('/:id', protect, updateFixture);
router.put('/:id/stats', protect, updateMatchStats);
router.post('/:id/events', protect, addMatchEvent);
router.delete('/:id/events/:eventId', protect, deleteMatchEvent);

// Match Engine Routes
router.put('/:id/start', protect, startMatch);
router.put('/:id/pause', protect, pauseMatch);
router.put('/:id/end', protect, endMatch);

export default router;
