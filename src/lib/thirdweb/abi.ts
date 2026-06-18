export const EMR_CONTRACT_ABI = [
  {
    type: "event",
    name: "RecordHashStored",
    inputs: [
      { type: "address", name: "patient", indexed: true },
      { type: "address", name: "doctor", indexed: true },
      { type: "bytes32", name: "recordHash", indexed: false },
      { type: "string", name: "recordType", indexed: false },
      { type: "uint256", name: "timestamp", indexed: false },
    ],
    outputs: [],
    anonymous: false,
  },
  {
    type: "event",
    name: "ConsentGranted",
    inputs: [
      { type: "address", name: "patient", indexed: true },
      { type: "address", name: "doctor", indexed: true },
      { type: "string", name: "consentType", indexed: false },
      { type: "uint256", name: "expiresAt", indexed: false },
      { type: "uint256", name: "timestamp", indexed: false },
    ],
    outputs: [],
    anonymous: false,
  },
  {
    type: "event",
    name: "ConsentRevoked",
    inputs: [
      { type: "address", name: "patient", indexed: true },
      { type: "address", name: "doctor", indexed: true },
      { type: "string", name: "consentType", indexed: false },
      { type: "uint256", name: "timestamp", indexed: false },
    ],
    outputs: [],
    anonymous: false,
  },
  {
    type: "event",
    name: "AuditLogCreated",
    inputs: [
      { type: "address", name: "user", indexed: true },
      { type: "string", name: "action", indexed: false },
      { type: "bytes32", name: "dataHash", indexed: false },
      { type: "uint256", name: "timestamp", indexed: false },
    ],
    outputs: [],
    anonymous: false,
  },
  {
    type: "function",
    name: "storeRecordHash",
    inputs: [
      { type: "bytes32", name: "_hash" },
      { type: "string", name: "_recordType" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "grantConsent",
    inputs: [
      { type: "address", name: "_doctor" },
      { type: "string", name: "_consentType" },
      { type: "uint256", name: "_expiresAt" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "revokeConsent",
    inputs: [
      { type: "address", name: "_doctor" },
      { type: "string", name: "_consentType" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "checkConsent",
    inputs: [
      { type: "address", name: "_patient" },
      { type: "address", name: "_doctor" },
    ],
    outputs: [{ type: "bool" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getPatientRecords",
    inputs: [{ type: "address", name: "_patient" }],
    outputs: [
      {
        type: "tuple[]",
        name: "",
        components: [
          { type: "bytes32", name: "hash" },
          { type: "uint256", name: "timestamp" },
          { type: "string", name: "recordType" },
        ],
      },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getRecordCount",
    inputs: [{ type: "address", name: "_patient" }],
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
  },
] as const;
