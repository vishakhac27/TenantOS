
import mongoose from 'mongoose';

const MASTER_DB = process.env.MASTER_DB || 'tenantos_master';

async function connectMasterDb() {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: MASTER_DB,
    serverSelectionTimeoutMS: 30000,
  });

  console.log(`Connected to the master database: ${MASTER_DB}`);
}

export default connectMasterDb;
