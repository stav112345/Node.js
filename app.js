//מגישים: סתיו יקר ודניאל ברששת

const express = require('express');
const app = express();
const userRoutes = require('./route/users');
const ProductRoutes = require('./route/products');
const shoppingBasketRoutes = require('./route/shoppingBasket');
const session = require('express-session');

// תרגיל 11
//יש להגדיר תוקף של 5 דקות ל- Cookie ולבדוק את התנהגות המערכת לאחר סיום התוקף.
app.use(session({
    secret: 'LAB6_secret_key',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 300000 } // For HTTPS use true
}));

app.use(express.json()); 
app.use('/users', userRoutes);
app.use('/products', ProductRoutes);
app.use('/shoppingBasket', shoppingBasketRoutes);

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});