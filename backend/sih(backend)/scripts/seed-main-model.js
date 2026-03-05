import 'dotenv/config';
import { Sequelize } from 'sequelize';

// Direct SQLite connection to avoid initialization issues
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './dev.sqlite',
  logging: false
});

// Import model after sequelize is created
import { HeritageModel } from '../src/models/HeritageModel.js';

async function seedMainModel() {
  try {
    console.log('Connecting to SQLite database...');
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('Database connected!');
    
    // Import User model too in case of foreign key constraints
    const { User } = await import('../src/models/User.js');
    console.log('Models imported successfully');

    // Check if model already exists
    const existingModel = await HeritageModel.findOne({ 
      where: { slug: 'konark-temple-main' } 
    });
    
    console.log('Existing model found:', existingModel ? 'YES' : 'NO');

    if (existingModel) {
      console.log('Main model already exists, updating...');
      await existingModel.update({
        verified: true,
        verifiedAt: new Date(),
      });
      console.log('✅ Main model updated successfully!');
    } else {
      console.log('Creating main AR model entry...');
      
      const mainModel = await HeritageModel.create({
        slug: 'konark-temple-main',
        title: 'Konark Sun Temple - Main AR Model',
        description: 'The primary 3D model of the magnificent Konark Sun Temple in Odisha, India. This UNESCO World Heritage Site represents the pinnacle of Kalinga architecture and serves as the main AR experience entry point.',
        createdBy: 'Heritage AR System',
        fileName: 'testing (2).glb',
        fileSize: 31432244,
        fileHash: '59F01626EF3F0836A0B29E8893C762FB80A37926F2ACC8ABC29812B94C30F52A',
        fileFormat: 'GLB',
        filePath: '/models/testing (2).glb',
        modelDimensions: {
          width: 100,  // Approximate dimensions
          height: 65,
          depth: 80,
          units: 'meters'
        },
        boundingBox: {
          min: { x: -50, y: 0, z: -40 },
          max: { x: 50, y: 65, z: 40 }
        },
        geolocation: {
          latitude: 19.8876,
          longitude: 86.0945,
          place: 'Konark, Odisha, India'
        },
        license: {
          type: 'Creative Commons',
          url: 'https://creativecommons.org/licenses/by-sa/4.0/',
          attribution: 'Archaeological Survey of India'
        },
        sourceUrl: 'https://whc.unesco.org/en/list/246/',
        attribution: 'Digital reconstruction by Heritage AR Team',
        thumbnails: {
          small: '/thumbnails/konark-small.jpg',
          medium: '/thumbnails/konark-medium.jpg',
          large: '/thumbnails/konark-large.jpg'
        },
        LODs: {
          high: '/models/testing (2).glb',
          medium: '/models/konark-medium.glb',
          low: '/models/konark-low.glb'
        },
        culturalSignificance: 'The Konark Sun Temple, built in the 13th century by King Narasimhadeva I, represents the chariot of the Sun God Surya with elaborate stone carvings depicting the wheels, horses, and various aspects of life.',
        conservationStatus: 'UNESCO World Heritage Site',
        metadataVersion: '1.0.0',
        authors: {
          original: 'King Narasimhadeva I (13th century)',
          digitization: 'Heritage AR Team',
          modeling: 'Archaeological Survey of India'
        },
        rights: 'Educational and Cultural Use',
        verified: true,
        verifiedAt: new Date(),
        uploadedAt: new Date()
      });

      console.log('✅ Main AR model created successfully!');
      console.log('Model ID:', mainModel.id);
      console.log('Slug:', mainModel.slug);
    }

    // Verify the model was created and is accessible
    const allModels = await HeritageModel.findAll({ 
      where: { verified: true },
      order: [['createdAt', 'DESC']]
    });
    console.log('Total verified models in database:', allModels.length);
    if (allModels.length > 0) {
      console.log('First model:', {
        slug: allModels[0].slug,
        title: allModels[0].title,
        fileName: allModels[0].fileName,
        verified: allModels[0].verified
      });
    }
    
    console.log('✅ Database seeding completed!');
    
  } catch (error) {
    console.error('❌ Error seeding main model:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedMainModel();
}

export default seedMainModel;