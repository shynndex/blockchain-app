import { createWallet } from "thirdweb/wallets";

export const metamaskWallet = createWallet("io.metamask");

export const supportedWallets = [metamaskWallet];
