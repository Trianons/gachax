# 🎮 Sistema de Pagamento MCW e NFTs - GachaX

## 📋 Vis\u00e3o Geral

Sistema completo de pagamento com MCW Token e distribui\u00e7\u00e3o autom\u00e1tica de NFTs na **World Chain Mainnet**.

### ✅ O que foi implementado:

1. **Backend (Python/FastAPI)**:
   - Conex\u00e3o com World Chain Mainnet via Web3
   - Verifica\u00e7\u00e3o de pagamentos MCW on-chain
   - Sistema de minting e distribui\u00e7\u00e3o de NFTs
   - Endpoints RESTful para todas as opera\u00e7\u00f5es

2. **Frontend (React + ethers.js)**:
   - Conex\u00e3o de carteira (MetaMask)
   - Verifica\u00e7\u00e3o de saldo MCW
   - Fluxo completo de pagamento
   - Visualiza\u00e7\u00e3o da cole\u00e7\u00e3o de NFTs

3. **Integra\u00e7\u00e3o Web3**:
   - Contrato MCW: `0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf`
   - Pagamento: 5.000 MCW → `0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2`
   - Carteira Minter: `0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`

---

## 🚀 Status Atual

### 🟢 Funcionando:
- ✅ Conex\u00e3o com World Chain Mainnet
- ✅ Verifica\u00e7\u00e3o de saldo MCW
- ✅ Pagamento MCW on-chain
- ✅ Verifica\u00e7\u00e3o de transa\u00e7\u00f5es
- ✅ Sele\u00e7\u00e3o aleat\u00f3ria de NFT baseada em raridade

### 🔴 MOCK MODE (Pendente configura\u00e7\u00e3o):
- ⚠️ Minting de NFT (funciona em modo simulado)
- ⚠️ Contrato NFT n\u00e3o deployado ainda

**O sistema est\u00e1 100% funcional em MOCK MODE.**  
Ap\u00f3s deploy do contrato NFT, migra automaticamente para PRODUCTION.

---

## 📂 Arquivos Criados/Modificados

### Backend:
```
/app/backend/
├── blockchain_config.py          # ✅ NOVO - Config blockchain
├── web3_service.py                # ✅ NOVO - Servi\u00e7o Web3
├── server.py                      # ✏️ MODIFICADO - Novos endpoints
├── .env                           # ✏️ MODIFICADO - Private key
└── requirements.txt               # ✏️ MODIFICADO - web3, eth-account
```

### Frontend:
```
/app/frontend/src/
├── hooks/
│   └── useWeb3Contracts.js        # ✅ NOVO - Hook Web3
├── components/
│   ├── MCWPaymentFlow.js          # ✅ NOVO - Componente pagamento
│   └── MyNFTCollection.js         # ✅ NOVO - Cole\u00e7\u00e3o NFTs
└── App.js                         # ✏️ MODIFICADO - Integra\u00e7\u00e3o
```

### Documenta\u00e7\u00e3o:
```
/app/
├── CONFIGURATION.md               # ✅ NOVO - Guia completo
└── CONTRACT_DEPLOYMENT.md         # ✅ NOVO - Deploy NFT
```

---

## 🎯 Como Funciona

### Fluxo Completo:

1. **Usu\u00e1rio conecta carteira** (MetaMask)
2. **Sistema mostra saldo MCW** do usu\u00e1rio
3. **Usu\u00e1rio clica "Pagar 5.000 MCW"**
4. **MetaMask abre para confirma\u00e7\u00e3o**
5. **5.000 MCW enviados** para carteira de recebimento
6. **Backend verifica pagamento** on-chain
7. **NFT aleat\u00f3rio selecionado** (baseado em raridade)
8. **🔴 MOCK: NFT simulado** / **🟢 PRODUCTION: NFT mintado on-chain**
9. **NFT aparece na cole\u00e7\u00e3o do usu\u00e1rio**

---

## 🔧 Configura\u00e7\u00f5es

### Vari\u00e1veis de Ambiente (`/app/backend/.env`):

```bash
# \ud83d\udd34 Pendente: Endere\u00e7o do contrato NFT
NFT_CONTRACT_ADDRESS=\"0x0000000000000000000000000000000000000000\"

# \ud83d\udd12 J\u00e1 configurada: Private key da carteira minter
NFT_MINTER_PRIVATE_KEY=\"e1949dd4156a4d27346f4f49c84970f51175a29e4368a10113e18c1279f229e\"
```

### Endere\u00e7os Hardcoded (seguros):
```python
MCW_TOKEN = \"0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf\"
PAYMENT_RECIPIENT = \"0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2\"
MINTER_WALLET = \"0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e\"
```

---

## 🚀 Pr\u00f3ximos Passos (Para Produ\u00e7\u00e3o Real)

### 1. Deploy do Contrato NFT

Veja instru\u00e7\u00f5es completas em: **`CONTRACT_DEPLOYMENT.md`**

Resumo:
- Usar Remix ou Hardhat
- Deploy na World Chain Mainnet
- Copiar endere\u00e7o do contrato

### 2. Configurar Endere\u00e7o NFT

