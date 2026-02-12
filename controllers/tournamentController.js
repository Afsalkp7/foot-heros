import Tournament from '../models/Tournament.js';
import Team from '../models/Team.js';
import Standing from '../models/Standing.js';

// @desc    Create a tournament
// @route   POST /api/tournaments
// @access  Private
// @access  Private
const createTournament = async (req, res) => {
    try {
        console.log('Create Tournament Request Body:', req.body);
        console.log('Create Tournament File:', req.file);
        console.log('Create Tournament User:', req.user?._id);

        let { name, startDate, type, description, location, settings, coordinates } = req.body;
        const logo = req.file ? `/${req.file.path.replace(/\\/g, '/')}` : '';

        if (!name || !startDate || !type) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Parse JSON strings from FormData
        try {
            if (typeof settings === 'string') settings = JSON.parse(settings);
        } catch (e) {
            settings = {};
        }

        try {
            if (typeof coordinates === 'string') coordinates = JSON.parse(coordinates);
        } catch (e) {
            coordinates = {};
        }

        // Validation for Hybrid Format
        if (type === 'Group+Knockout') {
            if (!settings || !settings.qualifiersCount) {
                return res.status(400).json({ message: 'Qualifiers count is required for Group + Knockout format.' });
            }
        }

        const tournament = await Tournament.create({
            organizer: req.user._id,
            name,
            startDate,
            type,
            logo,
            description,
            location,
            coordinates: coordinates || {},
            settings: settings || {}
        });

        res.status(201).json(tournament);
    } catch (error) {
        console.error('Create Tournament Error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all tournaments
// @route   GET /api/tournaments
// @access  Private
const getTournaments = async (req, res) => {
    try {
        const tournaments = await Tournament.find({ organizer: req.user._id }).sort({ createdAt: -1 });
        res.json(tournaments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single tournament
// @route   GET /api/tournaments/:id
// @access  Private
const getTournament = async (req, res) => {
    try {
        const tournament = await Tournament.findById(req.params.id);

        if (!tournament) {
            return res.status(404).json({ message: 'Tournament not found' });
        }

        res.json(tournament);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update tournament
// @route   PUT /api/tournaments/:id
// @access  Private
const updateTournament = async (req, res) => {
    try {
        const tournament = await Tournament.findById(req.params.id);

        if (!tournament) {
            return res.status(404).json({ message: 'Tournament not found' });
        }

        if (tournament.organizer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { name, startDate, type, status, settings } = req.body;

        if (name) tournament.name = name;
        if (startDate) tournament.startDate = startDate;
        if (type) tournament.type = type;
        if (status) tournament.status = status;
        if (settings) tournament.settings = { ...tournament.settings, ...settings };
        if (req.file) {
            tournament.logo = `/${req.file.path.replace(/\\/g, '/')}`;
        }

        const updatedTournament = await tournament.save();
        res.json(updatedTournament);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete tournament
// @route   DELETE /api/tournaments/:id
// @access  Private
const deleteTournament = async (req, res) => {
    try {
        const tournament = await Tournament.findById(req.params.id);

        if (!tournament) {
            return res.status(404).json({ message: 'Tournament not found' });
        }

        if (tournament.organizer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Cleanup associated data
        await Team.deleteMany({ tournament: tournament._id });
        await Standing.deleteMany({ tournament: tournament._id });

        await tournament.deleteOne();
        res.json({ message: 'Tournament removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update team groups
// @route   POST /api/tournaments/:id/groups/update
// @access  Private
const updateGroups = async (req, res) => {
    try {
        const { assignments } = req.body;
        const tournamentId = req.params.id;

        if (!assignments || !Array.isArray(assignments)) {
            return res.status(400).json({ message: 'Invalid data' });
        }

        const teamBulkOps = [];
        const standingBulkOps = [];

        for (const a of assignments) {
            const { teamId, group } = a;
            if (teamId) {
                // Update Team
                teamBulkOps.push({
                    updateOne: {
                        filter: { _id: teamId },
                        update: { group: group }
                    }
                });

                // Update Standing
                standingBulkOps.push({
                    updateOne: {
                        filter: { team: teamId, tournament: tournamentId },
                        update: { group: group }
                    }
                });
            }
        }

        if (teamBulkOps.length > 0) await Team.bulkWrite(teamBulkOps);
        if (standingBulkOps.length > 0) await Standing.bulkWrite(standingBulkOps);

        res.json({ message: 'Groups updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export {
    createTournament,
    getTournaments,
    getTournament,
    updateTournament,
    deleteTournament,
    updateGroups
};
