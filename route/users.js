//מגישים: סתיו יקר ודניאל ברששת

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const dbSingleton = require('../dbSingleton');
const session = require('express-session');

const db = dbSingleton.getConnection();

// תרגיל 1
//בדיקת פרטי המשתמש מול DB תוך שימוש ב- bcrypt. לאחר כניסה מוצלחת יש לשמור ב - Session את פרטי
//הזיהוי של המשתמש ואת סוג המשתמש.
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    // Find user in database
    const query = 'SELECT * FROM users WHERE username = ?';
    db.query(query, [username], async (err, results) => {
        if (err) {
            console.error('Error querying user:', err);
            return res.status(500).send('Error on server.');
        }

        if (results.length === 0) {
            return res.status(400).send('Invalid username or password.');
        }

        const user = results[0];

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).send('Invalid username or password.');
        }

        // Save user data to session
        req.session.user = {
            id: user.id,
            username: user.username,
            role: user.role
        };
        res.send('You have successfully logged in.');
    });
});

// תרגיל 10
//לאחר יציאה מהמערכת המשתמש לא יוכל לבצע פעולות הדורשות כניסה למערכת
router.post('/logout', (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'user is NOT logged in' });
        }

        req.session.destroy((err) => {
            if (err) {
                console.error('Error destroying session:', err);
                return res.status(500).json({ message: 'Error logging out.' });
            }

            res.clearCookie('connect.sid');
            return res.status(200).json({ message: 'You have successfully logged out.' });
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;