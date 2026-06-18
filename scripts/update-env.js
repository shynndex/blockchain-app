#!/usr/bin/env node

/**
 * Script to update .env.local with deployed contract address
 * Usage: node scripts/update-env.js 0x1234...5678
 */

const fs = require("fs");
const path = require("path");

const contractAddress = process.argv[2];

if (!contractAddress) {
  console.error("❌ Vui lòng cung cấp contract address!");
  console.error("Usage: node scripts/update-env.js 0x_CONTRACT_ADDRESS");
  process.exit(1);
}

// Validate address format
if (!/^0x[a-fA-F0-9]{40}$/.test(contractAddress)) {
  console.error("❌ Contract address không hợp lệ!");
  console.error("Address phải có format: 0x + 40 ký tự hex");
  process.exit(1);
}

const envPath = path.join(__dirname, "..", ".env.local");

try {
  let envContent = fs.readFileSync(envPath, "utf-8");

  // Update or add NEXT_PUBLIC_CONTRACT_ADDRESS
  const addressRegex = /NEXT_PUBLIC_CONTRACT_ADDRESS=.*/;
  const newLine = `NEXT_PUBLIC_CONTRACT_ADDRESS=${contractAddress}`;

  if (addressRegex.test(envContent)) {
    envContent = envContent.replace(addressRegex, newLine);
    console.log("✅ Đã cập nhật NEXT_PUBLIC_CONTRACT_ADDRESS trong .env.local");
  } else {
    envContent += `\n${newLine}\n`;
    console.log("✅ Đã thêm NEXT_PUBLIC_CONTRACT_ADDRESS vào .env.local");
  }

  fs.writeFileSync(envPath, envContent, "utf-8");

  console.log(`\n📋 Contract Address: ${contractAddress}`);
  console.log(`🔗 Etherscan: https://sepolia.etherscan.io/address/${contractAddress}`);
  console.log("\n🚀 Bây giờ bạn có thể chạy: npm run dev");
} catch (error) {
  console.error("❌ Lỗi khi cập nhật .env.local:", error.message);
  process.exit(1);
}
