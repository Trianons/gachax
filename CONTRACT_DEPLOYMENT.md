# 📜 CONTRATO NFT - Exemplo para Deploy

## 🎯 Objetivo

Este contrato ERC-721 permite criar (mintar) NFTs com metadados e enviá-los automaticamente para usuários que pagaram.

---

## 📝 Contrato Solidity (ERC-721 Básico)

### `GachaXNFT.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title GachaXNFT
 * @dev NFT contract for GachaX Gacha system on World Chain
 */
contract GachaXNFT is ERC721, ERC721URIStorage, AccessControl {
    using Counters for Counters.Counter;

    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    Counters.Counter private _tokenIdCounter;

    // Metadata base URI (pode ser IPFS)
    string private _baseTokenURI;

    // Eventos
    event NFTMinted(address indexed to, uint256 indexed tokenId, string tokenURI);

    constructor(
        string memory name,
        string memory symbol,
        string memory baseTokenURI
    ) ERC721(name, symbol) {
        _baseTokenURI = baseTokenURI;
        
        // Grant admin role to deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        
        // Grant minter role to deployer
        _grantRole(MINTER_ROLE, msg.sender);
    }

    /**
     * @dev Set base URI for token metadata
     */
    function setBaseURI(string memory baseTokenURI) public onlyRole(DEFAULT_ADMIN_ROLE) {
        _baseTokenURI = baseTokenURI;
    }

    /**
     * @dev Returns the base URI
     */
    function _baseURI() internal view virtual override returns (string memory) {
        return _baseTokenURI;
    }

    /**
     * @dev Mint NFT with metadata URI
     * Only addresses with MINTER_ROLE can call this
     */
    function safeMint(address to, string memory uri) public onlyRole(MINTER_ROLE) returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        emit NFTMinted(to, tokenId, uri);
        
        return tokenId;
    }

    /**
     * @dev Batch mint multiple NFTs
     */
    function batchMint(address[] memory recipients, string[] memory uris) 
        public 
        onlyRole(MINTER_ROLE) 
        returns (uint256[] memory) 
    {
        require(recipients.length == uris.length, "Arrays length mismatch");
        
        uint256[] memory tokenIds = new uint256[](recipients.length);
        
        for (uint256 i = 0; i < recipients.length; i++) {
            tokenIds[i] = safeMint(recipients[i], uris[i]);
        }
        
        return tokenIds;
    }

    /**
     * @dev Get total supply of minted NFTs
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    // The following functions are overrides required by Solidity.

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }
}
```

---

## 🛠️ Como Deployar

### Opção 1: Remix IDE (Mais Fácil)

1. Acesse: https://remix.ethereum.org
2. Crie arquivo `GachaXNFT.sol` e cole o código acima
3. Compile (Solidity 0.8.20+)
4. Deploy:
   - **Environment**: Injected Provider (MetaMask)
   - **Network**: World Chain Mainnet (Chain ID 480)
   - **Constructor Args**:
     - `name`: "GachaX NFT"
     - `symbol`: "GACHAX"
     - `baseTokenURI`: "" (deixe vazio por enquanto)
5. Confirme transação no MetaMask
6. **Copie o endereço do contrato deployado**

### Opção 2: Hardhat

```bash
npm install --save-dev hardhat @openzeppelin/contracts
npx hardhat init
```

`hardhat.config.js`:
```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    worldchain: {
      url: "https://worldchain-mainnet.g.alchemy.com/public",
      chainId: 480,
      accounts: [process.env.DEPLOYER_PRIVATE_KEY]
    }
  }
};
```

`scripts/deploy.js`:
```javascript
const hre = require("hardhat");

async function main() {
  const GachaXNFT = await hre.ethers.getContractFactory("GachaXNFT");
  const nft = await GachaXNFT.deploy(
    "GachaX NFT",
    "GACHAX",
    ""
  );

  await nft.deployed();
  console.log("GachaXNFT deployed to:", nft.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

```bash
npx hardhat run scripts/deploy.js --network worldchain
```

---

## 🔑 Dar Permissão de Mint

Após deploy, execute no Remix ou script:

```javascript
// Endereço da carteira minter do backend
const MINTER_ADDRESS = "0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e";

// Calcular MINTER_ROLE
const MINTER_ROLE = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("MINTER_ROLE"));

// Grant role
await nftContract.grantRole(MINTER_ROLE, MINTER_ADDRESS);
```

Ou no Remix:
1. Vá em "Deployed Contracts"
2. Chame `grantRole` com:
   - `role`: `0x9f2df0fed2c77648de5860a4cc508cd0818c85b8b8a1ab4ceeef8d981c8956a6`
   - `account`: `0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`

---

## 📋 Verificar Contrato

### No Worldscan:

1. Acesse: https://worldscan.org/address/SEU_CONTRATO
2. Vá em "Contract" → "Verify & Publish"
3. Cole o código fonte
4. Compile e verifique

---

## 🔄 Atualizar Backend

Após deploy:

1. Edite `/app/backend/.env`:
```bash
NFT_CONTRACT_ADDRESS="0xSEU_ENDERECO_DO_CONTRATO_AQUI"
```

2. Reinicie backend:
```bash
sudo supervisorctl restart backend
```

3. Verifique:
```bash
curl http://localhost:8001/api/blockchain/status
```

Deve mostrar `"mode": "PRODUCTION"`

---

## 🎮 Testar Minting

No Remix ou Hardhat:

```javascript
// Mintar NFT de teste
const tx = await nftContract.safeMint(
  "0xENDERECO_DE_TESTE",
  "ipfs://QmTestHash123"
);
await tx.wait();
console.log("NFT minted!", tx.hash);
```

---

## 📄 Metadata JSON (IPFS)

Exemplo de metadata que deve ser hospedado no IPFS:

```json
{
  "name": "Cosmic Sphere #1",
  "description": "Uma esfera cósmica pulsante da coleção GachaX",
  "image": "ipfs://QmImageHash123",
  "attributes": [
    {
      "trait_type": "Rarity",
      "value": "Básico"
    },
    {
      "trait_type": "Rarity Tier",
      "value": 1
    },
    {
      "trait_type": "Blockchain",
      "value": "World Chain"
    }
  ]
}
```

Subir para IPFS usando:
- Pinata: https://pinata.cloud
- NFT.Storage: https://nft.storage
- Web3.Storage: https://web3.storage

---

## ✅ Checklist de Deploy

- [ ] Contrato deployado na World Chain Mainnet
- [ ] Endereço do contrato copiado
- [ ] Permissão MINTER_ROLE dada para `0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`
- [ ] Carteira minter abastecida com WLD (5-10 WLD)
- [ ] `NFT_CONTRACT_ADDRESS` atualizado no `.env`
- [ ] Backend reiniciado
- [ ] Status verificado (PRODUCTION mode)
- [ ] Teste de minting realizado

---

**Pronto! Seu sistema agora mintará NFTs reais on-chain! 🎉**
