import { Sequelize } from 'sequelize';

const logging = process.env.DB_LOGGING === 'true' ? console.log : false;
const dialect = process.env.DB_DIALECT || 'postgres';

let sequelizeInstance;
if (dialect === 'sqlite') {
  sequelizeInstance = new Sequelize({
    dialect: 'sqlite',
    storage: process.env.SQLITE_STORAGE || ':memory:',
    logging,
  });
} else {
  const database = process.env.DB_NAME || 'heritage_db';
  const username = process.env.DB_USER || 'postgres';
  const password = process.env.DB_PASSWORD || '';
  const host = process.env.DB_HOST || 'localhost';
  const port = Number(process.env.DB_PORT || 5432);
  sequelizeInstance = new Sequelize(database, username, password, {
    host,
    port,
    dialect: 'postgres',
    logging,
  });
}

export const sequelize = sequelizeInstance;

export async function initDatabase() {
  try {
    await sequelize.authenticate();
    // Import models and setup associations
    const { User } = await import('../models/User.js');
    const { HeritageModel } = await import('../models/HeritageModel.js');

    // Associations
    // Relations: User (1) -> (M) HeritageModel
    User.hasMany(HeritageModel, { foreignKey: 'uploaded_by', sourceKey: 'id', as: 'heritageModels' });
    HeritageModel.belongsTo(User, { foreignKey: 'uploaded_by', targetKey: 'id', as: 'uploader' });

    await sequelize.sync();
    
    // Seed sample data in development
    if (process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test') {
      const { seedSampleData } = await import('../seeders/sampleData.js');
      await seedSampleData();
    }
    
    // eslint-disable-next-line no-console
    console.log('Database connected and synced');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Database init error:', err);
    process.exit(1);
  }
}


