"""Web3 Service for blockchain interactions"""
import logging
from web3 import Web3
from web3.exceptions import TransactionNotFound
from eth_account import Account
from typing import Optional, Dict, Any, List
import uuid
import random

from blockchain_config import (
    WORLD_CHAIN_CONFIG,
    MCW_TOKEN_ADDRESS,
    NFT_CONTRACT_ADDRESS,
    PAYMENT_RECIPIENT_WALLET,
    NFT_MINTER_ADDRESS,
    NFT_MINTER_PRIVATE_KEY,
    MCW_PAYMENT_AMOUNT,
    MCW_DECIMALS,
    GAS_LIMIT,
    GAS_PRICE_MULTIPLIER,
    ERC20_ABI,
    ERC721_ABI,
    get_config_status
)

logger = logging.getLogger(__name__)


class Web3Service:
    """Service for Web3 blockchain interactions"""
    
    def __init__(self):
        """Initialize Web3 connection"""
        self.w3 = Web3(Web3.HTTPProvider(WORLD_CHAIN_CONFIG["rpc_url"]))
        self.is_connected = self.w3.is_connected()
        
        if not self.is_connected:
            logger.warning("Failed to connect to World Chain RPC")
        else:
            logger.info(f"Connected to {WORLD_CHAIN_CONFIG['name']}")
        
        # Initialize contracts
        self.mcw_contract = self.w3.eth.contract(
            address=Web3.to_checksum_address(MCW_TOKEN_ADDRESS),
            abi=ERC20_ABI
        )
        
        # NFT contract (only if configured)
        self.nft_contract = None
        if NFT_CONTRACT_ADDRESS != "0x0000000000000000000000000000000000000000":
            self.nft_contract = self.w3.eth.contract(
                address=Web3.to_checksum_address(NFT_CONTRACT_ADDRESS),
                abi=ERC721_ABI
            )
        
        # Initialize minter account
        self.minter_account = None
        if NFT_MINTER_PRIVATE_KEY:
            try:
                # Add 0x prefix if not present
                private_key = NFT_MINTER_PRIVATE_KEY
                if not private_key.startswith('0x'):
                    private_key = '0x' + private_key
                self.minter_account = Account.from_key(private_key)
                logger.info(f"Minter account loaded: {self.minter_account.address}")
            except Exception as e:
                logger.error(f"Failed to load minter account: {e}")
    
    def get_mcw_balance(self, wallet_address: str) -> float:
        """Get MCW token balance for a wallet"""
        try:
            if not self.is_connected:
                raise Exception("Not connected to blockchain")
            
            checksum_address = Web3.to_checksum_address(wallet_address)
            balance_wei = self.mcw_contract.functions.balanceOf(checksum_address).call()
            balance = balance_wei / (10 ** MCW_DECIMALS)
            return balance
        except Exception as e:
            logger.error(f"Error getting MCW balance: {e}")
            raise
    
    def verify_mcw_payment(
        self,
        tx_hash: str,
        from_address: str,
        expected_amount: float = None
    ) -> Dict[str, Any]:
        """Verify an MCW payment transaction
        
        Args:
            tx_hash: Transaction hash to verify
            from_address: Expected sender address
            expected_amount: Expected amount in MCW (default: MCW_PAYMENT_AMOUNT)
        
        Returns:
            Dict with verification result
        """
        try:
            if expected_amount is None:
                expected_amount = MCW_PAYMENT_AMOUNT
            
            if not self.is_connected:
                raise Exception("Not connected to blockchain")
            
            # Get transaction receipt
            try:
                tx_receipt = self.w3.eth.get_transaction_receipt(tx_hash)
            except TransactionNotFound:
                return {
                    "valid": False,
                    "error": "Transaction not found"
                }
            
            # Check if transaction was successful
            if tx_receipt['status'] != 1:
                return {
                    "valid": False,
                    "error": "Transaction failed"
                }
            
            # Get transaction details
            tx = self.w3.eth.get_transaction(tx_hash)
            
            # Verify it's a contract interaction (to MCW token)
            if tx['to'].lower() != MCW_TOKEN_ADDRESS.lower():
                return {
                    "valid": False,
                    "error": "Not an MCW token transaction"
                }
            
            # Decode transfer event from logs
            transfer_events = []
            for log in tx_receipt['logs']:
                try:
                    if log['address'].lower() == MCW_TOKEN_ADDRESS.lower():
                        # Transfer event signature
                        if log['topics'][0].hex() == self.w3.keccak(text='Transfer(address,address,uint256)').hex():
                            from_addr = Web3.to_checksum_address('0x' + log['topics'][1].hex()[-40:])
                            to_addr = Web3.to_checksum_address('0x' + log['topics'][2].hex()[-40:])
                            amount_wei = int(log['data'].hex(), 16)
                            amount = amount_wei / (10 ** MCW_DECIMALS)
                            
                            transfer_events.append({
                                'from': from_addr,
                                'to': to_addr,
                                'amount': amount
                            })
                except Exception as e:
                    logger.warning(f"Error decoding log: {e}")
                    continue
            
            # Verify transfer to payment recipient
            valid_transfer = None
            for event in transfer_events:
                if (event['from'].lower() == from_address.lower() and
                    event['to'].lower() == PAYMENT_RECIPIENT_WALLET.lower() and
                    event['amount'] >= expected_amount):
                    valid_transfer = event
                    break
            
            if valid_transfer:
                return {
                    "valid": True,
                    "from": valid_transfer['from'],
                    "to": valid_transfer['to'],
                    "amount": valid_transfer['amount'],
                    "tx_hash": tx_hash,
                    "block_number": tx_receipt['blockNumber']
                }
            else:
                return {
                    "valid": False,
                    "error": f"No valid transfer found. Expected {expected_amount} MCW from {from_address} to {PAYMENT_RECIPIENT_WALLET}"
                }
        
        except Exception as e:
            logger.error(f"Error verifying payment: {e}")
            return {
                "valid": False,
                "error": str(e)
            }
    
    def mint_and_send_nft(
        self,
        recipient_address: str,
        nft_metadata: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Mint and send NFT to recipient
        
        🔴 MOCK MODE: If NFT contract is not configured, returns mock data
        🟢 PRODUCTION: Actually mints and sends NFT on-chain
        
        Args:
            recipient_address: Address to receive the NFT
            nft_metadata: Metadata for the NFT (name, image, attributes, etc.)
        
        Returns:
            Dict with minting result
        """
        try:
            # Check if in mock mode
            if not self.nft_contract or not self.minter_account:
                logger.warning("NFT contract or minter not configured. Running in MOCK mode.")
                return self._mock_mint_nft(recipient_address, nft_metadata)
            
            # PRODUCTION MODE: Actual on-chain minting
            return self._real_mint_nft(recipient_address, nft_metadata)
        
        except Exception as e:
            logger.error(f"Error minting NFT: {e}")
            raise
    
    def _mock_mint_nft(self, recipient_address: str, nft_metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Mock NFT minting for testing"""
        mock_token_id = random.randint(1, 1000000)
        mock_tx_hash = f"0x{uuid.uuid4().hex[:64]}"
        
        logger.info(f"🔴 MOCK: Minting NFT #{mock_token_id} to {recipient_address}")
        
        return {
            "success": True,
            "mode": "MOCK",
            "token_id": mock_token_id,
            "recipient": recipient_address,
            "tx_hash": mock_tx_hash,
            "metadata": nft_metadata,
            "message": "Mock NFT minted. Configure NFT_CONTRACT_ADDRESS and deploy contract for production."
        }
    
    def _real_mint_nft(self, recipient_address: str, nft_metadata: Dict[str, Any]) -> Dict[str, Any]:
        """Real on-chain NFT minting
        
        NOTE: The actual function name and parameters depend on your NFT contract.
        Common patterns:
        - mint(address to, uint256 tokenId)
        - safeMint(address to, string memory uri)
        - mintWithMetadata(address to, string memory metadataURI)
        
        Adjust the contract call based on your deployed contract.
        """
        try:
            checksum_recipient = Web3.to_checksum_address(recipient_address)
            
            # Get current nonce
            nonce = self.w3.eth.get_transaction_count(self.minter_account.address)
            
            # TODO: Upload metadata to IPFS and get URI
            # For now, using a placeholder
            token_uri = f"ipfs://placeholder/{uuid.uuid4().hex}"
            
            # Build transaction
            # NOTE: Adjust function name based on your contract
            tx = self.nft_contract.functions.safeMint(
                checksum_recipient,
                token_uri
            ).build_transaction({
                'from': self.minter_account.address,
                'nonce': nonce,
                'gas': GAS_LIMIT,
                'gasPrice': int(self.w3.eth.gas_price * GAS_PRICE_MULTIPLIER),
                'chainId': WORLD_CHAIN_CONFIG['chain_id']
            })
            
            # Sign transaction
            signed_tx = self.w3.eth.account.sign_transaction(tx, self.minter_account.key)
            
            # Send transaction
            tx_hash = self.w3.eth.send_raw_transaction(signed_tx.raw_transaction)
            
            # Wait for receipt
            logger.info(f"Waiting for NFT mint transaction: {tx_hash.hex()}")
            tx_receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
            
            if tx_receipt['status'] != 1:
                raise Exception("NFT minting transaction failed")
            
            # Try to get token ID from event logs
            token_id = None
            for log in tx_receipt['logs']:
                try:
                    # Transfer event: Transfer(address indexed from, address indexed to, uint256 indexed tokenId)
                    if len(log['topics']) >= 4:
                        if log['topics'][0].hex() == self.w3.keccak(text='Transfer(address,address,uint256)').hex():
                            token_id = int(log['topics'][3].hex(), 16)
                            break
                except:
                    continue
            
            logger.info(f"🟢 SUCCESS: NFT #{token_id} minted to {recipient_address}")
            
            return {
                "success": True,
                "mode": "PRODUCTION",
                "token_id": token_id,
                "recipient": recipient_address,
                "tx_hash": tx_hash.hex(),
                "block_number": tx_receipt['blockNumber'],
                "metadata": nft_metadata,
                "token_uri": token_uri
            }
        
        except Exception as e:
            logger.error(f"Error in real NFT minting: {e}")
            raise
    
    def get_nfts_by_wallet(self, wallet_address: str) -> List[Dict[str, Any]]:
        """Get all NFTs owned by a wallet
        
        🔴 MOCK MODE: Returns mock data
        🟢 PRODUCTION: Queries blockchain for actual NFTs
        
        Args:
            wallet_address: Wallet address to query
        
        Returns:
            List of NFT data
        """
        try:
            if not self.nft_contract:
                logger.warning("NFT contract not configured. Running in MOCK mode.")
                return self._mock_get_nfts(wallet_address)
            
            return self._real_get_nfts(wallet_address)
        
        except Exception as e:
            logger.error(f"Error getting NFTs: {e}")
            return []
    
    def _mock_get_nfts(self, wallet_address: str) -> List[Dict[str, Any]]:
        """Mock NFT retrieval"""
        # Return empty list in mock mode
        # In production, this will query the actual blockchain
        return []
    
    def _real_get_nfts(self, wallet_address: str) -> List[Dict[str, Any]]:
        """Real NFT retrieval from blockchain
        
        NOTE: This is a basic implementation. For production, consider:
        1. Using The Graph protocol for efficient querying
        2. Caching results in database
        3. Using Alchemy/Moralis NFT APIs
        """
        try:
            checksum_address = Web3.to_checksum_address(wallet_address)
            
            # Get NFT balance
            balance = self.nft_contract.functions.balanceOf(checksum_address).call()
            
            if balance == 0:
                return []
            
            nfts = []
            
            # NOTE: This is inefficient for large collections
            # Consider using events or external indexing service
            # Here we assume tokenOfOwnerByIndex function exists (ERC721Enumerable)
            for i in range(balance):
                try:
                    token_id = self.nft_contract.functions.tokenOfOwnerByIndex(
                        checksum_address, i
                    ).call()
                    
                    token_uri = self.nft_contract.functions.tokenURI(token_id).call()
                    
                    nfts.append({
                        'token_id': token_id,
                        'token_uri': token_uri,
                        'owner': wallet_address
                    })
                except Exception as e:
                    logger.warning(f"Error getting token at index {i}: {e}")
                    continue
            
            return nfts
        
        except Exception as e:
            logger.error(f"Error in real NFT retrieval: {e}")
            return []
    
    def get_service_status(self) -> Dict[str, Any]:
        """Get Web3 service status"""
        config_status = get_config_status()
        
        status = {
            "blockchain_connected": self.is_connected,
            "configuration": config_status,
            "contracts": {
                "mcw_token": {
                    "address": MCW_TOKEN_ADDRESS,
                    "configured": True
                },
                "nft_contract": {
                    "address": NFT_CONTRACT_ADDRESS,
                    "configured": config_status["nft_contract_configured"]
                }
            },
            "minter": {
                "address": NFT_MINTER_ADDRESS,
                "key_configured": config_status["private_key_configured"]
            }
        }
        
        # Try to get chain info
        if self.is_connected:
            try:
                status["chain_id"] = self.w3.eth.chain_id
                status["latest_block"] = self.w3.eth.block_number
            except:
                pass
        
        return status


# Singleton instance
web3_service = Web3Service()
