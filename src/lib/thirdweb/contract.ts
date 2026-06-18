import { getContract } from "thirdweb";
import { sepolia } from "thirdweb/chains";
import { thirdwebClient } from "./client";
import { EMR_CONTRACT_ABI } from "./abi";

const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

if (!contractAddress) {
  throw new Error("Missing NEXT_PUBLIC_CONTRACT_ADDRESS");
}

export const emrContract = getContract({
  client: thirdwebClient,
  chain: sepolia,
  address: contractAddress,
  abi: EMR_CONTRACT_ABI,
});

export { EMR_CONTRACT_ABI };
