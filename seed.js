const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import models
const User = require('./models/User');
const Product = require('./models/Product');

// Sample data
const sampleUsers = [
    {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        name: 'John Doe',
        email: 'customer@example.com',
        password: 'password123',
        role: 'user'
    }
];

const sampleProducts = [
    {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.',
        price: 199.99,
        originalPrice: 249.99,
        images: [
            { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', alt: 'Wireless Headphones' }
        ],
        category: 'electronics',
        brand: 'TechSound',
        stock: 50,
        features: [
            'Active Noise Cancellation',
            '30-hour battery life',
            'Quick charge (5 min = 3 hours)',
            'Premium sound quality',
            'Comfortable over-ear design'
        ],
        tags: ['wireless', 'bluetooth', 'headphones', 'noise-cancellation']
    },
    {
        name: 'Smart Fitness Watch',
        description: 'Advanced fitness tracking watch with heart rate monitor, GPS, and water resistance. Track your workouts and health metrics.',
        price: 299.99,
        originalPrice: 349.99,
        images: [
            { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', alt: 'Smart Watch' }
        ],
        category: 'electronics',
        brand: 'FitTech',
        stock: 30,
        features: [
            'Heart rate monitoring',
            'GPS tracking',
            'Water resistant (50m)',
            '7-day battery life',
            'Sleep tracking',
            'Workout detection'
        ],
        tags: ['fitness', 'smartwatch', 'health', 'tracking']
    },
    {
        name: 'Premium Cotton T-Shirt',
        description: 'Soft and comfortable 100% organic cotton t-shirt. Available in multiple colors and sizes. Perfect for everyday wear.',
        price: 29.99,
        originalPrice: 39.99,
        images: [
            { url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', alt: 'Cotton T-Shirt' }
        ],
        category: 'clothing',
        brand: 'EcoWear',
        stock: 100,
        features: [
            '100% organic cotton',
            'Pre-shrunk fabric',
            'Machine washable',
            'Available in 5 colors',
            'Sizes S-XXL'
        ],
        tags: ['cotton', 'organic', 't-shirt', 'casual']
    },
    {
        name: 'Programming Fundamentals Book',
        description: 'Comprehensive guide to programming fundamentals. Perfect for beginners and intermediate developers. Covers multiple programming languages.',
        price: 49.99,
        originalPrice: 59.99,
        images: [
            { url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500', alt: 'Programming Book' }
        ],
        category: 'books',
        brand: 'TechBooks',
        stock: 75,
        features: [
            '500+ pages of content',
            'Multiple programming languages',
            'Practical examples',
            'Exercises and projects',
            'Digital resources included'
        ],
        tags: ['programming', 'education', 'computer-science', 'learning']
    },
    {
        name: 'Smart Home Security Camera',
        description: 'HD security camera with night vision, motion detection, and mobile app control. Keep your home safe with 24/7 monitoring.',
        price: 149.99,
        originalPrice: 199.99,
        images: [
            { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500', alt: 'Security Camera' }
        ],
        category: 'electronics',
        brand: 'SecureHome',
        stock: 25,
        features: [
            '1080p HD recording',
            'Night vision up to 30ft',
            'Motion detection alerts',
            'Mobile app control',
            'Cloud storage available',
            'Weather resistant'
        ],
        tags: ['security', 'camera', 'smart-home', 'monitoring']
    },
    {
        name: 'Ergonomic Office Chair',
        description: 'Comfortable ergonomic office chair with lumbar support and adjustable height. Perfect for long work sessions.',
        price: 399.99,
        originalPrice: 499.99,
        images: [
            { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', alt: 'Office Chair' }
        ],
        category: 'home',
        brand: 'ComfortSeat',
        stock: 15,
        features: [
            'Lumbar support',
            'Adjustable height',
            '360-degree swivel',
            'Breathable mesh back',
            '5-year warranty',
            'Easy assembly'
        ],
        tags: ['office', 'chair', 'ergonomic', 'comfort']
    }
];

async function seedDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        console.log('Cleared existing data');

        // Create users
        console.log('Creating users...');
        for (const userData of sampleUsers) {
            const user = new User(userData);
            await user.save();
            console.log(`Created user: ${user.email}`);
        }

        // Get admin user for product creation
        const adminUser = await User.findOne({ role: 'admin' });

        // Create products
        console.log('Creating products...');
        for (const productData of sampleProducts) {
            const product = new Product({
                ...productData,
                createdBy: adminUser._id
            });
            await product.save();
            console.log(`Created product: ${product.name}`);
        }

        console.log('\n✅ Database seeded successfully!');
        console.log('\nSample accounts created:');
        console.log('Admin: admin@example.com / admin123');
        console.log('Customer: customer@example.com / password123');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed');
    }
}

// Run the seed function
seedDatabase();
