import 'dotenv/config';
import { sequelize, initDatabase } from '../src/config/db.js';
import { HeritageModel } from '../src/models/HeritageModel.js';

async function testDatabase() {
  try {
    console.log('Testing database connection...');
    await initDatabase();
    console.log('Database connected successfully!');
    
    const count = await HeritageModel.count();
    console.log('Total models in database:', count);
    
    const models = await HeritageModel.findAll();
    console.log('All models:', models.map(m => ({
      id: m.id,
      slug: m.slug, 
      title: m.title,
      verified: m.verified
    })));
    
    await sequelize.close();
    
  } catch (error) {
    console.error('Database error:', error);
    process.exit(1);
  }
}

testDatabase();