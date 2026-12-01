//תרגיל2 
//מגישים - סתיו יקר ודניאל ברששת

const express = require('express');
const path = require('path')
const app = express();
const fs = require('fs');
const req = require('./req')
const port = 3000;

app.use(req);


//מידל של אדמין
const Admin = (req, res, next) => {
  if (req.query.user !== 'admin') {
    return res.status(403).send('Access Denied');
  }
  next();
};

//דף בית לכולם
app.get('/', (req, res) => {
  res.send('ברוכים הבאים לדף הבית');
});

//דף האדמין אחרי הבדיקה של המידל
app.get('/admin',Admin, (req, res) => {
  res.send('ברוכים הבאים לדף הניהול');
});

//דף ראשי ציבורי ללא סינון משתמש
app.get('/public', (req, res) => {
  res.send('זהו דף ציבורי');
});

app.listen(port, () => {
console.log(`The application is running on port ${port}`);
});

