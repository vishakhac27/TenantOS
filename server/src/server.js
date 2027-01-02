import 'dotenv/config';
import app from './app.js';
import connectMasterDb from './config/db.js';
import { initMasterModels } from './models/master/index.js';

connectMasterDb()
  .then(initMasterModels) // creates the master collections and their unique indexes
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server running on port 5000')))
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });