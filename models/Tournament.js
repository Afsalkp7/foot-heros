import mongoose from 'mongoose';

const tournamentSchema = new mongoose.Schema({
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    location: {
        type: String, // Formatted Address
    },
    coordinates: {
        lat: { type: Number },
        lng: { type: Number }
    },
    logo: {
        type: String,
    },
    startDate: {
        type: Date,
        required: true,
    },
    type: {
        type: String,
        enum: ['League', 'Knockout', 'Group+Knockout'],
        required: true,
    },
    status: {
        type: String,
        enum: ['Draft', 'Active', 'Completed'],
        default: 'Draft',
    },
    settings: {
        matchesPerPair: { type: Number, default: 1 }, // 1 or 2
        knockoutQualifiers: { type: Number, default: 0 }, // Auto-calc or manual
        allowBestThirds: { type: Boolean, default: false },
        tieBreakers: { type: [String], default: ['points', 'goalDifference', 'goalsFor', 'headToHead'] },
        matchDuration: { type: Number, default: 90 },
        teamSize: { type: Number, default: 11 },
        pointsPerWin: { type: Number, default: 3 },
        pointsPerDraw: { type: Number, default: 1 },
        qualifiersCount: { type: Number, default: null } // Number of teams advancing (e.g., 4, 8, 16)
    }
}, {
    timestamps: true,
});

const Tournament = mongoose.model('Tournament', tournamentSchema);

export default Tournament;
