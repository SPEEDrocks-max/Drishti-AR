import { User, HeritageModel } from './src/models/index.js';
import { sequelize } from './src/config/db.js';
import path from 'path';
import fs from 'fs';

// Set environment to use SQLite
process.env.DB_DIALECT = 'sqlite';
process.env.SQLITE_STORAGE = './dev.sqlite';

async function registerModels() {
  try {
    await sequelize.authenticate();
    console.log('Database connected');

    // Get all .glb files from models directory
    const modelsDir = './models';
    const files = fs.readdirSync(modelsDir).filter(file => 
      file.endsWith('.glb') || file.endsWith('.gltf')
    );

    if (files.length === 0) {
      console.log('No model files found in ./models directory');
      return;
    }

    // Create a default user if none exists
    let user = await User.findOne();
    if (!user) {
      user = await User.create({
        name: 'Admin User',
        email: 'admin@heritage.com',
        passwordHash: '$2b$10$example.hash' // This will be hashed by the hook
      });
      console.log('Created default user:', user.email);
    }

    // Register each model
    for (const file of files) {
      const filePath = `/models/${file}`;
      const title = path.parse(file).name;
      
      // Check if model already exists
      const existing = await HeritageModel.findOne({ where: { filePath } });
      if (existing) {
        console.log(`Model already exists: ${title}`);
        continue;
      }

      // Create model record
      const model = await HeritageModel.create({
        title: title,
        description: `3D model: ${title}`,
        filePath: filePath,
        uploadedBy: user.id
      });

      console.log(`Registered model: ${title} -> ${filePath}`);
    }

    console.log('All models registered successfully!');
    await sequelize.close();
  } catch (error) {
    console.error('Error:', error);
    await sequelize.close();
  }
}

registerModels();
