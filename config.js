// The Firebase project that holds the open leaderboard. These values are public by design; firestore.rules is what protects the data.
// Set FIREBASE to null to play without the shared board.
const FIREBASE = { apiKey: 'AIzaSyDcr03w22P_Poz1CRBGKCRDKE8yVUfQe-Q', projectId: 'mainit-pa' };
// Where challenge messages and score cards send people.
const HOME = location.origin.startsWith('http') ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://tristanjaybrucal.github.io/mainit-pa/';
