import { HeritageModel } from '../models/HeritageModel.js';
import { User } from '../models/User.js';

const sampleModels = [
  {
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
      width: 100,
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
    verified: true
  },
  {
    slug: 'taj-mahal',
    title: 'Taj Mahal',
    description: 'The Taj Mahal is an ivory-white marble mausoleum on the south bank of the Yamuna river in the Indian city of Agra. It was commissioned in 1632 by the Mughal emperor Shah Jahan to house the tomb of his favorite wife, Mumtaz Mahal.',
    createdBy: 'Mughal Architecture Heritage',
    fileName: 'taj-mahal.glb',
    fileSize: 22544320, // ~22MB
    fileHash: 'def456ghi789jkl012',
    fileFormat: 'GLB',
    filePath: '/models/taj-mahal.glb',
    culturalSignificance: 'UNESCO World Heritage Site representing Mughal architecture and eternal love.',
    conservationStatus: 'Protected Monument',
    geolocation: {
      latitude: 27.1751,
      longitude: 78.0421,
      location: 'Agra, Uttar Pradesh, India'
    },
    verified: true,
    metadataVersion: '1.0.0'
  },
  {
    slug: 'red-fort',
    title: 'Red Fort Delhi',
    description: 'The Red Fort is a historic walled city in Old Delhi, India, which served as the residence of the Mughal imperial family. It was designated a UNESCO World Heritage Site in 2007.',
    createdBy: 'Delhi Heritage Commission',
    fileName: 'red-fort.glb',
    fileSize: 18964480, // ~18MB
    fileHash: 'ghi789jkl012mno345',
    fileFormat: 'GLB',
    filePath: '/models/red-fort.glb',
    culturalSignificance: 'Symbol of Indian independence and Mughal power, UNESCO World Heritage Site.',
    conservationStatus: 'Protected Monument',
    geolocation: {
      latitude: 28.6562,
      longitude: 77.2410,
      location: 'New Delhi, India'
    },
    verified: true,
    metadataVersion: '1.0.0'
  }
];

export async function seedSampleData() {
  try {
    console.log('Seeding sample heritage models...');
    
    // Create a sample admin user if it doesn't exist
    let adminUser = await User.findOne({ where: { email: 'admin@heritage.com' } });
    if (!adminUser) {
      adminUser = await User.create({
        email: 'admin@heritage.com',
        passwordHash: 'admin123', // Will be hashed by the model hook
        name: 'Heritage Admin'
      });
    }

    // Check if models already exist
    const existingCount = await HeritageModel.count();
    if (existingCount > 0) {
      console.log(`${existingCount} models already exist, skipping seed...`);
      return;
    }

    // Create sample models
    for (const modelData of sampleModels) {
      await HeritageModel.create({
        ...modelData,
        uploadedBy: adminUser.id,
        verifiedBy: adminUser.id,
        verifiedAt: new Date()
      });
    }

    console.log(`Successfully seeded ${sampleModels.length} sample heritage models`);
  } catch (error) {
    console.error('Error seeding sample data:', error);
  }
}

export default seedSampleData;