import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    logo: {
        type: String,
    },
    tournament: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament',
        required: true,
    },
    group: {
        type: String, // 'A', 'B', etc.
    },
    stats: {
        played: { type: Number, default: 0 },
        won: { type: Number, default: 0 },
        drawn: { type: Number, default: 0 },
        lost: { type: Number, default: 0 },
        goalsFor: { type: Number, default: 0 },
        goalsAgainst: { type: Number, default: 0 },
        goalDifference: { type: Number, default: 0 },
        points: { type: Number, default: 0 },
    },
    players: [{
        name: { type: String, required: true },
        number: { type: Number },
        position: { type: String }
    }]
}, {
    timestamps: true,
});

const Team = mongoose.model('Team', teamSchema);

export default Team;
