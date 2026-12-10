const path = require('path');

// Resolve modules from the server's node_modules so tests share
// the same mongoose instance as the app.
const serverDir = path.resolve(__dirname, '../server');
const serverModules = path.join(serverDir, 'node_modules');

require(path.join(serverModules, 'dotenv')).config({
  path: path.join(serverDir, '.env'),
  quiet: true,
});

const mongoose = require(path.join(serverModules, 'mongoose'));

process.env.JWT_SECRET = 'test-secret-key-that-is-long-enough-to-pass-validation';
process.env.NODE_ENV = 'test';

beforeAll(async () => {
  let testUri = process.env.MONGODB_URI;
  if (!testUri) throw new Error('MONGODB_URI is not set in server/.env');

  // Swap database name to caresync_test so the demo data is untouched
  testUri = testUri.replace(/(mongodb(?:\+srv)?:\/\/[^/]+)(\/[^?]*)?/, '$1/caresync_test');
  await mongoose.connect(testUri);
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});