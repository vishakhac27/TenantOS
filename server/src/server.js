import "dotenv/config";
import app from "./app.js";
import connectMasterDb from "./config/db.js";
import Tenant from "./models/master/Tenant.js";
console.log(
    "JWT secret loaded in server:",
    Boolean(process.env.JWT_ACCESS_SECRET)
);

const PORT = process.env.PORT || 5000;

connectMasterDb()
    .then(() => Tenant.init()) // it will create the unique index on subdomain and dbName
    .then(() => app.listen(process.env.PORT || 5000, () => console.log(`Server running on port ${PORT}`)))
    .catch((err) => {
        console.error("Database connection failed : ", err.message);
        process.exit(1);
    });