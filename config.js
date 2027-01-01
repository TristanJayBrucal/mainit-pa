// The Firebase project that holds the open leaderboard. These values are public by design; firestore.rules is what protects the data.
// While FIREBASE is null the game works as usual, without the shared board.
const FIREBASE = null;
// Where challenge messages and score cards send people.
const HOME = location.origin.startsWith('http') ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://tristanjaybrucal.github.io/mainit-pa/';
