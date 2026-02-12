import mongoose from 'mongoose';

const standingSchema = new mongoose.Schema({
    tournament: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament',
        required: true,
    },
    team: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true,
    },
    group: {
        type: String, // e.g., 'A', 'B'
    },
    played: {
        type: Number,
        default: 0,
    },
    won: {
        type: Number,
        default: 0,
    },
    drawn: {
        type: Number,
        default: 0,
    },
    lost: {
        type: Number,
        default: 0,
    },
    goalsFor: {
        type: Number,
        default: 0,
    },
    goalsAgainst: {
        type: Number,
        default: 0,
    },
    points: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});

const Standing = mongoose.model('Standing', standingSchema);

export default Standing;
