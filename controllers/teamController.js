import Team from '../models/Team.js';
import Tournament from '../models/Tournament.js';

// @desc    Get all teams for a tournament
// @route   GET /api/tournaments/:id/teams
// @access  Private
const getTeams = async (req, res) => {
    try {
        const teams = await Team.find({ tournament: req.params.id }).sort({ 'stats.points': -1, 'stats.goalDifference': -1 });
        res.json(teams);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add a team to a tournament
// @route   POST /api/tournaments/:id/teams
// @access  Private
const addTeam = async (req, res) => {
    try {
        const { name, group, players } = req.body;
        const logo = req.file ? `/${req.file.path.replace(/\\/g, '/')}` : '';

        const tournament = await Tournament.findById(req.params.id);

        if (!tournament) {
            return res.status(404).json({ message: 'Tournament not found' });
        }

        if (tournament.organizer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const team = await Team.create({
            name,
            logo,
            group,
            players: JSON.parse(players || '[]'),
            tournament: req.params.id
        });

        res.status(201).json(team);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single team
// @route   GET /api/teams/:id
// @access  Private
const getTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id).populate('tournament');
        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }
        res.json(team);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update team
// @route   PUT /api/teams/:id
// @access  Private
const updateTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id);

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        const tournament = await Tournament.findById(team.tournament);
        if (tournament.organizer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { name, group, players } = req.body;

        team.name = name || team.name;
        team.group = group || team.group;
        if (players) team.players = JSON.parse(players);
        if (req.file) {
            team.logo = `/${req.file.path.replace(/\\/g, '/')}`;
        }

        const updatedTeam = await team.save();
        res.json(updatedTeam);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete team
// @route   DELETE /api/teams/:id
// @access  Private
const deleteTeam = async (req, res) => {
    try {
        const team = await Team.findById(req.params.id);

        if (!team) {
            return res.status(404).json({ message: 'Team not found' });
        }

        const tournament = await Tournament.findById(team.tournament);
        if (tournament.organizer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await team.deleteOne();
        res.json({ message: 'Team removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export {
    getTeams,
    addTeam,
    getTeam,
    updateTeam,
    deleteTeam
};
