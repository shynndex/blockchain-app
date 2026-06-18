# Hướng Dẫn Triển Khai Smart Contract lên Sepolia Testnet

## Bước 1: Chuẩn Bị

### Kiểm traerequisites
- [x] MetaMask wallet đã cài đặt
- [x] Đã chuyển sang mạng Sepolia testnet
- [x] Có Sepolia ETH (từ faucet: https://faucet.sepolia.dev/)
- [x] Có Thirdweb account

## Bước 2: Deploy qua Thirdweb Dashboard

### 2.1 Truy cập Thirdweb Dashboard
Mở link sau để deploy contract:
https://thirdweb.com/dashboard/contracts/deploy

### 2.2 Upload Contract Source Code
1. Click **"Deploy Contract"** hoặc **"Upload Contract"**
2. Chọn tab **"Solidity"** hoặc **"Source Code"**
3. Paste toàn bộ nội dung file `contracts/EMRContract.sol` vào
4. Compiler version: **0.8.20** (hoặc newer)
5. License: **MIT**

### 2.3 Cấu Hình Deployment
1. **Contract Name:** `EMRContract`
2. **Network:** Chọn **Sepolia Testnet**
3. **Constructor Arguments:** Không có (contract không có constructor)

### 2.4 Sign & Deploy
1. Click **"Deploy Now"**
2. MetaMask sẽ hiện popup yêu cầu ký transaction
3. Xác nhận transaction trong MetaMask
4. Chờ transaction được confirm trên blockchain

### 2.5 Lấy Contract Address
Sau khi deploy thành công:
1. Copy **Contract Address** (format: `0x...`)
2. Hoặc tìm trên Sepolia Etherscan: `https://sepolia.etherscan.io/address/0x...`

## Bước 3: Cập Nhật .env.local

Sau khi có contract address, chạy script sau trong terminal:

```bash
cd hospital-blockchain
node scripts/update-env.js "0x_CONTRACT_ADDRESS_CỦA_BẠN"
```

Hoặc cập nhật thủ công file `.env.local`:
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0x_CONTRACT_ADDRESS_CỦA_BẠN
```

## Bước 4: Verify Deployment

Chạy script verify để kiểm tra contract hoạt động đúng:

```bash
cd hospital-blockchain
npx tsx scripts/verify-deployment.ts
```

## Contract Functions

Sau khi deploy, contract sẽ có các functions:

| Function | Description |
|----------|-------------|
| `storeRecordHash(bytes32, string)` | Lưu hash hồ sơ trên blockchain |
| `grantConsent(address, string, uint256)` | Cấp consent cho bác sĩ |
| `revokeConsent(address, string)` | Thu hồi consent |
| `checkConsent(address, address)` | Kiểm tra consent |
| `getPatientRecords(address)` | Lấy danh sách records |
| `getRecordCount(address)` | Đếm số records |

## Troubleshooting

### "Insufficient funds for gas"
- Nhận Sepolia ETH từ faucet: https://faucet.sepolia.dev/

### "Transaction underpriced"
- Tăng gas fee trong MetaMask settings

### Contract không verify trên Etherscan
- Thirdweb thường tự verify, nhưng nếu không:
  - Truy cập: https://sepolia.etherscan.io/verifyContract
  - Paste source code và compiler version
