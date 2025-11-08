"""Blockchain Configuration for World Chain and Smart Contracts"""
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# ===== WORLD CHAIN MAINNET CONFIGURATION =====
WORLD_CHAIN_CONFIG = {
    "chain_id": 480,
    "name": "World Chain Mainnet",
    "rpc_url": "https://worldchain-mainnet.g.alchemy.com/public",
    "currency_symbol": "WLD",
    "block_explorer": "https://worldscan.org"
}

# ===== CONTRACT ADDRESSES =====
# MCW Token Contract (Custom ERC-20 on World Chain)
MCW_TOKEN_ADDRESS = "0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf"

# NFT Contract Address - TO BE DEPLOYED
# 🔴 MOCK: Needs to be replaced with actual deployed NFT contract
# TODO: Deploy ERC-721 contract and update this address
NFT_CONTRACT_ADDRESS = os.environ.get(
    "NFT_CONTRACT_ADDRESS",
    "0x0000000000000000000000000000000000000000"  # Placeholder
)

# Payment Recipient Wallet (receives MCW payments)
PAYMENT_RECIPIENT_WALLET = "0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2"

# ===== MINTER CONFIGURATION =====
# This wallet has permission to mint NFTs
NFT_MINTER_ADDRESS = "0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e"

# 🔒 SECURITY: Private key stored in environment variable
# NEVER commit this to git!
NFT_MINTER_PRIVATE_KEY = os.environ.get(
    "NFT_MINTER_PRIVATE_KEY",
    ""  # Will be loaded from .env
)

# ===== PAYMENT CONFIGURATION =====
MCW_PAYMENT_AMOUNT = 5000  # 5,000 MCW tokens required per gacha pull
MCW_DECIMALS = 18  # Standard ERC-20 decimals

# ===== GAS CONFIGURATION =====
GAS_LIMIT = 500000  # Gas limit for NFT minting transactions
GAS_PRICE_MULTIPLIER = 1.2  # Multiply base gas price by this for faster confirmation

# ===== CONTRACT ABIs =====

# ERC-20 Standard ABI (for MCW Token)
ERC20_ABI = [
    {
        "constant": True,
        "inputs": [{"name": "_owner", "type": "address"}],
        "name": "balanceOf",
        "outputs": [{"name": "balance", "type": "uint256"}],
        "type": "function"
    },
    {
        "constant": True,
        "inputs": [],
        "name": "decimals",
        "outputs": [{"name": "", "type": "uint8"}],
        "type": "function"
    },
    {
        "constant": True,
        "inputs": [],
        "name": "symbol",
        "outputs": [{"name": "", "type": "string"}],
        "type": "function"
    },
    {
        "constant": False,
        "inputs": [
            {"name": "_to", "type": "address"},
            {"name": "_value", "type": "uint256"}
        ],
        "name": "transfer",
        "outputs": [{"name": "", "type": "bool"}],
        "type": "function"
    },
    {
        "constant": True,
        "inputs": [
            {"name": "_owner", "type": "address"},
            {"name": "_spender", "type": "address"}
        ],
        "name": "allowance",
        "outputs": [{"name": "", "type": "uint256"}],
        "type": "function"
    },
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "name": "from", "type": "address"},
            {"indexed": True, "name": "to", "type": "address"},
            {"indexed": False, "name": "value", "type": "uint256"}
        ],
        "name": "Transfer",
        "type": "event"
    }
]

# ERC-721 Standard ABI (for NFT Contract)
# 🔴 MOCK: This is a basic ABI. Update based on your actual NFT contract
ERC721_ABI = [
    {
        "constant": False,
        "inputs": [
            {"name": "to", "type": "address"},
            {"name": "tokenId", "type": "uint256"}
        ],
        "name": "mint",
        "outputs": [],
        "type": "function"
    },
    {
        "constant": False,
        "inputs": [
            {"name": "to", "type": "address"},
            {"name": "tokenURI", "type": "string"}
        ],
        "name": "safeMint",
        "outputs": [{"name": "", "type": "uint256"}],
        "type": "function"
    },
    {
        "constant": True,
        "inputs": [{"name": "owner", "type": "address"}],
        "name": "balanceOf",
        "outputs": [{"name": "", "type": "uint256"}],
        "type": "function"
    },
    {
        "constant": True,
        "inputs": [{"name": "tokenId", "type": "uint256"}],
        "name": "ownerOf",
        "outputs": [{"name": "", "type": "address"}],
        "type": "function"
    },
    {
        "constant": True,
        "inputs": [{"name": "tokenId", "type": "uint256"}],
        "name": "tokenURI",
        "outputs": [{"name": "", "type": "string"}],
        "type": "function"
    },
    {
        "anonymous": False,
        "inputs": [
            {"indexed": True, "name": "from", "type": "address"},
            {"indexed": True, "name": "to", "type": "address"},
            {"indexed": True, "name": "tokenId", "type": "uint256"}
        ],
        "name": "Transfer",
        "type": "event"
    }
]

# ===== CONFIGURATION STATUS =====
def get_config_status():
    """Returns the current configuration status"""
    return {
        "chain": WORLD_CHAIN_CONFIG["name"],
        "mcw_token_configured": bool(MCW_TOKEN_ADDRESS),
        "nft_contract_configured": NFT_CONTRACT_ADDRESS != "0x0000000000000000000000000000000000000000",
        "minter_wallet_configured": bool(NFT_MINTER_ADDRESS),
        "private_key_configured": bool(NFT_MINTER_PRIVATE_KEY),
        "mode": "MOCK" if NFT_CONTRACT_ADDRESS == "0x0000000000000000000000000000000000000000" else "PRODUCTION"
    }
