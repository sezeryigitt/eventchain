#!/usr/bin/env node

/**
 * Environment Variables Check Script
 * Bu script Vercel deployment öncesi environment variables'ları kontrol eder
 */

console.log('🔍 Environment Variables Check\n');

const requiredVars = [
  'VITE_API_BASE_URL',
  'VITE_CONTRACT_ADDRESS'
];

const optionalVars = [
  'VITE_PLATFORM_WALLET',
  'VITE_NETWORK_ID',
  'VITE_NETWORK_NAME',
  'VITE_RPC_URL'
];

let hasErrors = false;

console.log('✅ Required Variables:\n');
requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    // Partial display for security
    const displayValue = value.length > 20 
      ? value.substring(0, 20) + '...' 
      : value;
    console.log(`   ${varName}: ${displayValue}`);
  } else {
    console.log(`   ❌ ${varName}: MISSING!`);
    hasErrors = true;
  }
});

console.log('\n📋 Optional Variables:\n');
optionalVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    const displayValue = value.length > 20 
      ? value.substring(0, 20) + '...' 
      : value;
    console.log(`   ${varName}: ${displayValue}`);
  } else {
    console.log(`   ⚠️  ${varName}: Not set (optional)`);
  }
});

console.log('\n' + '='.repeat(60) + '\n');

if (hasErrors) {
  console.log('❌ HATA: Bazı zorunlu environment variables eksik!\n');
  console.log('Vercel Dashboard > Settings > Environment Variables');
  console.log('bölümünden eksik değişkenleri ekleyin.\n');
  process.exit(1);
} else {
  console.log('✅ Tüm zorunlu environment variables tanımlı!\n');
  console.log('Vercel deployment için hazırsınız.\n');
  process.exit(0);
}
