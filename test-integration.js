#!/usr/bin/env node

// Simple integration test script for Heritage AR
import fetch from 'node-fetch';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

async function testBackendHealth() {
  try {
    console.log('🔍 Testing backend health...');
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    
    if (data.status === 'ok') {
      console.log('✅ Backend health check passed');
      return true;
    } else {
      console.log('❌ Backend health check failed:', data);
      return false;
    }
  } catch (error) {
    console.log('❌ Backend health check error:', error.message);
    return false;
  }
}

async function testModelsAPI() {
  try {
    console.log('🔍 Testing models API...');
    const response = await fetch(`${API_BASE_URL}/api/integrations/models`);
    const data = await response.json();
    
    if (Array.isArray(data)) {
      console.log(`✅ Models API working - Found ${data.length} models`);
      data.forEach((model, index) => {
        console.log(`   ${index + 1}. ${model.title || 'Untitled'} (${model.slug || 'no-slug'})`);
      });
      return true;
    } else {
      console.log('❌ Models API failed - Expected array, got:', typeof data);
      return false;
    }
  } catch (error) {
    console.log('❌ Models API error:', error.message);
    return false;
  }
}

async function testSpecificModel() {
  try {
    console.log('🔍 Testing specific model API...');
    const response = await fetch(`${API_BASE_URL}/api/integrations/models/konark-sun-temple`);
    
    if (response.ok) {
      const data = await response.json();
      console.log(`✅ Specific model API working - ${data.title || 'Untitled'}`);
      console.log(`   File: ${data.file_name || 'No file'}`);
      console.log(`   Path: ${data.file_path || 'No path'}`);
      return true;
    } else if (response.status === 404) {
      console.log('⚠️  Model not found - this is expected if no sample data exists');
      return true;
    } else {
      console.log('❌ Specific model API failed:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.log('❌ Specific model API error:', error.message);
    return false;
  }
}

async function testFrontendAccess() {
  try {
    console.log('🔍 Testing frontend access...');
    const response = await fetch(FRONTEND_URL);
    
    if (response.ok) {
      console.log('✅ Frontend is accessible');
      return true;
    } else {
      console.log('❌ Frontend not accessible:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.log('❌ Frontend access error:', error.message);
    console.log('   Make sure to run `npm run dev` in the frontend directory');
    return false;
  }
}

async function testIntegrationFiles() {
  console.log('🔍 Testing integration files...');
  const fs = await import('fs');
  const path = await import('path');
  
  const filesToCheck = [
    'integrations/integrations/init-integrations.js',
    'integrations/integrations/ar/viewer.js',
    'sih-integrations/integrations/init-integrations.js',
    'sih-integrations/integrations/ar/viewer.js',
    'src/utils/api.js',
    'src/hooks/useHeritageModels.js'
  ];
  
  let allExist = true;
  
  for (const file of filesToCheck) {
    const filePath = path.resolve(file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file}`);
    } else {
      console.log(`❌ ${file} - Missing`);
      allExist = false;
    }
  }
  
  return allExist;
}

async function runTests() {
  console.log('🚀 Heritage AR Integration Test Suite');
  console.log('=====================================\\n');
  
  const results = {
    backendHealth: false,
    modelsAPI: false,
    specificModel: false,
    frontendAccess: false,
    integrationFiles: false
  };
  
  results.integrationFiles = await testIntegrationFiles();
  console.log('');
  
  results.backendHealth = await testBackendHealth();
  console.log('');
  
  if (results.backendHealth) {
    results.modelsAPI = await testModelsAPI();
    console.log('');
    
    results.specificModel = await testSpecificModel();
    console.log('');
  }
  
  results.frontendAccess = await testFrontendAccess();
  console.log('');
  
  // Summary
  console.log('📊 Test Results Summary');
  console.log('=======================');
  const passed = Object.values(results).filter(r => r).length;
  const total = Object.keys(results).length;
  
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${test}`);
  });
  
  console.log(`\\n${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('\\n🎉 All integrations working correctly!');
    console.log('\\nNext steps:');
    console.log('1. Start the backend: cd backend/sih\\(backend\\) && npm run dev');
    console.log('2. Start the frontend: npm run dev');
    console.log('3. Visit http://localhost:5173 and test the AR features');
  } else {
    console.log('\\n⚠️  Some integrations need attention. Check the logs above.');
  }
  
  process.exit(passed === total ? 0 : 1);
}

// Only run if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(console.error);
}

export { runTests, testBackendHealth, testModelsAPI, testSpecificModel, testFrontendAccess };