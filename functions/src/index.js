// Firebase Cloud Functions - Smart Homemate
const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

// Import function modules
const { checkExpiryDates } = require('./checkExpiryDates');
const { checkRepurchaseAlerts } = require('./checkRepurchaseAlerts');
const { calculateUsageCycle } = require('./calculateUsageCycle');

// Export functions
exports.checkExpiryDates = checkExpiryDates;
exports.checkRepurchaseAlerts = checkRepurchaseAlerts;
exports.calculateUsageCycle = calculateUsageCycle;
