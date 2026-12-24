import { Sequelize } from 'sequelize';
import sqlite3 from 'sqlite3';
import mysql2 from 'mysql2';
import path from 'path';
import fs from 'fs';

const dialect = process.env.DB_DIALECT || 'sqlite';

let sequelize;

if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  });
} else if (dialect === 'sqlite') {
  const defaultStorage = process.env.VERCEL
    ? '/tmp/sss_hospital.sqlite'
    : './data/sss_hospital.sqlite';
  const storagePath = path.resolve(
    process.cwd(),
    process.env.DB_STORAGE || defaultStorage
  );
  const dir = path.dirname(storagePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  sequelize = new Sequelize({
    dialect: 'sqlite',
    dialectModule: sqlite3,
    storage: storagePath,
    logging: false,
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'sss_hospital_review',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      dialect,
      dialectModule: mysql2,
      logging: false,
      timezone: '+05:30',
    }
  );
}

export { sequelize };
