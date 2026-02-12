import express from 'express';
import {
    createTournament,
    getTournaments,
    getTournament,
    updateTournament,
    deleteTournament,
    updateGroups
} from '../controllers/tournamentController.js';
import {
    getTeams,
    addTeam
} from '../controllers/teamController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.route('/')
    .get(protect, getTournaments)
    .post(protect, upload.single('logo'), createTournament);

router.route('/:id')
    .get(protect, getTournament)
    .put(protect, upload.single('logo'), updateTournament)
    .delete(protect, deleteTournament);

// Team Routes nested under Tournament
router.route('/:id/teams')
    .get(protect, getTeams)
    .post(protect, upload.single('logo'), addTeam);

// Groups Update
router.route('/:id/groups/update')
    .post(protect, updateGroups);

export default router;
