const crypto = require("crypto");

class Block {
  constructor(index, data, previousHash = "") {
    this.index = index;
    this.timestamp = Date.now();
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    const contents = [
      this.index,
      this.timestamp,
      JSON.stringify(this.data),
      this.previousHash,
      this.nonce
    ].join("|");

    return crypto.createHash("sha256").update(contents).digest("hex");
  }

  mineBlock(difficulty) {
    const target = "0".repeat(difficulty);
    const started = process.hrtime.bigint();

    do {
      this.hash = this.calculateHash();
      if (this.hash.startsWith(target)) break;
      this.nonce += 1;
    } while (true);

    const elapsedMs = Number(process.hrtime.bigint() - started) / 1e6;
    return { nonce: this.nonce, hash: this.hash, elapsedMs };
  }
}

class Blockchain {
  constructor(difficulty = 3) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
  }

  createGenesisBlock() {
    return new Block(0, { note: "Genesis block" }, "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(data) {
    const block = new Block(
      this.chain.length,
      data,
      this.getLatestBlock().hash
    );
    const mining = block.mineBlock(this.difficulty);
    this.chain.push(block);
    return mining;
  }

  isChainValid() {
    for (let i = 0; i < this.chain.length; i++) {
      const current = this.chain[i];

      if (current.hash !== current.calculateHash()) return false;

      if (i > 0) {
        const previous = this.chain[i - 1];
        if (current.previousHash !== previous.hash) return false;
        if (!current.hash.startsWith("0".repeat(this.difficulty))) return false;
      }
    }
    return true;
  }
}

// Merkle root extension: pair hashes until one root remains.
function merkleRoot(transactions) {
  if (!transactions.length) return crypto.createHash("sha256").update("").digest("hex");

  let level = transactions.map(tx =>
    crypto.createHash("sha256").update(JSON.stringify(tx)).digest("hex")
  );

  while (level.length > 1) {
    if (level.length % 2 === 1) level.push(level[level.length - 1]);
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      next.push(
        crypto.createHash("sha256").update(level[i] + level[i + 1]).digest("hex")
      );
    }
    level = next;
  }
  return level[0];
}

function printChain(chain) {
  for (const block of chain) {
    console.log(
      `Block ${block.index} | nonce=${block.nonce} | hash=${block.hash.slice(0, 16)}... | previous=${block.previousHash.slice(0, 16)}...`
    );
  }
}

function runMiningBenchmark(difficulties = [3, 4, 5], trials = 3) {
  console.log("\nPROOF-OF-WORK BENCHMARK (average of 3 trials)");
  console.log("Difficulty | Average time (ms) | Average nonce");
  for (const difficulty of difficulties) {
    let totalMs = 0;
    let totalNonce = 0;
    for (let trial = 0; trial < trials; trial++) {
      const block = new Block(99 + trial, { test: `difficulty-${difficulty}-trial-${trial + 1}` }, "benchmark");
      const result = block.mineBlock(difficulty);
      totalMs += result.elapsedMs;
      totalNonce += result.nonce;
    }
    console.log(`${difficulty}          | ${(totalMs / trials).toFixed(3)} | ${Math.round(totalNonce / trials)}`);
  }
}

function main() {
  console.log("1. BUILD AND VALIDATE A MINI-BLOCKCHAIN");
  const blockchain = new Blockchain(3);

  const deliveries = [
    { cooperative: "Kigali Farmers Cooperative", product: "Maize", quantityKg: 1200, date: "2026-12-01" },
    { cooperative: "Huye Coffee Cooperative", product: "Coffee", quantityKg: 850, date: "2026-12-02" },
    { cooperative: "Rulindo Dairy Cooperative", product: "Milk", quantityLitres: 600, date: "2026-12-03" }
  ];

  deliveries.forEach((delivery, index) => {
    const result = blockchain.addBlock(delivery);
    console.log(`Mined block ${index + 1}: nonce=${result.nonce}, time=${result.elapsedMs.toFixed(3)} ms`);
  });

  printChain(blockchain.chain);
  console.log("Chain valid before tampering:", String(blockchain.isChainValid()));

  console.log("\n2. TAMPER WITH BLOCK 2");
  blockchain.chain[2].data.quantityKg = 9999;
  console.log("Chain valid after tampering:", String(blockchain.isChainValid()));

  console.log("\n3. MERKLE ROOT EXTENSION");
  const transactions = [
    { id: "TX001", item: "Maize", quantityKg: 1200 },
    { id: "TX002", item: "Beans", quantityKg: 400 },
    { id: "TX003", item: "Coffee", quantityKg: 850 },
    { id: "TX004", item: "Milk", quantityLitres: 600 }
  ];
  console.log("Merkle root:", merkleRoot(transactions));

  runMiningBenchmark();
}

if (require.main === module) main();

module.exports = { Block, Blockchain, merkleRoot };
