import express from 'express';
import { connectToDatabase } from '../config/db.js';
import { seedData } from '../data/seedData.js';

const router = express.Router();

// Home Page (/)
router.get('/', async (req, res) => {
  const { isFallback } = await connectToDatabase();
  const baseUrl = `${req.protocol}://${req.get('host')}`;

  res.render('index', {
    title: 'DummyJSON Clone — Free Fake REST API for Placeholder JSON Data',
    activePage: 'home',
    baseUrl,
    dbConnected: !isFallback,
    stats: {
      products: seedData.products.length,
      users: seedData.users.length,
      posts: seedData.posts.length,
      recipes: seedData.recipes.length
    },
    sampleData: seedData
  });
});

// About Page (/about)
router.get('/about', async (req, res) => {
  const { isFallback } = await connectToDatabase();
  res.render('about', {
    title: 'About — DummyJSON Clone API & Portal',
    activePage: 'about',
    dbConnected: !isFallback
  });
});

// Documentation Page (/docs)
router.get('/docs', async (req, res) => {
  const { isFallback } = await connectToDatabase();
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const selectedResource = req.query.resource || 'products';

  res.render('docs', {
    title: 'Docs — DummyJSON Clone API Documentation',
    activePage: 'docs',
    baseUrl,
    dbConnected: !isFallback,
    selectedResource,
    sampleData: seedData
  });
});

export default router;
