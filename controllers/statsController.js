import Match from '../models/Match.js';
import Team from '../models/Team.js';

// @desc    Get top scorers for a tournament
// @route   GET /api/stats/:tournamentId/top-scorers
// @access  Public
const getTopScorers = async (req, res) => {
    const { tournamentId } = req.params;

    try {
        const topScorers = await Match.aggregate([
            { $match: { tournament: tournamentId, status: 'Completed' } },
            { $unwind: '$events' },
            { $match: { 'events.type': 'Goal' } },
            {
                $group: {
                    _id: { player: '$events.player', team: '$events.team' },
                    goals: { $sum: 1 }
                }
            },
            { $sort: { goals: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'teams',
                    localField: '_id.team',
                    foreignField: '_id',
                    as: 'teamDetails'
                }
            },
            { $unwind: '$teamDetails' },
            {
                $project: {
                    player: '$_id.player',
                    team: '$teamDetails.name',
                    teamLogo: '$teamDetails.logo',
                    goals: 1
                }
            }
        ]);

        res.json(topScorers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get detailed team stats and form
// @route   GET /api/stats/team/:teamId
// @access  Public
const getTeamDetails = async (req, res) => {
    const { teamId } = req.params;

    try {
        const team = await Team.findById(teamId).populate('tournament', 'name');
        if (!team) return res.status(404).json({ message: 'Team not found' });

        // Find all matches involving this team
        const matches = await Match.find({
            $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
            status: 'Completed' // Only completed for form guide
        })
            .sort({ startTime: -1 }) // Latest first
            .populate('homeTeam', 'name logo')
            .populate('awayTeam', 'name logo');

        // Calculate Form (Last 5)
        const form = matches.slice(0, 5).map(m => {
            const isHome = m.homeTeam._id.toString() === teamId;
            const myScore = isHome ? m.homeScore : m.awayScore;
            const oppScore = isHome ? m.awayScore : m.homeScore;

            if (myScore > oppScore) return 'W';
            if (myScore < oppScore) return 'L';
            return 'D';
        }).reverse(); // Display left-to-right as Oldest->Newest usually? Or Newest->Oldest. User asked for Form Guide. Typically W W L D W (Left is recent).

        // Upcoming Matches
        const upcoming = await Match.find({
            $or: [{ homeTeam: teamId }, { awayTeam: teamId }],
            status: { $ne: 'Completed' }
        })
            .sort({ startTime: 1 })
            .limit(3)
            .populate('homeTeam', 'name logo')
            .populate('awayTeam', 'name logo');

        res.json({
            team,
            form,
            history: matches,
            upcoming
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export { getTopScorers, getTeamDetails };
