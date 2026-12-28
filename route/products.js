//מגישים: סתיו יקר ודניאל ברששת

const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const dbSingleton = require('../dbSingleton');
const session = require('express-session');

const db = dbSingleton.getConnection();

//תרגיל 2
//קבלת רשימת המוצרים הקיימים.
router.get('/list', async (req, res) => {
    const query = 'SELECT * FROM products';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error cant find products:', err);
            return res.status(500).send('Error on server.');
        }
        res.json(results);
    });
});


module.exports = router;