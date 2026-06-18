import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log("🚀 Deploying EMRContract to Sepolia...\n");

  const ethers = hre.ethers;

  // Validate private key
  if (!process.env.DEPLOYER_PRIVATE_KEY) {
    console.error("❌ Missing DEPLOYER_PRIVATE_KEY in .env.local");
    console.error("   Add your MetaMask private key to .env.local:");
    console.error("   DEPLOYER_PRIVATE_KEY=0x...");
    console.error("\n   ⚠️  WARNING: Never commit your private key to git!");
    process.exit(1);
  }

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📋 Deployer address:", deployer.address);

  // Check balance
  const balance = await ethers.provider.getBalance(deployer.address);
  const balanceInEth = ethers.formatEther(balance);
  console.log("💰 Deployer balance:", balanceInEth, "ETH");

  if (parseFloat(balanceInEth) < 0.01) {
    console.error("❌ Insufficient balance! Need at least 0.01 Sepolia ETH");
    console.error("   Get testnet ETH from: https://faucet.sepolia.dev/");
    process.exit(1);
  }

  // Get contract factory
  console.log("\n📦 Compiling contract...");
  const EMRContract = await ethers.getContractFactory("EMRContract");

  // Deploy contract
  console.log("⛓️  Deploying to Sepolia...");
  const contract = await EMRContract.deploy();
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();

  console.log("\n✅ EMRContract deployed successfully!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📋 Contract Address:", contractAddress);
  console.log(
    "🔗 Etherscan:",
    `https://sepolia.etherscan.io/address/${contractAddress}`
  );
  console.log("🌐 Network: Sepolia Testnet (Chain ID: 11155111)");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // Update .env.local
  console.log("\n📝 Updating .env.local...");
  const envPath = path.join(__dirname, "..", ".env.local");

  try {
    let envContent = fs.readFileSync(envPath, "utf-8");
    const addressRegex = /NEXT_PUBLIC_CONTRACT_ADDRESS=.*/;
    const newLine = `NEXT_PUBLIC_CONTRACT_ADDRESS=${contractAddress}`;

    if (addressRegex.test(envContent)) {
      envContent = envContent.replace(addressRegex, newLine);
    } else {
      envContent += `\n${newLine}\n`;
    }

    fs.writeFileSync(envPath, envContent, "utf-8");
    console.log("✅ .env.local updated with contract address");
  } catch {
    console.log("⚠️  Could not update .env.local automatically");
    console.log(
      `   Please add: NEXT_PUBLIC_CONTRACT_ADDRESS=${contractAddress}`
    );
  }

  console.log("\n🎉 Deployment complete!");
  console.log("   Next: Run 'npm run dev' to start the application");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
