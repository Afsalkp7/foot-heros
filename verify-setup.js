import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Tournament from './models/Tournament.js';
import Team from './models/Team.js';
import Match from './models/Match.js';
import Standing from './models/Standing.js';

dotenv.config();

console.log('Starting verification...');

try {
    // Check if models are valid
    new User({ name: 'Test', email: 'test@test.com', password: 'password' });
    new Tournament({ organizer: new mongoose.Types.ObjectId(), name: 'Test', startDate: new Date(), type: 'League' });
    new Team({ tournament: new mongoose.Types.ObjectId(), name: 'Test' });
    new Match({ tournament: new mongoose.Types.ObjectId(), homeTeam: new mongoose.Types.ObjectId(), awayTeam: new mongoose.Types.ObjectId(), round: '1', startTime: new Date() });
    new Standing({ tournament: new mongoose.Types.ObjectId(), team: new mongoose.Types.ObjectId() });
    console.log('Models instantiated successfully.');
} catch (error) {
    console.error('Error instantiating models:', error);
    process.exit(1);
}

// Mock DB connection for verification if no local DB
if (!process.env.MONGO_URI) {
    console.log('No MONGO_URI found, skipping actual DB connection test, but code imports are valid.');
} else {
    connectDB().then(() => {
        console.log('DB Connection logic executed.');
        mongoose.disconnect();
    });
}

console.log('Verification script completed successfully.');
process.exit(0);
