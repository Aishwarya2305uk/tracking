require("dotenv").config({ override: true });

const { Client } = require("pg");

const database = process.env.DATABASE;
const baseConfig = {
    user: process.env.USER_DB,
    password: process.env.PASSWORD,
    host: process.env.HOST,
    port: Number(process.env.PORT_DB),
};

const studentsTableSql = `
    CREATE TABLE IF NOT EXISTS students (
        studentid SERIAL PRIMARY KEY,
        fullname TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        course TEXT NOT NULL,
        semester INT NOT NULL,
        age INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
`;

const quoteIdentifier = (identifier) => `"${identifier.replace(/"/g, '""')}"`;

const setupStudentDb = async () => {
    if (!database) {
        throw new Error("DATABASE is not configured in .env");
    }

    const postgresClient = new Client({
        ...baseConfig,
        database: "postgres",
    });

    await postgresClient.connect();
    const existingDatabase = await postgresClient.query(
        "select 1 from pg_database where datname=$1",
        [database]
    );

    if (existingDatabase.rows.length === 0) {
        await postgresClient.query(`CREATE DATABASE ${quoteIdentifier(database)}`);
    }

    await postgresClient.end();

    const appClient = new Client({
        ...baseConfig,
        database,
    });

    await appClient.connect();
    await appClient.query(studentsTableSql);
    await appClient.end();

    console.log(`Database "${database}" and "students" table are ready.`);
};

setupStudentDb().catch((err) => {
    console.error(err.message);
    process.exit(1);
});
