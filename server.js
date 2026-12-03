
// Import Tools
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const crypto = require('crypto');

app.use(express.json());
app.use(express.static('.'));

// Connect to the database
const db = new sqlite3.Database('./project.db');

// Create the database tables
db.serialize(() => {

    db.run(`CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY,
        accessCode TEXT,
        timestamp TEXT,
        question TEXT,
        a TEXT,
        b TEXT,
        c TEXT,
        d TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY,
        name TEXT,
        questionCount INTEGER,
        questionsCorrect INTEGER,
        percentage INTEGER
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS videos (
        accessCode TEXT PRIMARY KEY,
        videoURL TEXT,
        passwordSalt TEXT,
        passwordHash TEXT
    )`);

    // Add password columns to older databases
    db.run(`ALTER TABLE videos ADD COLUMN passwordSalt TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column name')) {
            console.log(err.message);
        }
    });

    db.run(`ALTER TABLE videos ADD COLUMN passwordHash TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column name')) {
            console.log(err.message);
        }
    });

});

// Check if the teacher entered the correct password
function verifyTeacherPassword(accessCode, password, callback) {

    db.get(
        `SELECT passwordSalt, passwordHash FROM videos WHERE accessCode = ?`,
        [accessCode],
        (err, row) => {

            if (err || !row || !row.passwordSalt || !row.passwordHash) {
                return callback(false);
            }

            const enteredHash = crypto.scryptSync(
                password,
                row.passwordSalt,
                64
            );

            const savedHash = Buffer.from(row.passwordHash, 'hex');

            const correctPassword =
                enteredHash.length === savedHash.length &&
                crypto.timingSafeEqual(enteredHash, savedHash);

            callback(correctPassword);
        }
    );
}

// Get all questions for a specific access code
app.get('/questions/getQuiz/:accessCode', (req, res) => {

    const accessCode = req.params.accessCode;

    db.all(
        `SELECT * FROM questions WHERE accessCode = ?`,
        [accessCode],
        (err, rows) => {

            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json(rows);
        }
    );
});

// Add a question (teachers must enter their password)
app.post('/questions/add', (req, res) => {

    const {
        accessCode,
        password,
        timestamp,
        question,
        a,
        b,
        c,
        d
    } = req.body;

    if (!accessCode || !password) {
        return res.status(400).json({
            error: "Access code and teacher password are required."
        });
    }

    verifyTeacherPassword(accessCode, password, (correct) => {

        if (!correct) {
            return res.status(401).json({
                error: "Incorrect teacher password."
            });
        }

        db.run(
            `INSERT INTO questions
            (accessCode, timestamp, question, a, b, c, d)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [accessCode, timestamp, question, a, b, c, d],
            function (err) {

                if (err) {
                    return res.status(500).json({ error: err.message });
                }

                res.json({ id: this.lastID });
            }
        );

    });
});

// Create a video and save the teacher password
app.post('/videos/create', (req, res) => {

    const { videoUrl, password } = req.body;

    if (!videoUrl || !password) {
        return res.status(400).json({
            error: "Video URL and teacher password are required."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            error: "Password must be at least 8 characters."
        });
    }

    const accessCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    // Create a random salt and hash the password
    const passwordSalt = crypto.randomBytes(16).toString('hex');

    const passwordHash = crypto.scryptSync(
        password,
        passwordSalt,
        64
    ).toString('hex');

    db.run(
        `INSERT INTO videos
        (accessCode, videoURL, passwordSalt, passwordHash)
        VALUES (?, ?, ?, ?)`,
        [accessCode, videoUrl, passwordSalt, passwordHash],
        function (err) {

            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.json({ accessCode: accessCode });
        }
    );

});

// Verify a teacher before allowing access to the editing page
app.post('/videos/verify-teacher', (req, res) => {

    const { accessCode, password } = req.body;

    if (!accessCode || !password) {
        return res.status(400).json({
            error: "Access code and password are required."
        });
    }

    verifyTeacherPassword(accessCode, password, (correct) => {

        if (!correct) {
            return res.status(401).json({
                error: "Incorrect access code or password."
            });
        }

        res.json({ success: true });
    });

});

// Get a video using its access code (students can still use this)
app.get('/videos/:accessCode', (req, res) => {

    const accessCode = req.params.accessCode;

    db.get(
        `SELECT videoURL FROM videos WHERE accessCode = ?`,
        [accessCode],
        (err, row) => {

            if (err) {
                return res.status(500).json({ error: err.message });
            }

            if (!row) {
                return res.status(404).json({
                    error: "Video not found."
                });
            }

            res.json({ videoUrl: row.videoURL });
        }
    );

});

// Start the server
app.listen(3000, () => {
    console.log("Server listening at http://localhost:3000");
});
