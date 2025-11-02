import mongoose from 'mongoose';
import { Sequelize } from 'sequelize';
import logger from '../utils/logger.js';

// MongoDB Connection
export const connectMongoDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    logger.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// PostgreSQL Connection
export const connectPostgres = async () => {
  try {
    const sequelize = new Sequelize(process.env.POSTGRES_URI, {
      dialect: 'postgres',
      logging: (msg) => logger.debug(msg),
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    });

    await sequelize.authenticate();
    logger.info('PostgreSQL Connected Successfully');
    return sequelize;
  } catch (error) {
    logger.error(`PostgreSQL Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Initialize database based on configuration
export const initializeDatabase = async () => {
  const dbType = process.env.DB_TYPE || 'mongodb';

  if (dbType === 'mongodb') {
    return await connectMongoDB();
  } else if (dbType === 'postgres') {
    return await connectPostgres();
  } else {
    throw new Error(`Unsupported database type: ${dbType}`);
  }
};
