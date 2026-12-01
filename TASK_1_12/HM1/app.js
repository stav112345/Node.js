//תרגיל 1
//מגישים: סתיו יקר ודניאל ברששת

const express = require('express');
const path = require('path')
const app = express();
const fs = require('fs');
const port = 3001;


const hello1 = (req, res, next) => {
 console.log("hello1");
 next();
};
app.use(hello1);

const hello2 = (req, res, next) => {
 console.log("hello2");
 next();
};
app.use(hello2);

app.get('/users',hello1,hello2, (req, res) => {
  res.send(fs.readFileSync(path.join(__dirname,'h1_1.html'),'Utf8'));
});

app.use(hello1,hello2,(req, res, next) => {
  res.send(fs.readFileSync(path.join(__dirname,'h1_2.html'),'Utf8'));
});

app.listen(port, () => {
console.log(`The application is running on port ${port}`);
});

