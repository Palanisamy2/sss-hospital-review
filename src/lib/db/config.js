import { Sequelize } from 'sequelize';
import path from 'path';
import fs from 'fs';

const dialect = process.env.DB_DIALECT || 'sqlite';

let sequelize;

if (dialect === 'sqlite') {
  const storagePath = path.resolve(
    process.cwd(),
    process.env.DB_STORAGE || './data/sss_hospital.sqlite'
  );
  const dir = path.dirname(storagePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  sequelize = new Sequelize({
    dialect: 'sqlite',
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
      logging: false,
      timezone: '+05:30',
    }
  );
}

export { sequelize };
