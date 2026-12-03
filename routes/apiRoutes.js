import express from 'express';
import { getPaginatedResource, getSingleResourceById } from '../config/db.js';

const router = express.Router();

const ALLOWED_RESOURCES = ['posts', 'products', 'users', 'recipes'];

// Root API status endpoint
router.get('/', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Welcome to DummyJSON Clone REST API',
    endpoints: {
      posts: '/api/posts',
      products: '/api/products',
      users: '/api/users',
      recipes: '/api/recipes'
    }
  });
});

// Dynamic paginated GET endpoint for /api/:resource (posts, products, users, recipes)
router.get('/:resource', async (req, res, next) => {
  const { resource } = req.params;
  if (!ALLOWED_RESOURCES.includes(resource)) {
    return next();
  }

  try {
    const { limit = 10, skip = 0, q = '' } = req.query;
    const data = await getPaginatedResource(resource, { limit, skip, search: q });
    return res.status(200).json(data);
  } catch (error) {
    console.error(`Error fetching ${resource}:`, error);
    return res.status(500).json({ message: `Internal Server Error while fetching ${resource}` });
  }
});

// Dynamic single-item GET endpoint for /api/:resource/:id
router.get('/:resource/:id', async (req, res, next) => {
  const { resource, id } = req.params;
  if (!ALLOWED_RESOURCES.includes(resource)) {
    return next();
  }

  try {
    const singularName = resource.slice(0, -1); // post, product, user, recipe
    const item = await getSingleResourceById(resource, id);

    if (!item) {
      return res.status(404).json({
        message: `${singularName.charAt(0).toUpperCase() + singularName.slice(1)} with id '${id}' not found`
      });
    }

    return res.status(200).json(item);
  } catch (error) {
    console.error(`Error fetching ${resource} by ID:`, error);
    return res.status(500).json({ message: `Internal Server Error while fetching ${resource}` });
  }
});

export default router;
