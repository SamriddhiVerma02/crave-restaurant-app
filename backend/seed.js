require('dotenv').config();

const mongoose = require('mongoose');
const MenuItem = require('./src/models/MenuItem');

const menuItems = [
  {
    name: 'Creamy Truffle Pasta',
    category: 'Pasta',
    description: 'Creamy pasta finished with aromatic truffle and Parmesan.',
    price: 349,
    imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900',
    rating: 4.9,
    isVegetarian: true,
    ingredients: ['Pasta', 'Cream', 'Truffle', 'Parmesan'],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Classic Margherita',
    category: 'Pizza',
    description: 'A wood-fired pizza topped with tomato, mozzarella and fresh basil.',
    price: 299,
    imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900',
    rating: 4.8,
    isVegetarian: true,
    ingredients: ['Pizza dough', 'Tomato', 'Mozzarella', 'Basil'],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Chocolate Dessert',
    category: 'Desserts',
    description: 'A rich chocolate dessert with a soft, indulgent centre.',
    price: 199,
    imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=900',
    rating: 4.7,
    isVegetarian: true,
    ingredients: ['Chocolate', 'Cream', 'Butter', 'Sugar'],
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Smoky Paneer Pizza',
    category: 'Pizza',
    description: 'A smoky paneer pizza with peppers, onions and tangy tomato sauce.',
    price: 399,
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900',
    rating: 4.6,
    isVegetarian: true,
    ingredients: ['Pizza dough', 'Paneer', 'Capsicum', 'Onion', 'Tomato sauce'],
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Herb Grilled Chicken',
    category: 'Mains',
    description: 'Tender chicken grilled with herbs and served with seasonal vegetables.',
    price: 449,
    imageUrl: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=900',
    rating: 4.8,
    isVegetarian: false,
    ingredients: ['Chicken', 'Herbs', 'Olive oil', 'Seasonal vegetables'],
    isAvailable: true,
    isFeatured: true,
  },
];

const seedMenu = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  for (const item of menuItems) {
    await MenuItem.updateOne(
      { name: item.name },
      { $set: item },
      { upsert: true }
    );
  }

  console.log(`Seed complete: ${menuItems.length} menu items checked`);
};

seedMenu()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
