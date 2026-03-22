// MongoDB initialization script
// This runs once when the container is first started
db = db.getSiblingDB('ecommerce_db');

db.createUser({
  user: 'admin',
  pwd: 'password',
  roles: [
    {
      role: 'readWrite',
      db: 'ecommerce_db',
    },
  ],
});

// Create initial collections
db.createCollection('users');
db.createCollection('products');
db.createCollection('orders');

print('MongoDB initialized successfully for ecommerce_db');
