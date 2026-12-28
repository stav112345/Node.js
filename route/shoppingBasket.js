//מגישים: סתיו יקר ודניאל ברששת

const express = require('express');
const router = express.Router();
const dbSingleton = require('../dbSingleton');

const db = dbSingleton.getConnection();

// תרגיל 3
//הצגת רשימת המוצרים הנמצאים בסל הקניות של המשתמש. עבור כל מוצר יש להציג את שם המוצר, מחיר ליחידה,
//כמות בסל ומחיר כולל עבור הכמות שנבחרה .

router.get('/list', async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'user is NOT logged in' });
    }

    const basket = req.session.basket || [];
    const formattedBasket = basket.map(item => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        totalPrice: item.price * item.quantity
    }));

    res.json(formattedBasket);
});

// תרגיל 4
//יש להתחשב בכמות המוצרים הקיימת במלאי ובכמות של אותו מוצר שכבר נמצאת בסל הקניות.
router.post('/add', (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'user is NOT logged in' });
        }

        const { productId, quantity } = req.body;
        const parsedProductId = Number(productId);
        const parsedQuantity = Number(quantity);

        if (!Number.isInteger(parsedProductId) || parsedProductId <= 0 ||
            !Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({ message: 'Invalid productId or quantity. Must be positive integers.' });
        }

        const query = 'SELECT id, name, price, stock FROM products WHERE id = ?';
        db.query(query, [parsedProductId], (err, results) => {
            if (err) {
                console.error('Error querying product:', err);
                return res.status(500).json({ message: 'Error on server.' });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: 'Product not found.' });
            }

            const product = results[0];

            if (!req.session.basket) {
                req.session.basket = [];
            }

            const existingItem = req.session.basket.find(item => item.productId === product.id);
            const currentQtyInBasket = existingItem ? existingItem.quantity : 0;
            const totalRequestedQty = currentQtyInBasket + parsedQuantity;

            if (totalRequestedQty > product.stock) {
                return res.status(400).json({
                    message: `Not enough stock. Available: ${product.stock}, already in basket: ${currentQtyInBasket}.`
                });
            }

            if (existingItem) {
                existingItem.quantity = totalRequestedQty;
            } else {
                req.session.basket.push({
                    productId: product.id,
                    name: product.name,
                    price: Number(product.price),
                    quantity: parsedQuantity
                });
            }

            return res.status(200).json({
                message: 'Product added to basket successfully.',
                basket: req.session.basket
            });
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

// תרגיל 5
//שינוי כמות של מוצר הנמצא בסל הקניות בהתאם לכמות הקיימת במלאי .
router.put('/update', (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'user is NOT logged in' });
        }

        const { productId, quantity } = req.body;
        const parsedProductId = Number(productId);
        const parsedQuantity = Number(quantity);

        if (!Number.isInteger(parsedProductId) || parsedProductId <= 0 ||
            !Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
            return res.status(400).json({ message: 'Invalid productId or quantity. Must be positive integers.' });
        }

        if (!req.session.basket || req.session.basket.length === 0) {
            return res.status(404).json({ message: 'Basket is empty.' });
        }

        const existingItem = req.session.basket.find(item => item.productId === parsedProductId);
        if (!existingItem) {
            return res.status(404).json({ message: 'Product not found in basket.' });
        }

        const query = 'SELECT stock FROM products WHERE id = ?';
        db.query(query, [parsedProductId], (err, results) => {
            if (err) {
                console.error('Error querying product:', err);
                return res.status(500).json({ message: 'Error on server.' });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: 'Product not found.' });
            }

            const stock = results[0].stock;

            if (parsedQuantity > stock) {
                return res.status(400).json({
                    message: `Not enough stock. Available: ${stock}.`
                });
            }

            existingItem.quantity = parsedQuantity;

            return res.status(200).json({
                message: 'Product quantity updated successfully.',
                basket: req.session.basket
            });
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

