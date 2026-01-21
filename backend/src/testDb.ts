import 'reflect-metadata';
import { AppDataSource } from './config/data-source';

async function testConnection() {
    try {
        await AppDataSource.initialize();
        console.log('Database connection successful! Data Source is initialized.');
    } catch (err) {
        if (err instanceof Error) console.error('Database connection error:', err.message);
    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
}

testConnection();