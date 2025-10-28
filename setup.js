const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up TicketDapp...\n');

// List of directories that need .env files
const envPaths = [
  { example: path.join(__dirname, '.env.example'), target: path.join(__dirname, '.env'), name: 'Root' },
  { example: path.join(__dirname, 'backend', '.env.example'), target: path.join(__dirname, 'backend', '.env'), name: 'Backend' },
  { example: path.join(__dirname, 'frontend', '.env.example'), target: path.join(__dirname, 'frontend', '.env'), name: 'Frontend' }
];

let created = 0;
let skipped = 0;
let errors = 0;

// Copy each .env.example to .env if it doesn't exist
envPaths.forEach(({ example, target, name }) => {
  if (!fs.existsSync(example)) {
    console.log(`⚠️  ${name}: .env.example not found, skipping...`);
    skipped++;
    return;
  }

  if (!fs.existsSync(target)) {
    try {
      fs.copyFileSync(example, target);
      console.log(`✅ ${name}: Created .env file`);
      created++;
    } catch (error) {
      console.error(`❌ ${name}: Failed to create .env file:`, error.message);
      errors++;
    }
  } else {
    console.log(`ℹ️  ${name}: .env file already exists, skipping...`);
    skipped++;
  }
});

console.log('\n✨ Setup complete!');
console.log(`   Created: ${created} | Skipped: ${skipped} | Errors: ${errors}`);

if (errors > 0) {
  console.error('\n⚠️  Some files could not be created. Please check the errors above.');
  process.exit(1);
}

console.log('\n📝 Next steps:');
console.log('   1. Run: npm run up');
console.log('   2. Wait for all services to start');
console.log('   3. Visit: http://localhost:3000\n');