// תרגיל 6
//מחיקת מוצר מסל הקניות של המשתמש.
router.delete('/remove/:productId', (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'user is NOT logged in' });
        }

        const parsedProductId = Number(req.params.productId);

        if (!Number.isInteger(parsedProductId) || parsedProductId <= 0) {
            return res.status(400).json({ message: 'Invalid productId. Must be a positive integer.' });
        }

        if (!req.session.basket || req.session.basket.length === 0) {
            return res.status(404).json({ message: 'Basket is empty.' });
        }

        const itemIndex = req.session.basket.findIndex(item => item.productId === parsedProductId);

        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Product not found in basket.' });
        }

        req.session.basket.splice(itemIndex, 1);

        return res.status(200).json({
            message: 'Product removed from basket successfully.',
            basket: req.session.basket
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

// תרגיל 7
//חישוב המחיר הכולל של המוצרים הנמצאים בסל הקניות. מחירי המוצרים יתקבלו מהטבלה המתאימה.
router.get('/total', (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'user is NOT logged in' });
        }

        const basket = req.session.basket || [];

        if (basket.length === 0) {
            return res.status(200).json({ totalAmount: 0 });
        }

        const productIds = basket.map(item => item.productId);
        const placeholders = productIds.map(() => '?').join(',');
        const query = `SELECT id, price FROM products WHERE id IN (${placeholders})`;

        db.query(query, productIds, (err, results) => {
            if (err) {
                console.error('Error querying product prices:', err);
                return res.status(500).json({ message: 'Error on server.' });
            }

            let totalAmount = 0;

            basket.forEach(item => {
                const productFromDb = results.find(p => p.id === item.productId);
                if (productFromDb) {
                    totalAmount += Number(productFromDb.price) * item.quantity;
                }
            });

            return res.status(200).json({
                totalAmount: Number(totalAmount.toFixed(2))
            });
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

// תרגיל 8
//חישוב סכום הקנייה לאחר הנחה של .10% פעולה זו מותרת למשתמשים מסוג VIP בלבד. חובה להשתמש ב-
//Middleware לבדיקת הרשאות.
//middleware  - מפה
const requireVip = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({ message: 'user is NOT logged in' });
    }

    if (req.session.user.role !== 'vip') {
        return res.status(403).json({ message: 'Access denied. VIP users only.' });
    }

    next();
};
//עד לפה

router.get('/discount', requireVip, (req, res) => {
    try {
        const basket = req.session.basket || [];

        if (basket.length === 0) {
            return res.status(200).json({
                originalTotal: 0,
                discount: 0,
                finalTotal: 0
            });
        }

        const productIds = basket.map(item => item.productId);
        const placeholders = productIds.map(() => '?').join(',');
        const query = `SELECT id, price FROM products WHERE id IN (${placeholders})`;

        db.query(query, productIds, (err, results) => {
            if (err) {
                console.error('Error querying product prices:', err);
                return res.status(500).json({ message: 'Error on server.' });
            }

            let originalTotal = 0;

            basket.forEach(item => {
                const productFromDb = results.find(p => p.id === item.productId);
                if (productFromDb) {
                    originalTotal += Number(productFromDb.price) * item.quantity;
                }
            });

            const discount = originalTotal * 0.1;
            const finalTotal = originalTotal - discount;

            return res.status(200).json({
                originalTotal: Number(originalTotal.toFixed(2)),
                discount: Number(discount.toFixed(2)),
                finalTotal: Number(finalTotal.toFixed(2))
            });
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

// תרגיל 9
//מחיקת כל המוצרים מסל הקניות של המשתמש, ללא יציאה מהמערכת.
router.delete('/clear', (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ message: 'user is NOT logged in' });
        }

        req.session.basket = [];

        return res.status(200).json({
            message: 'Basket cleared successfully.',
            basket: req.session.basket
        });
    } catch (error) {
        console.error('Unexpected error:', error);
        return res.status(500).json({ message: 'Internal server error.' });
    }
});

module.exports = router;