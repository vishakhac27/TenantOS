import mongoose from "mongoose";

async function connectMasterDb() {
    await mongoose.connect(process.env.MONGO_URI, {
        dbName: process.env.MASTER_DB,
        serverSelectionTimeoutMS: 30000,
    });

    console.log("Connected to the master database...");
}
export default connectMasterDb;