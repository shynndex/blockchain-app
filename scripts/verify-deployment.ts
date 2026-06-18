/**
 * Script to verify EMRContract deployment on Sepolia
 * Usage: npx tsx scripts/verify-deployment.ts
 */

import { createThirdwebClient, getContract, readContract } from "thirdweb";
import { sepolia } from "thirdweb/chains";

// Load env vars
const clientId = process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID;
const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

async function verifyDeployment() {
  console.log("🔍 Verifying EMRContract deployment on Sepolia...\n");

  if (!clientId) {
    console.error("❌ Missing NEXT_PUBLIC_THIRDWEB_CLIENT_ID in .env.local");
    process.exit(1);
  }

  if (!contractAddress || contractAddress === "0x0000000000000000000000000000000000000000") {
    console.error("❌ Missing or placeholder NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local");
    console.error("   Please deploy the contract first and update .env.local");
    process.exit(1);
  }

  console.log(`📋 Contract Address: ${contractAddress}`);
  console.log(`🌐 Network: Sepolia (Chain ID: 11155111)`);
  console.log(`🔗 Etherscan: https://sepolia.etherscan.io/address/${contractAddress}\n`);

  try {
    // Create Thirdweb client
    const client = createThirdwebClient({ clientId });

    // Get contract instance
    const contract = getContract({
      client,
      chain: sepolia,
      address: contractAddress,
    });

    // Test read: get record count for a test address
    console.log("📡 Testing contract read (getRecordCount)...");

    // Use a dummy address to test
    const testAddress = "0x0000000000000000000000000000000000000001";

    // We'll try to call a view function to verify the contract is accessible
    // The contract ABI for getRecordCount:
    const getRecordCountAbi = {
      type: "function",
      name: "getRecordCount",
      inputs: [{ type: "address", name: "_patient" }],
      outputs: [{ type: "uint256" }],
      stateMutability: "view",
    };

    const recordCount = await readContract({
      contract,
      method: getRecordCountAbi,
      params: [testAddress],
    });

    console.log(`✅ Contract is accessible on Sepolia!`);
    console.log(`📊 Record count for test address: ${recordCount.toString()}`);

    // Test checkConsent
    console.log("\n📡 Testing checkConsent function...");

    const checkConsentAbi = {
      type: "function",
      name: "checkConsent",
      inputs: [
        { type: "address", name: "_patient" },
        { type: "address", name: "_doctor" },
      ],
      outputs: [{ type: "bool" }],
      stateMutability: "view",
    };

    const hasConsent = await readContract({
      contract,
      method: checkConsentAbi,
      params: [testAddress, testAddress],
    });

    console.log(`✅ checkConsent works! Result: ${hasConsent}`);

    console.log("\n🎉 Deployment verification SUCCESSFUL!");
    console.log("\n📝 Next steps:");
    console.log("1. Run 'npm run dev' to start the application");
    console.log("2. Connect MetaMask and test the full flow");
    console.log("3. Deploy other users (doctors, patients) to test consent flow");

  } catch (error) {
    console.error("\n❌ Deployment verification FAILED!");
    console.error("Error:", error);

    if (error instanceof Error) {
      if (error.message.includes("could not detect network")) {
        console.error("\n💡 Hint: Make sure you have internet connection and Sepolia RPC is accessible");
      }
      if (error.message.includes("execution reverted")) {
        console.error("\n💡 Hint: The contract might not be deployed at this address, or the ABI might be incorrect");
      }
    }

    process.exit(1);
  }
}

verifyDeployment();
