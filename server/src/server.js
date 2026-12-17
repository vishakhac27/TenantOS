import 'dotenv/config'; 
import app from './app.js';
import connectMasterDb from './config/db.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectMasterDb();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  }
}

startServer();