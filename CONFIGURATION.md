# 🔧 GUIA DE CONFIGURAÇÃO - Sistema de Pagamento MCW e NFTs

## 🟢 STATUS ATUAL

### Configurado e Funcionando:
- ✅ Contrato MCW Token: `0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf`
- ✅ Carteira Minter: `0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`
- ✅ Private Key Minter: Configurada no `.env`
- ✅ Carteira Destino Pagamento: `0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2`
- ✅ Rede: World Chain Mainnet (Chain ID: 480)
- ✅ Conexão RPC: Funcionando

### 🔴 Pendente (MOCK MODE):
- ❌ Contrato NFT não deployado
- Sistema funciona em **MOCK MODE** até deploy do contrato NFT

---

## 📂 1. ARQUIVOS PRINCIPAIS

### Backend:
```
/app/backend/
├── blockchain_config.py      # Configurações blockchain
├── web3_service.py           # Serviço Web3 (pagamentos, NFTs)
├── server.py                 # Endpoints API
├── .env                      # Variáveis secretas
└── requirements.txt          # Dependências Python
```

### Frontend:
```
/app/frontend/src/
├── hooks/
│   └── useWeb3Contracts.js    # Hook para interação Web3
├── components/
│   ├── MCWPaymentFlow.js      # Componente de pagamento
│   └── MyNFTCollection.js     # Coleção de NFTs
└── App.js                     # Aplicação principal
```

---

## 🔐 2. VARIÁVEIS DE AMBIENTE

### `/app/backend/.env`

```bash
# MongoDB
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"

# ===== BLOCKCHAIN CONFIGURATION =====

# 🔴 NFT Contract Address (ERC-721)
# TODO: Após deployar o contrato NFT, adicione o endereço aqui
NFT_CONTRACT_ADDRESS="0x0000000000000000000000000000000000000000"

# 🔒 NFT Minter Private Key
# ATENÇÃO: Manter em segredo! Nunca commitar no git!
NFT_MINTER_PRIVATE_KEY="e1949dd4156a4d27346f4f49c84970f51175a29e4368a10113e18c1279f229e"
```

### Variáveis Protegidas (Já configuradas no código):
```python
MCW_TOKEN_ADDRESS = "0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf"
PAYMENT_RECIPIENT_WALLET = "0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2"
NFT_MINTER_ADDRESS = "0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e"
MCW_PAYMENT_AMOUNT = 5000  # 5.000 MCW por NFT
```

---

## 🎯 3. FLUXO DE FUNCIONAMENTO

### Como Funciona Atualmente (MOCK MODE):

1. **Usuário conecta carteira** (MetaMask)
2. **Sistema verifica saldo MCW** da carteira
3. **Usuário clica em "Pagar 5.000 MCW e Receber NFT"**
4. **MetaMask abre** para confirmar transação
5. **5.000 MCW são enviados** para: `0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2`
6. **Backend verifica pagamento** on-chain
7. **Sistema seleciona NFT aleatório** baseado em raridade
8. **🔴 MOCK: NFT é "simulado"** (salvo no DB, mas não mintado on-chain)
9. **Usuário vê NFT na sua coleção**

### Como Funcionará (PRODUCTION MODE):

Igual ao MOCK, mas no passo 8:
8. **🟢 PRODUCTION: NFT é mintado on-chain** e enviado para carteira do usuário

---

## 🚀 4. MIGRAR DE MOCK PARA PRODUCTION

### Passo 1: Deploy do Contrato NFT

Você precisa deployar um contrato ERC-721 na World Chain Mainnet.

**Veja o arquivo `CONTRACT_DEPLOYMENT.md`** para contrato exemplo.

### Passo 2: Atualizar Endereço do Contrato

Após deploy, edite `/app/backend/.env`:

```bash
# Substitua pelo endereço real do seu contrato NFT
NFT_CONTRACT_ADDRESS="0xSEU_CONTRATO_NFT_AQUI"
```

### Passo 3: Verificar ABI do Contrato

Edite `/app/backend/blockchain_config.py` e ajuste o `ERC721_ABI` se necessário.

