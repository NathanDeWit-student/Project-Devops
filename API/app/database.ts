import mysql, { type Connection, type ConnectionOptions, type FieldPacket, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import initialexamens from "./examens.json" with { type: "json" };
import type { examen } from "./types";
import dotenv from 'dotenv'

dotenv.config()

const access: ConnectionOptions = {
    host: "db-api",
    user: "root",
    password: process.env.MYSQL_ROOT_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    allowPublicKeyRetrieval: true
}
let databaseConnection: Connection;

export async function getexamens(): Promise<examen[]> {
    const [rows]: [RowDataPacket[], FieldPacket[]] = await databaseConnection.execute(
        "SELECT id, olod, datum, beschrijving FROM examen ORDER BY id"
    );
    return rows as examen[];
}

export async function seedDatabase(): Promise<void> {
    await databaseConnection.execute(`
        CREATE TABLE IF NOT EXISTS examen (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            olod VARCHAR(100) NOT NULL,
            datum VARCHAR(100) NOT NULL,
            beschrijving VARCHAR(255)
        )
    `);

    const examens: examen[] = await getexamens();
    if (examens.length === 0) {
        for (const examen of initialexamens) {
            await databaseConnection.execute(
                "INSERT INTO examen (id, olod, datum, beschrijving) VALUES (?, ?, ?, ?)",
                [examen.id, examen.olod, examen.datum, examen.beschrijving]
            );
        }
        console.log("Database gevuld met de startgegevens.");
    }
}

async function exit(): Promise<void> {
    try {
        await databaseConnection.end();
        console.log("Disconnected from database");
    } catch (error: unknown) {
        console.error(error);
        process.exit(1);
    }
    process.exit(0);
}

async function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function connect(): Promise<void> {
    try {
        databaseConnection = await mysql.createConnection(access);
        await seedDatabase();
        console.log("Connected to database");
        process.on("SIGINT", exit);
    } catch (error: unknown) {
        await databaseConnection?.end();
        throw error;
    }
}

export async function getexamenById(id: number): Promise<examen | undefined> {
    const [rows]: [RowDataPacket[], FieldPacket[]] = await databaseConnection.execute(
        "SELECT id, olod, datum, beschrijving FROM examen WHERE id = ?",
        [id]
    );
    return rows[0] as examen | undefined;
}

export async function createexamen(name: string, datum: string, beschrijving: string): Promise<examen | undefined> {
    const [result]: [ResultSetHeader, FieldPacket[]] = await databaseConnection.execute(
        "INSERT INTO examen (olod, datum, beschrijving) VALUES (?)",
        [name, datum, beschrijving]
    );
    return await getexamenById(result.insertId);
}

export async function deleteexamen(id: number): Promise<void> {
    await databaseConnection.execute(
        "DELETE FROM examen WHERE id = ?",
        [id]
    );
}

