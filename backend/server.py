from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import random
from web3_service import web3_service
from blockchain_config import MCW_PAYMENT_AMOUNT, PAYMENT_RECIPIENT_WALLET

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class RarityTier(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    tier: int
    name: str
    probability: float
    color: str
    description: str

class NFTItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    rarity_tier: int
    rarity_name: str
    image_url: str
    features: List[str]
    benefits: List[str]
    probability: float
    blockchain: str = "World Chain"

class GachaPullRequest(BaseModel):
    wallet_address: str
    token_type: str  # "WLD" or "MCW"
    amount: int = 1  # Number of pulls

class GachaPullResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wallet_address: str
    nft_item: NFTItem
    transaction_hash: str
    random_seed: int
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NetworkInfo(BaseModel):
    chain_id: int
    name: str
    rpc_url: str
    currency_symbol: str
    block_explorer: str

class TokenInfo(BaseModel):
    symbol: str
    name: str
    address: str
    decimals: int

class PaymentVerificationRequest(BaseModel):
    tx_hash: str
    wallet_address: str

class PaymentVerificationResponse(BaseModel):
    valid: bool
    error: Optional[str] = None
    amount: Optional[float] = None
    from_address: Optional[str] = None
    to_address: Optional[str] = None
    block_number: Optional[int] = None

class NFTMintRequest(BaseModel):
    wallet_address: str
    payment_tx_hash: str

class NFTMintResponse(BaseModel):
    success: bool
    mode: str  # "MOCK" or "PRODUCTION"
    token_id: Optional[int] = None
    nft_item: NFTItem
    recipient: str
    tx_hash: str
    message: Optional[str] = None

# Rarity system configuration
RARITY_TIERS = [
    {"tier": 1, "name": "Básico", "probability": 0.50, "color": "#4A4949", "description": "NFTs comuns com características básicas"},
    {"tier": 2, "name": "Essencial", "probability": 0.30, "color": "#28B2C0", "description": "NFTs essenciais com características aprimoradas"},
    {"tier": 3, "name": "Raro", "probability": 0.15, "color": "#01A891", "description": "NFTs raros com características especiais"},
    {"tier": 4, "name": "Épico", "probability": 0.04, "color": "#D6B74A", "description": "NFTs épicos com características poderosas"},
    {"tier": 5, "name": "Lendário", "probability": 0.01, "color": "#FF0101", "description": "NFTs lendários extremamente raros"}
]

# Mock NFT collection
NFT_COLLECTION = [
    {
        "name": "Cosmic Sphere",
        "description": "Uma esfera cósmica pulsante",
        "rarity_tier": 1,
        "image_url": "https://images.unsplash.com/photo-1614732414444-096e5f1122d5?w=400",
        "features": ["Efeito de brilho suave", "Partículas flutuantes"],
        "benefits": ["Acesso básico à comunidade", "Wallpaper exclusivo"]
    },
    {
        "name": "Crystal Guardian",
        "description": "Um guardião cristalino protetor",
        "rarity_tier": 2,
        "image_url": "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400",
        "features": ["Animação de proteção", "Efeitos de cristal"],
        "benefits": ["Desconto em eventos", "Badge exclusivo", "Acesso prioritário"]
    },
    {
        "name": "Phoenix Rising",
        "description": "Uma fênix renascendo das cinzas",
        "rarity_tier": 3,
        "image_url": "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400",
        "features": ["Animação de fogo", "Efeito de renascimento", "Partículas douradas"],
        "benefits": ["NFT staking rewards", "Acesso a eventos VIP", "Airdrop garantido"]
    },
    {
        "name": "Dragon Emperor",
        "description": "O imperador dragão supremo",
        "rarity_tier": 4,
        "image_url": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400",
        "features": ["Animação 3D complexa", "Aura imperial", "Efeitos de raios"],
        "benefits": ["Staking rewards 2x", "Governança DAO", "Acesso antecipado", "NFT evolution"]
    },
    {
        "name": "Celestial Deity",
        "description": "Uma divindade celestial transcendente",
        "rarity_tier": 5,
        "image_url": "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400",
        "features": ["Animação celestial única", "Efeito de galáxia", "Partículas cósmicas infinitas", "Aura transcendente"],
        "benefits": ["Staking rewards 5x", "Fundador DAO", "Whitelist perpétua", "Revenue sharing", "NFT evolution ilimitada"]
    }
]

def calculate_rarity_from_random(random_value: int) -> int:
    """Calcula a raridade baseado em um valor aleatório usando Chainlink VRF mock"""
    normalized = (random_value % 100) + 1
    
    if normalized <= 50:
        return 1  # Básico
    elif normalized <= 80:  # 50 + 30
        return 2  # Essencial
    elif normalized <= 95:  # 80 + 15
        return 3  # Raro
    elif normalized <= 99:  # 95 + 4
        return 4  # Épico
    else:
        return 5  # Lendário

@api_router.get("/")
async def root():
    return {"message": "GachaX API - Colecionável e Utilitário", "version": "1.0.0"}

@api_router.get("/rarity-tiers", response_model=List[RarityTier])
async def get_rarity_tiers():
    """Retorna todos os níveis de raridade disponíveis"""
    return [RarityTier(**tier) for tier in RARITY_TIERS]

@api_router.get("/nfts/available", response_model=List[NFTItem])
async def get_available_nfts():
    """Retorna todos os NFTs disponíveis com suas probabilidades"""
    nfts = []
    for nft_data in NFT_COLLECTION:
        rarity_tier = next((tier for tier in RARITY_TIERS if tier["tier"] == nft_data["rarity_tier"]), None)
        if rarity_tier:
            nft = NFTItem(
                **nft_data,
                rarity_name=rarity_tier["name"],
                probability=rarity_tier["probability"]
            )
            nfts.append(nft)
    return nfts

@api_router.post("/gacha/pull", response_model=GachaPullResponse)
async def pull_gacha(request: GachaPullRequest):
    """Simula a compra e abertura de um Gachapon (Mock com Chainlink VRF)"""
    try:
        # Mock: Simular geração de número aleatório (Chainlink VRF)
        # Em produção, isso seria substituído pela integração real com Chainlink VRF
        random_seed = random.randint(1, 1000000)
        
        # Calcular raridade baseado no número aleatório
        rarity_tier = calculate_rarity_from_random(random_seed)
        
        # Selecionar NFT da coleção baseado na raridade
        available_nfts = [nft for nft in NFT_COLLECTION if nft["rarity_tier"] == rarity_tier]
        if not available_nfts:
            available_nfts = [NFT_COLLECTION[0]]  # Fallback
        
        selected_nft = random.choice(available_nfts)
        rarity_info = next((tier for tier in RARITY_TIERS if tier["tier"] == rarity_tier), RARITY_TIERS[0])
        
        # Criar NFT item
        nft_item = NFTItem(
            **selected_nft,
            rarity_name=rarity_info["name"],
            probability=rarity_info["probability"]
        )
        
        # Mock: Simular transação na blockchain
        mock_tx_hash = f"0x{uuid.uuid4().hex[:64]}"
        
        # Salvar no banco de dados
        pull_record = {
            "id": str(uuid.uuid4()),
            "wallet_address": request.wallet_address,
            "nft_item": nft_item.model_dump(),
            "transaction_hash": mock_tx_hash,
            "random_seed": random_seed,
            "token_type": request.token_type,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await db.gacha_pulls.insert_one(pull_record)
        
        return GachaPullResponse(
            id=pull_record["id"],
            wallet_address=request.wallet_address,
            nft_item=nft_item,
            transaction_hash=mock_tx_hash,
            random_seed=random_seed
        )
    
    except Exception as e:
        logging.error(f"Error in gacha pull: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/network/info", response_model=NetworkInfo)
async def get_network_info():
    """Retorna informações da rede World Chain"""
    return NetworkInfo(
        chain_id=480,
        name="World Chain",
        rpc_url="https://worldchain-mainnet.g.alchemy.com/public",
        currency_symbol="WLD",
        block_explorer="https://worldscan.org"
    )

@api_router.get("/tokens", response_model=List[TokenInfo])
async def get_tokens():
    """Retorna informações dos tokens aceitos"""
    return [
        TokenInfo(
            symbol="WLD",
            name="Worldcoin",
            address="0xdc6ff44d5d932cbd77b52e5612ba0529dc6226f1",
            decimals=18
        ),
        TokenInfo(
            symbol="MCW",
            name="MCW Token",
            address="0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf",
            decimals=18
        )
    ]

@api_router.get("/faucets")
async def get_faucets():
    """Retorna links para faucets de tokens"""
    return {
        "world_chain_testnet": "https://faucets.chain.link/worldchain-testnet",
        "world_chain_alchemy": "https://www.alchemy.com/faucets/world-chain-sepolia",
        "bridge": "https://bridge.worldchain.org"
    }

@api_router.get("/user/history/{wallet_address}")
async def get_user_history(wallet_address: str):
    """Retorna histórico de pulls de um usuário"""
    history = await db.gacha_pulls.find(
        {"wallet_address": wallet_address},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(100)
    return history

@api_router.get("/blockchain/status")
async def get_blockchain_status():
    """Retorna status da conexão blockchain e configurações"""
    return web3_service.get_service_status()

@api_router.get("/blockchain/balance/{wallet_address}")
async def get_mcw_balance(wallet_address: str):
    """Retorna saldo de MCW de uma carteira"""
    try:
        balance = web3_service.get_mcw_balance(wallet_address)
        return {
            "wallet_address": wallet_address,
            "mcw_balance": balance,
            "required_amount": MCW_PAYMENT_AMOUNT
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/payment/verify", response_model=PaymentVerificationResponse)
async def verify_payment(request: PaymentVerificationRequest):
    """Verifica se um pagamento MCW foi realizado com sucesso
    
    Esta função verifica:
    1. Se a transação existe na blockchain
    2. Se foi bem-sucedida
    3. Se transferiu MCW para a carteira correta
    4. Se o valor é suficiente (5.000 MCW)
    """
    try:
        result = web3_service.verify_mcw_payment(
            tx_hash=request.tx_hash,
            from_address=request.wallet_address,
            expected_amount=MCW_PAYMENT_AMOUNT
        )
        
        return PaymentVerificationResponse(
            valid=result.get("valid", False),
            error=result.get("error"),
            amount=result.get("amount"),
            from_address=result.get("from"),
            to_address=result.get("to"),
            block_number=result.get("block_number")
        )
    except Exception as e:
        logger.error(f"Error verifying payment: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/nft/mint", response_model=NFTMintResponse)
async def mint_nft(request: NFTMintRequest):
    """Cria e envia NFT após pagamento verificado
    
    🔴 MOCK MODE: Se contrato NFT não estiver configurado, retorna dados simulados
    🟢 PRODUCTION: Realmente minta e envia NFT na blockchain
    
    Fluxo:
    1. Verifica pagamento MCW
    2. Seleciona NFT aleatório baseado em raridade
    3. Minta NFT na blockchain
    4. Envia para carteira do pagador
    5. Registra no banco de dados
    """
    try:
        # 1. Verificar pagamento primeiro
        payment_result = web3_service.verify_mcw_payment(
            tx_hash=request.payment_tx_hash,
            from_address=request.wallet_address,
            expected_amount=MCW_PAYMENT_AMOUNT
        )
        
        if not payment_result.get("valid", False):
            raise HTTPException(
                status_code=400,
                detail=f"Pagamento inválido: {payment_result.get('error', 'Unknown error')}"
            )
        
        # Verificar se já foi processado
        existing = await db.nft_mints.find_one({
            "payment_tx_hash": request.payment_tx_hash
        })
        
        if existing:
            raise HTTPException(
                status_code=400,
                detail="Este pagamento já foi processado"
            )
        
        # 2. Gerar NFT aleatório (usando mesma lógica do gacha)
        random_seed = random.randint(1, 1000000)
        rarity_tier = calculate_rarity_from_random(random_seed)
        
        available_nfts = [nft for nft in NFT_COLLECTION if nft["rarity_tier"] == rarity_tier]
        if not available_nfts:
            available_nfts = [NFT_COLLECTION[0]]
        
        selected_nft = random.choice(available_nfts)
        rarity_info = next((tier for tier in RARITY_TIERS if tier["tier"] == rarity_tier), RARITY_TIERS[0])
        
        nft_item = NFTItem(
            **selected_nft,
            rarity_name=rarity_info["name"],
            probability=rarity_info["probability"]
        )
        
        # 3. Mintar NFT na blockchain
        mint_result = web3_service.mint_and_send_nft(
            recipient_address=request.wallet_address,
            nft_metadata={
                "name": nft_item.name,
                "description": nft_item.description,
                "image": nft_item.image_url,
                "attributes": [
                    {"trait_type": "Rarity", "value": nft_item.rarity_name},
                    {"trait_type": "Rarity Tier", "value": nft_item.rarity_tier},
                    {"trait_type": "Blockchain", "value": "World Chain"}
                ]
            }
        )
        
        # 4. Salvar no banco de dados
        mint_record = {
            "id": str(uuid.uuid4()),
            "wallet_address": request.wallet_address,
            "payment_tx_hash": request.payment_tx_hash,
            "nft_mint_tx_hash": mint_result["tx_hash"],
            "token_id": mint_result.get("token_id"),
            "nft_item": nft_item.model_dump(),
            "mode": mint_result["mode"],
            "random_seed": random_seed,
            "payment_amount": payment_result.get("amount"),
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        
        await db.nft_mints.insert_one(mint_record)
        
        return NFTMintResponse(
            success=mint_result["success"],
            mode=mint_result["mode"],
            token_id=mint_result.get("token_id"),
            nft_item=nft_item,
            recipient=request.wallet_address,
            tx_hash=mint_result["tx_hash"],
            message=mint_result.get("message")
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error minting NFT: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/nft/wallet/{wallet_address}")
async def get_wallet_nfts(wallet_address: str):
    """Retorna NFTs da carteira (tanto on-chain quanto registrados no DB)
    
    🔴 MOCK MODE: Retorna apenas NFTs do banco de dados
    🟢 PRODUCTION: Consulta blockchain + banco de dados
    """
    try:
        # Buscar NFTs mintados pelo sistema (do banco de dados)
        db_nfts = await db.nft_mints.find(
            {"wallet_address": wallet_address},
            {"_id": 0}
        ).sort("timestamp", -1).to_list(100)
        
        # Tentar buscar NFTs on-chain
        blockchain_nfts = web3_service.get_nfts_by_wallet(wallet_address)
        
        return {
            "wallet_address": wallet_address,
            "database_nfts": db_nfts,
            "blockchain_nfts": blockchain_nfts,
            "total_count": len(db_nfts) + len(blockchain_nfts)
        }
    except Exception as e:
        logger.error(f"Error getting wallet NFTs: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/payment/config")
async def get_payment_config():
    """Retorna configurações de pagamento"""
    return {
        "mcw_token_address": "0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf",
        "payment_recipient": PAYMENT_RECIPIENT_WALLET,
        "required_amount": MCW_PAYMENT_AMOUNT,
        "chain_id": 480,
        "chain_name": "World Chain Mainnet"
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()