O ABI atual assume que o contrato tem a função:
```solidity
function safeMint(address to, string memory uri) public returns (uint256)
```

Se seu contrato usar outro nome ou parâmetros, ajuste em `/app/backend/web3_service.py` linha ~180.

### Passo 4: Dar Permissão de Mint

A carteira minter (`0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`) precisa ter permissão de mint no contrato.

No contrato, execute:
```solidity
grantRole(MINTER_ROLE, 0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e)
```

Ou se for owner-based:
```solidity
addMinter(0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e)
```

### Passo 5: Abastecer Carteira Minter com WLD

Envie WLD para a carteira minter para pagar gas fees:
```
Carteira: 0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e
Quantidade sugerida: 5-10 WLD (suficiente para centenas de NFTs)
```

### Passo 6: Reiniciar Backend

```bash
sudo supervisorctl restart backend
```

### Passo 7: Verificar Status

Acesse: `http://localhost:8001/api/blockchain/status`

Deve mostrar:
```json
{
  "configuration": {
    "mode": "PRODUCTION",
    "nft_contract_configured": true
  }
}
```

---

## 📊 5. ENDPOINTS DA API

### Status do Sistema:
```
GET /api/blockchain/status
```
Retorna status da conexão e configurações.

### Saldo MCW:
```
GET /api/blockchain/balance/{wallet_address}
```
Retorna saldo MCW de uma carteira.

### Verificar Pagamento:
```
POST /api/payment/verify
Body: {
  "tx_hash": "0x...",
  "wallet_address": "0x..."
}
```
Verifica se um pagamento MCW foi realizado.

### Mintar NFT:
```
POST /api/nft/mint
Body: {
  "wallet_address": "0x...",
  "payment_tx_hash": "0x..."
}
```
Cria e envia NFT após verificar pagamento.

### NFTs da Carteira:
```
GET /api/nft/wallet/{wallet_address}
```
Retorna NFTs do banco de dados e blockchain.

### Configuração de Pagamento:
```
GET /api/payment/config
```
Retorna endereços e valores de pagamento.

---

## 🔒 6. SEGURANÇA

### Private Key:
- ✅ Armazenada em `.env` (nunca commitada)
- ✅ Carteira separada só para minting
- ✅ Manter apenas WLD suficiente para gas

### Recomendações:
1. Monitorar saldo WLD da carteira minter
2. Implementar rate limiting nos endpoints
3. Adicionar webhook para notificações
4. Fazer backup regular do banco de dados
5. Implementar logging de transações

---

## 🛠️ 7. TROUBLESHOOTING

### "NFT em MOCK MODE":
- Significa que o contrato NFT não foi deployado
- Siga os passos da seção 4 para migrar

### "Pagamento não verificado":
- Verifique se enviou para o endereço correto
- Verifique se enviou 5.000 MCW (exatos)
- Aguarde algumas confirmações de bloco

### "Erro ao mintar NFT":
- Verifique se contrato está deployado
- Verifique se minter tem permissão
- Verifique se há WLD para gas

### "Conexão blockchain falhou":
- RPC pode estar temporáriamente indisponível
- Tente novamente em alguns minutos
- Considere usar RPC alternativo

---

## 📝 8. PRÓXIMOS PASSOS

1. **Deploy do Contrato NFT** (veja CONTRACT_DEPLOYMENT.md)
2. **Configurar IPFS** para metadados NFT
3. **Implementar metadata dinâmica** com imagens únicas
4. **Adicionar sistema de reveal** (NFT misterioso → reveal)
5. **Integrar The Graph** para indexação de NFTs
6. **Adicionar marketplace** para trading

---

## 📞 SUPORTE

Para questões:
1. Verifique logs: `tail -f /var/log/supervisor/backend.err.log`
2. Teste endpoints: Use Postman ou curl
3. Verifique blockchain: https://worldscan.org

---

**🟢 Sistema Funcional em MOCK MODE**  
**🟡 Pronto para PRODUCTION após deploy do NFT**