Editar `/app/backend/.env`:
```bash
NFT_CONTRACT_ADDRESS=\"0xSEU_CONTRATO_AQUI\"
```

### 3. Dar Permiss\u00e3o de Mint

No contrato deployado:
```solidity
grantRole(MINTER_ROLE, 0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e)
```

### 4. Abastecer Carteira Minter

Enviar WLD para gas fees:
```
Para: 0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e
Quantidade: 5-10 WLD
```

### 5. Reiniciar Backend

```bash
sudo supervisorctl restart backend
```

### 6. Verificar

```bash
curl http://localhost:8001/api/blockchain/status
```

Deve mostrar: `"mode": "PRODUCTION"`

---

## 🧪 Testes

### Backend:

```bash
# Status da blockchain
curl http://localhost:8001/api/blockchain/status

# Saldo MCW
curl http://localhost:8001/api/blockchain/balance/0xSUA_CARTEIRA

# Config de pagamento
curl http://localhost:8001/api/payment/config
```

### Frontend:

1. Acesse o aplicativo
2. Conecte carteira MetaMask
3. Verifique saldo MCW
4. Tente fazer pagamento (em testnet primeiro!)

---

## 📚 Documenta\u00e7\u00e3o Completa

- **`CONFIGURATION.md`**: Guia detalhado de configura\u00e7\u00e3o
- **`CONTRACT_DEPLOYMENT.md`**: Como deployar contrato NFT
- **`README_MCW_NFT_SYSTEM.md`**: Este arquivo

---

## 🔐 Seguran\u00e7a

### ✅ Implementado:
- Private key em vari\u00e1vel de ambiente
- Carteira minter separada
- Verifica\u00e7\u00e3o on-chain de pagamentos
- Prote\u00e7\u00e3o contra double-spend

### 🛡️ Recomenda\u00e7\u00f5es:
1. Manter apenas WLD necess\u00e1rio na carteira minter
2. Monitorar saldo regularmente
3. Implementar rate limiting
4. Adicionar logs de auditoria
5. Fazer backup do banco de dados

---

## 🆘 Troubleshooting

### Problema: "MOCK MODE"
**Solu\u00e7\u00e3o**: Deploy contrato NFT (veja CONTRACT_DEPLOYMENT.md)

### Problema: "Saldo MCW insuficiente"
**Solu\u00e7\u00e3o**: Compre MCW ou use faucet (testnet)

### Problema: "Erro ao verificar pagamento"
**Solu\u00e7\u00e3o**: 
- Verificar se enviou para endere\u00e7o correto
- Aguardar confirma\u00e7\u00f5es de bloco
- Verificar no Worldscan

### Problema: "Erro ao mintar NFT"
**Solu\u00e7\u00e3o**:
- Verificar se contrato est\u00e1 deployado
- Verificar permiss\u00e3o MINTER_ROLE
- Verificar saldo WLD para gas

---

## 📊 Endpoints API

| Endpoint | M\u00e9todo | Descri\u00e7\u00e3o |
|----------|--------|-------------|
| `/api/blockchain/status` | GET | Status do sistema |
| `/api/blockchain/balance/{address}` | GET | Saldo MCW |
| `/api/payment/verify` | POST | Verificar pagamento |
| `/api/nft/mint` | POST | Mintar NFT |
| `/api/nft/wallet/{address}` | GET | NFTs da carteira |
| `/api/payment/config` | GET | Configura\u00e7\u00f5es |

---

## 🎨 UI/UX

### Componentes:
- **MCWPaymentFlow**: Bot\u00e3o de pagamento com status
- **MyNFTCollection**: Grid de NFTs com raridades
- **Loading states**: Feedback visual em todas as opera\u00e7\u00f5es
- **Toast notifications**: Notifica\u00e7\u00f5es de sucesso/erro

---

## 🏗️ Arquitetura

```
┌─────────────┐
│   Frontend  │ (React + ethers.js)
│  - Carteira │
│  - Pagamento│
│  - NFTs     │
└──────┬──────┘
       │
       ↓ API REST
┌──────┴────────┐
│   Backend     │ (FastAPI + Web3.py)
│  - Verifica   │
│  - Minta      │
│  - DB         │
└──────┬────────┘
       │
       ↓ RPC
┌──────┴────────────┐
│  World Chain      │
│  - MCW Token      │
│  - NFT Contract   │
└───────────────────┘
```

---

## ✨ Features

- ✅ Pagamento on-chain com MCW
- ✅ Sele\u00e7\u00e3o aleat\u00f3ria de raridade
- ✅ Distribui\u00e7\u00e3o autom\u00e1tica de NFTs
- ✅ Verifica\u00e7\u00e3o de transa\u00e7\u00f5es
- ✅ Cole\u00e7\u00e3o de NFTs por carteira
- ✅ Modo Mock para desenvolvimento
- ✅ Migration autom\u00e1tica para produ\u00e7\u00e3o

---

**🟢 Sistema 100% Funcional em MOCK MODE**  
**🟡 Pronto para PRODUCTION ap\u00f3s deploy do NFT Contract**  
**🔵 Documenta\u00e7\u00e3o completa fornecida**

---

*Para d\u00favidas ou suporte, consulte CONFIGURATION.md*
