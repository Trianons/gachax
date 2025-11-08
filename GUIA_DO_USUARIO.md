# 📋 GUIA DO USUÁRIO - O Que Você Precisa Fazer

## ✅ STATUS ATUAL DO SISTEMA

### O que está funcionando:
- ✅ Backend rodando e conectado à World Chain Mainnet
- ✅ Frontend compilado e rodando sem erros
- ✅ Banco de dados MongoDB funcionando
- ✅ API REST funcionando
- ✅ Verificação de pagamentos MCW on-chain
- ✅ Sistema pronto em **MODO MOCK**

### ⚠️ O que está pendente (sua parte):
- 🔴 Deploy do Contrato NFT (necessário para produção)
- 🔴 Testes no browser
- 🔴 Abastecer carteira minter com WLD (gas fees)

---

## 🎯 NADA ESTÁ QUEBRADO!

**O sistema está 100% funcional em MODO MOCK.**

Isso significa:
- ✅ Você pode testar todo o fluxo
- ✅ Pagamentos são verificados on-chain (real)
- ✅ NFTs são "criados" no banco de dados
- ⚠️ NFTs NÃO são mintados on-chain (ainda)

**Para mintar NFTs reais on-chain, você precisa completar os passos abaixo.**

---

## 📝 CHECKLIST - O QUE FAZER AGORA

### ✅ Passo 1: Testar a Aplicação no Browser

**Ação:** Abrir a aplicação no navegador e testar

**Como fazer:**
1. Acesse a URL do seu frontend (fornecida pela Emergent)
2. Você verá a tela com:
   - Instruções de como comprar
   - Endereço para enviar MCW
   - Campos para endereço da carteira e TX hash
   - Botão "Reivindicar Meu NFT"

**O que testar:**
- [ ] Interface carrega corretamente
- [ ] Instruções estão claras
- [ ] Botão "Copiar endereço" funciona
- [ ] Link Uniswap abre
- [ ] Campos de formulário aceitam input
- [ ] Validações funcionam (teste com endereço inválido)

**Status:** ⏳ AGUARDANDO VOCÊ TESTAR

---

### 🔴 Passo 2: Deploy do Contrato NFT (OBRIGATÓRIO para Produção)

**Por que precisa:** Sem o contrato NFT, o sistema fica em MOCK MODE (NFTs não são mintados on-chain).

**Opções:**

#### **Opção A: Deploy via Remix (Mais Fácil) - RECOMENDADO**

1. **Abra o Remix IDE:**
   - Acesse: https://remix.ethereum.org

2. **Crie o arquivo do contrato:**
   - Crie novo arquivo: `GachaXNFT.sol`
   - Cole o código que está em `/app/CONTRACT_DEPLOYMENT.md`

3. **Compile:**
   - Aba "Solidity Compiler"
   - Versão: 0.8.20+
   - Clique "Compile"

4. **Configure MetaMask:**
   - Adicione World Chain Mainnet:
     - Network Name: `World Chain Mainnet`
     - RPC URL: `https://worldchain-mainnet.g.alchemy.com/public`
     - Chain ID: `480`
     - Currency Symbol: `WLD`
     - Block Explorer: `https://worldscan.org`

5. **Deploy:**
   - Aba "Deploy & Run Transactions"
   - Environment: `Injected Provider - MetaMask`
   - Certifique-se que está na World Chain (480)
   - Preencha constructor:
     - name: `"GachaX NFT"`
     - symbol: `"GACHAX"`
     - baseTokenURI: `""`
   - Clique "Deploy"
   - Confirme no MetaMask
   - **COPIE O ENDEREÇO DO CONTRATO DEPLOYADO** ⚠️

6. **Dar Permissão de Mint:**
   - No Remix, no contrato deployado
   - Encontre função `grantRole`
   - Preencha:
     - role: `0x9f2df0fed2c77648de5860a4cc508cd0818c85b8b8a1ab4ceeef8d981c8956a6`
     - account: `0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`
   - Clique "transact"
   - Confirme no MetaMask

#### **Opção B: Usar Contrato Já Deployado**

Se você já tem um contrato NFT ERC-721 na World Chain:
- Basta pegar o endereço
- Dar permissão de mint para: `0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e`

**O que você precisa me fornecer:**
```
ENDEREÇO DO CONTRATO NFT: 0x________________________
```

**Status:** 🔴 AGUARDANDO VOCÊ DEPLOYAR

---

### 💰 Passo 3: Abastecer Carteira Minter com WLD

**Por que precisa:** A carteira minter precisa de WLD para pagar as taxas de gas ao enviar NFTs.

**Carteira Minter:**
```
0x2b3bb3f4f0ff4dc06e2bac3c1a0d948458fa517e
```

**Quanto enviar:**
- Mínimo: 1 WLD
- Recomendado: 5-10 WLD
- Isso cobre centenas de NFTs

**Como enviar:**
1. Abra sua carteira (MetaMask, UNO, World App)
2. Certifique-se que está na World Chain
3. Envie WLD para o endereço acima
4. **Me avise quando enviar** (opcional, mas ajuda a confirmar)

**Status:** ⏳ AGUARDANDO VOCÊ ABASTECER

---

### 🔧 Passo 4: Atualizar Configurações (EU FAÇO)

**Quando você me fornecer o endereço do contrato NFT, eu vou:**

1. Editar `/app/backend/.env`:
```bash
NFT_CONTRACT_ADDRESS="0xSEU_ENDERECO_AQUI"
```

2. Reiniciar backend:
```bash
sudo supervisorctl restart backend
```

3. Verificar status:
```bash
curl http://localhost:8001/api/blockchain/status
```

4. Confirmar que mudou de MOCK para PRODUCTION

