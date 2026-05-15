const mysql = require("mysql2/promise");
const fs = require("fs").promises;
const path = require("path");
require("dotenv").config();

async function setupDatabase() {
    let connection;

    try {
        console.log("🔄 Connecting to MySQL...");

        // Connect to MySQL without specifying database
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || "localhost",
            user: process.env.DB_USER || "root",
            password: process.env.DB_PASSWORD || "",
            multipleStatements: true,
        });

        console.log("✅ Connected to MySQL");

        // Read and execute schema.sql
        console.log("🔄 Creating database and tables...");
        const schemaSQL = await fs.readFile(
            path.join(__dirname, "schema.sql"),
            "utf8"
        );
        await connection.query(schemaSQL);
        console.log("✅ Database and tables created successfully");

        // Read and execute seed.sql
        console.log("🔄 Inserting seed data...");
        const seedSQL = await fs.readFile(
            path.join(__dirname, "seed.sql"),
            "utf8"
        );
        await connection.query(seedSQL);
        console.log("✅ Seed data inserted successfully");

        console.log("\n🎉 Database setup completed successfully!");
        console.log("\n📊 Test Credentials:");
        console.log("━".repeat(50));
        console.log("Tutor:   tutor1@example.com   / password123");
        console.log("Mentor:  mentor1@example.com  / password123");
        console.log("Student: student1@example.com / password123");
        console.log("━".repeat(50));
        console.log("\n💡 You can now start the backend server with: npm run dev");
    } catch (error) {
        console.error("❌ Error setting up database:", error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

setupDatabase();
