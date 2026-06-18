// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title EMRContract
 * @notice Smart contract for Electronic Medical Record management
 * @dev Stores record hashes and consent on Sepolia testnet
 */
contract EMRContract {
    // ============================================
    // Events
    // ============================================
    event RecordHashStored(
        address indexed patient,
        address indexed doctor,
        bytes32 recordHash,
        string recordType,
        uint256 timestamp
    );

    event ConsentGranted(
        address indexed patient,
        address indexed doctor,
        string consentType,
        uint256 expiresAt,
        uint256 timestamp
    );

    event ConsentRevoked(
        address indexed patient,
        address indexed doctor,
        string consentType,
        uint256 timestamp
    );

    event AuditLogCreated(
        address indexed user,
        string action,
        bytes32 dataHash,
        uint256 timestamp
    );

    // ============================================
    // Structs
    // ============================================
    struct Consent {
        bool granted;
        uint256 expiresAt;
        string consentType;
    }

    struct RecordHash {
        bytes32 hash;
        uint256 timestamp;
        string recordType;
    }

    // ============================================
    // State Variables
    // ============================================
    // patient => doctor => Consent
    mapping(address => mapping(address => Consent)) public consents;

    // patient => RecordHash[]
    mapping(address => RecordHash[]) public patientRecords;

    // patient => record count
    mapping(address => uint256) public recordCounts;

    // ============================================
    // Modifiers
    // ============================================
    modifier validAddress(address _addr) {
        require(_addr != address(0), "Invalid address");
        _;
    }

    // ============================================
    // Functions
    // ============================================

    /**
     * @notice Store a record hash on-chain
     * @param _hash The SHA-256 hash of the medical record
     * @param _recordType The type of record (visit, lab_result, etc.)
     */
    function storeRecordHash(
        bytes32 _hash,
        string memory _recordType
    ) external {
        require(_hash != bytes32(0), "Invalid hash");
        require(bytes(_recordType).length > 0, "Invalid record type");

        patientRecords[msg.sender].push(RecordHash({
            hash: _hash,
            timestamp: block.timestamp,
            recordType: _recordType
        }));

        recordCounts[msg.sender]++;

        emit RecordHashStored(
            msg.sender,
            msg.sender,
            _hash,
            _recordType,
            block.timestamp
        );
    }

    /**
     * @notice Grant consent to a doctor
     * @param _doctor The doctor's wallet address
     * @param _consentType The type of consent (view_records, edit_records, share_records)
     * @param _expiresAt The expiration timestamp (0 for no expiry)
     */
    function grantConsent(
        address _doctor,
        string memory _consentType,
        uint256 _expiresAt
    ) external validAddress(_doctor) {
        require(bytes(_consentType).length > 0, "Invalid consent type");
        require(
            _expiresAt == 0 || _expiresAt > block.timestamp,
            "Expiry must be in the future"
        );

        consents[msg.sender][_doctor] = Consent({
            granted: true,
            expiresAt: _expiresAt,
            consentType: _consentType
        });

        emit ConsentGranted(
            msg.sender,
            _doctor,
            _consentType,
            _expiresAt,
            block.timestamp
        );
    }

    /**
     * @notice Revoke consent from a doctor
     * @param _doctor The doctor's wallet address
     * @param _consentType The type of consent to revoke
     */
    function revokeConsent(
        address _doctor,
        string memory _consentType
    ) external validAddress(_doctor) {
        consents[msg.sender][_doctor].granted = false;

        emit ConsentRevoked(
            msg.sender,
            _doctor,
            _consentType,
            block.timestamp
        );
    }

    /**
     * @notice Check if a doctor has valid consent from a patient
     * @param _patient The patient's wallet address
     * @param _doctor The doctor's wallet address
     * @return True if consent is valid and not expired
     */
    function checkConsent(
        address _patient,
        address _doctor
    ) external view returns (bool) {
        Consent memory c = consents[_patient][_doctor];
        if (!c.granted) return false;
        if (c.expiresAt > 0 && block.timestamp > c.expiresAt) return false;
        return true;
    }

    /**
     * @notice Get all record hashes for a patient
     * @param _patient The patient's wallet address
     * @return Array of record hashes
     */
    function getPatientRecords(
        address _patient
    ) external view returns (RecordHash[] memory) {
        return patientRecords[_patient];
    }

    /**
     * @notice Get the total number of records for a patient
     * @param _patient The patient's wallet address
     * @return Record count
     */
    function getRecordCount(
        address _patient
    ) external view returns (uint256) {
        return recordCounts[_patient];
    }
}
