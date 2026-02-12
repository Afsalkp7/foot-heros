import Standing from '../models/Standing.js';

// @desc    Get standings for a tournament
// @route   GET /api/standings/:tournamentId
// @access  Public
const getStandings = async (req, res) => {
    const { tournamentId } = req.params;

    try {
        // We can use aggregation to calculate goal difference on the fly if not stored,
        // but since we are just sorting, we can do it in JS or use aggregate.
        // Let's use aggregate to be efficient and precise with sorting.

        // Note: Mongoose 'ObjectId' casting might be needed if using raw aggregate with strings.
        // But usually mongoose handles it if we pass the ID.
        // However, to keep it simple and consistent with other controllers, let's try standard find first.
        // But standard find doesn't sort by virtuals easily.
        // The user requirement: Sort by Points (Desc), Goal Diff (Desc), Goals For (Desc).
        // Goal Diff is (goalsFor - goalsAgainst).

        // Let's use aggregation.

        const standings = await Standing.aggregate([
            {
                $match: {
                    tournament: new (await import('mongoose')).default.Types.ObjectId(tournamentId)
                }
            },
            {
                $addFields: {
                    goalDifference: { $subtract: ['$goalsFor', '$goalsAgainst'] }
                }
            },
            {
                $sort: {
                    points: -1,
                    goalDifference: -1,
                    goalsFor: -1
                }
            },
            {
                $lookup: {
                    from: 'teams', // Collection name is usually lowercase plural of model name
                    localField: 'team',
                    foreignField: '_id',
                    as: 'teamDetails'
                }
            },
            {
                $unwind: '$teamDetails'
            },
            {
                $project: {
                    _id: 1,
                    played: 1,
                    won: 1,
                    drawn: 1,
                    lost: 1,
                    goalsFor: 1,
                    goalsAgainst: 1,
                    points: 1,
                    goalDifference: 1,
                    group: 1,
                    team: {
                        _id: '$teamDetails._id',
                        name: '$teamDetails.name',
                        logo: '$teamDetails.logo'
                    }
                }
            }
        ]);

        res.json(standings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update standings groups
// @route   PUT /api/standings/:tournamentId/groups
// @access  Private
const updateStandingsGroups = async (req, res) => {
    const { tournamentId } = req.params;
    const { groupAssignments } = req.body; // Array of { teamId, group }

    if (!groupAssignments || !Array.isArray(groupAssignments)) {
        return res.status(400).json({ message: 'Invalid group assignments data' });
    }

    try {
        const updates = groupAssignments.map(({ teamId, group }) => {
            return Standing.updateOne(
                { tournament: tournamentId, team: teamId },
                { $set: { group } }
            );
        });

        await Promise.all(updates);

        res.json({ message: 'Groups updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

export { getStandings, updateStandingsGroups };
