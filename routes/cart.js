const express = require('express');
const { body, validationResult } = require('express-validator');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user._id })
            .populate('items.product', 'name price images stock isActive');

        if (!cart) {
            cart = new Cart({ user: req.user._id, items: [] });
            await cart.save();
        }

        // Filter out inactive products and update cart
        const activeItems = cart.items.filter(item =>
            item.product && item.product.isActive && item.product.stock > 0
        );

        if (activeItems.length !== cart.items.length) {
            cart.items = activeItems;
            await cart.save();
        }

        res.json(cart);
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ message: 'Server error fetching cart' });
    }
});

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Private
router.post('/add', protect, [
    body('productId').isMongoId().withMessage('Valid product ID is required'),
    body('quantity').isInt({ min: 1, max: 99 }).withMessage('Quantity must be between 1 and 99')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { productId, quantity } = req.body;

        // Check if product exists and is active
        const product = await Product.findById(productId);
        if (!product || !product.isActive) {
            return res.status(404).json({ message: 'Product not found or not available' });
        }

        // Check stock availability
        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Only ${product.stock} items available in stock`
            });
        }

        // Get or create cart
        let cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            cart = new Cart({ user: req.user._id, items: [] });
        }

        // Check if item already exists in cart
        const existingItem = cart.items.find(item =>
            item.product.toString() === productId
        );

        if (existingItem) {
            // Check if adding more would exceed stock
            const newQuantity = existingItem.quantity + quantity;
            if (newQuantity > product.stock) {
                return res.status(400).json({
                    message: `Cannot add ${quantity} more items. Only ${product.stock - existingItem.quantity} more available`
                });
            }
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity: quantity,
                price: product.price
            });
        }

        await cart.save();
        await cart.populate('items.product', 'name price images stock isActive');

        res.json({
            message: 'Item added to cart successfully',
            cart: cart
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ message: 'Server error adding item to cart' });
    }
});

// @route   PUT /api/cart/update
// @desc    Update cart item quantity
// @access  Private
router.put('/update', protect, [
    body('productId').isMongoId().withMessage('Valid product ID is required'),
    body('quantity').isInt({ min: 0, max: 99 }).withMessage('Quantity must be between 0 and 99')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { productId, quantity } = req.body;

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        if (quantity === 0) {
            // Remove item from cart
            cart.items = cart.items.filter(item =>
                item.product.toString() !== productId
            );
        } else {
            // Check product stock
            const product = await Product.findById(productId);
            if (!product || !product.isActive) {
                return res.status(404).json({ message: 'Product not found or not available' });
            }

            if (product.stock < quantity) {
                return res.status(400).json({
                    message: `Only ${product.stock} items available in stock`
                });
            }

            // Update quantity
            const item = cart.items.find(item =>
                item.product.toString() === productId
            );

            if (item) {
                item.quantity = quantity;
            } else {
                return res.status(404).json({ message: 'Item not found in cart' });
            }
        }

        await cart.save();
        await cart.populate('items.product', 'name price images stock isActive');

        res.json({
            message: 'Cart updated successfully',
            cart: cart
        });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ message: 'Server error updating cart' });
    }
});

// @route   DELETE /api/cart/remove/:productId
// @desc    Remove item from cart
// @access  Private
router.delete('/remove/:productId', protect, async (req, res) => {
    try {
        const { productId } = req.params;

        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(item =>
            item.product.toString() !== productId
        );

        await cart.save();
        await cart.populate('items.product', 'name price images stock isActive');

        res.json({
            message: 'Item removed from cart successfully',
            cart: cart
        });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({ message: 'Server error removing item from cart' });
    }
});

// @route   DELETE /api/cart/clear
// @desc    Clear entire cart
// @access  Private
router.delete('/clear', protect, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = [];
        cart.totalItems = 0;
        cart.totalPrice = 0;

        await cart.save();

        res.json({
            message: 'Cart cleared successfully',
            cart: cart
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ message: 'Server error clearing cart' });
    }
});

// @route   GET /api/cart/count
// @desc    Get cart item count
// @access  Private
router.get('/count', protect, async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });
        const count = cart ? cart.totalItems : 0;

        res.json({ count });
    } catch (error) {
        console.error('Get cart count error:', error);
        res.status(500).json({ message: 'Server error getting cart count' });
    }
});

module.exports = router;