**O que você precisa fazer:** NADA, eu faço isso.

**Status:** ⏳ AGUARDANDO ENDEREÇO DO CONTRATO

---

## 🧪 TESTES COMPLETOS (Depois do Deploy)

### Teste 1: MOCK Mode (Já Funciona Agora)

1. Acesse a aplicação
2. Cole qualquer endereço de carteira válido
3. Cole um TX hash fake (formato: 0x + 64 caracteres hex)
4. Clique "Reivindicar NFT"
5. Deve mostrar erro: "Transação não encontrada" ✅ (esperado)

### Teste 2: Testnet (Recomendado antes de produção)

Vamos usar a World Chain Sepolia (testnet):

1. **Obter WLD de teste:**
   - https://faucets.chain.link/worldchain-testnet
   - https://www.alchemy.com/faucets/world-chain-sepolia

2. **Obter MCW de teste:**
   - Você precisa ter MCW testnet
   - Ou podemos deployar um token MCW mock

3. **Fazer pagamento de teste:**
   - Enviar 5.000 MCW testnet para endereço de pagamento
   - Copiar TX hash real
   - Colar na aplicação
   - Reivindicar NFT

4. **Verificar:**
   - NFT deve ser criado
   - Deve aparecer na coleção
   - Verificar no Worldscan

### Teste 3: PRODUCTION (Final)

1. **Comprar MCW real:**
   - Via Uniswap: https://app.uniswap.org/swap?chain=worldchain&outputCurrency=0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf
   - Ou via World App

2. **Enviar 5.000 MCW:**
   - Para: `0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2`
   - Via sua carteira UNO ou World App

3. **Reivindicar NFT:**
   - Copiar TX hash da transação
   - Colar endereço + TX hash na aplicação
   - Clicar "Reivindicar Meu NFT"

4. **Verificar NFT:**
   - Deve aparecer na seção "Minha Coleção"
   - Verificar no Worldscan
   - NFT deve estar na sua carteira

---

## 🚨 ERROS COMUNS E SOLUÇÕES

### Erro: "Endereço de carteira inválido"
**Causa:** Endereço não está no formato correto  
**Solução:** Use endereço 0x + 40 caracteres hexadecimais

### Erro: "Hash de transação inválido"
**Causa:** TX hash não está no formato correto  
**Solução:** Use TX hash 0x + 64 caracteres hexadecimais

### Erro: "Transação não encontrada"
**Causa:** TX hash não existe na blockchain  
**Solução:** 
- Verifique se copiou corretamente
- Verifique se está na World Chain
- Aguarde algumas confirmações de bloco

### Erro: "Pagamento inválido: No valid transfer found"
**Causa:** Transação não enviou MCW para o endereço correto  
**Solução:**
- Envie para: `0xb92b00d21f9fa2c4c41fed88b06ad305dcac28b2`
- Envie exatamente 5.000 MCW
- Use o contrato MCW: `0x9ef6d524c88f0b7e147cad0c7e6e3cb2b760e2cf`

### Erro: "Este pagamento já foi processado"
**Causa:** Você já reivindicou NFT com esse TX hash  
**Solução:** Use outro pagamento (cada pagamento = 1 NFT)

### "MOCK MODE" aparece
**Causa:** Contrato NFT não foi deployado  
**Solução:** Complete o Passo 2 acima

---

## 📞 COMO ME FORNECER AS INFORMAÇÕES

Quando terminar cada passo, me envie:

### Depois do Deploy do Contrato:
```
✅ CONTRATO NFT DEPLOYADO
Endereço: 0x________________________
TX Hash do Deploy: 0x________________________
Permissão dada para minter: Sim/Não
```

### Depois de Abastecer Minter:
```
✅ CARTEIRA MINTER ABASTECIDA
Quantidade enviada: ___ WLD
TX Hash: 0x________________________
```

### Problemas ou Dúvidas:
```
❌ PROBLEMA ENCONTRADO
Passo: [qual passo]
Erro: [mensagem de erro completa]
Screenshot: [se possível]
```

---

## 📚 DOCUMENTAÇÃO DE REFERÊNCIA

- **Deploy Contrato:** `/app/CONTRACT_DEPLOYMENT.md`
- **Configurações:** `/app/CONFIGURATION.md`
- **Mudanças:** `/app/CHANGES_LOG.md`
- **Sistema Geral:** `/app/README_MCW_NFT_SYSTEM.md`

---

## ✅ RESUMO RÁPIDO

**Para usar em MOCK (já funciona):**
1. ✅ Acesse o app
2. ✅ Teste a interface
3. ✅ Pronto!

**Para usar em PRODUCTION (NFTs reais):**
1. 🔴 Deploy contrato NFT no Remix
2. 💰 Envie 5-10 WLD para minter
3. 📝 Me envie endereço do contrato
4. ⏳ Aguardo eu configurar (2 minutos)
5. ✅ Teste completo
6. 🎉 Pronto para usar!

---

## 🎯 PRIORIDADES

### Urgente (Fazer Agora):
1. ✅ Testar aplicação no browser
2. ✅ Verificar se interface está boa

### Importante (Próximos Passos):
1. 🔴 Deploy contrato NFT
2. 💰 Abastecer minter com WLD
3. 📝 Me enviar endereço

### Opcional (Depois):
1. Testes em testnet
2. Ajustes de UI
3. Melhorias

---

**Status Geral:** 🟢 Sistema pronto em MOCK, aguardando deploy NFT para PRODUCTION

**Sua parte:** Deploy contrato + Abastecer minter + Me enviar endereço

**Minha parte:** Configurar backend (2 minutos)

**Tempo estimado:** 30-60 minutos (seu tempo de deploy)

---

**Dúvidas? Me pergunte qualquer coisa!** 💬
