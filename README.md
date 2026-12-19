# 1.7 Assignment – Mini-Blockchain Lab

**Student:** Setako Vedaste  
**Registration:** 20250203  
**Coursework:** Mini-blockchain lab report

## GitHub repository
https://github.com/vedy045/1.7-mini-blockchain-lab

## Requirements
- Node.js 18+ (no third-party packages required)
- Terminal / PowerShell

## Run
```bash
node src/miniblockchain.js
```

The program creates a genesis block and three cooperative-delivery blocks, mines them at difficulty 3, validates the chain, tampers with block 2, and prints the validation result. It also calculates a Merkle root and benchmarks Proof of Work at difficulties 3, 4 and 5.

## Expected key results
- `Chain valid before tampering: true`
- `Chain valid after tampering: false`
- Mining time generally increases as difficulty increases. Exact timings vary by CPU and system load.

## Notes
This is an educational demonstration, not production blockchain software. It uses a simple SHA-256 proof-of-work loop and does not implement peer-to-peer networking, digital signatures, rewards, or a distributed consensus protocol.
