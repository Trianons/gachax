# 🎰 GachaX - Máquina de Gacha NFT

## 📖 Visão Geral

GachaX é uma aplicação descentralizada (dApp) que simula uma máquina de Gachapon onde usuários podem gastar tokens de criptomoeda para receber NFTs aleatórios com diferentes níveis de raridade. O projeto utiliza Chainlink VRF para garantir aleatoriedade verificável na distribuição dos NFTs.

## 🏗️ Arquitetura da Aplicação

### Estrutura do Projeto

```
/app/
├── backend/              # API FastAPI (Python)
│   ├── server.py        # Servidor principal com endpoints
│   ├── requirements.txt # Dependências Python
│   └── .env            # Variáveis de ambiente
├── frontend/            # Interface React
│   ├── src/            # Código fonte React
│   ├── public/         # Arquivos estáticos
│   ├── package.json    # Dependências Node.js
│   └── .env           # Variáveis de ambiente
├── tests/              # Testes automatizados
└── test_result.md      # Registro de testes
```

### Stack Tecnológico

**Backend:**
- **FastAPI** (Python) - Framework web moderno e rápido
- **MongoDB** - Banco de dados NoSQL para histórico
- **Motor** - Driver MongoDB assíncrono

**Frontend:**
- **React 19** - Biblioteca para interface de usuário
- **Tailwind CSS** - Framework CSS utilitário
- **Radix UI** - Componentes acessíveis
- **Axios** - Cliente HTTP

**Blockchain (Planejado):**
- **World Chain** - Rede principal (Chain ID: 480)
- **Base** - Rede alternativa (Layer 2 Ethereum)
- **Chainlink VRF** - Oráculo de aleatoriedade
- **MetaMask** - Carteira Web3

---

## 🔧 Dependências do Backend

### Core Framework

#### **FastAPI (0.110.1)**
**Por que usar:** Framework web moderno para Python que oferece:
- Performance extremamente alta (baseado em Starlette e Pydantic)
- Validação automática de dados
- Documentação automática (Swagger UI)
- Suporte nativo a async/await
- Type hints para melhor desenvolvimento

#### **Uvicorn (0.25.0)**
**Por que usar:** Servidor ASGI de alta performance para executar aplicações FastAPI
- Suporta operações assíncronas
- Compatível com WebSockets
- Rápido e eficiente

### Banco de Dados

#### **Motor (3.3.1)**
**Por que usar:** Driver MongoDB assíncrono oficial
- Permite operações de banco de dados não-bloqueantes
- Integra perfeitamente com FastAPI async
- Melhor performance em aplicações com muitas requisições

#### **PyMongo (4.5.0)**
**Por que usar:** Driver MongoDB síncrono oficial
- Usado em conjunto com Motor
- Fornece tipos e utilitários adicionais
- Biblioteca padrão da indústria para MongoDB

### Validação e Modelos de Dados

#### **Pydantic (≥2.6.4)**
**Por que usar:** Validação de dados usando type hints Python
- Validação automática de entrada/saída de dados
- Serialização/deserialização JSON automática
- Geração automática de schemas OpenAPI
- Excelente integração com FastAPI

#### **Email-validator (≥2.2.0)**
**Por que usar:** Validação robusta de endereços de e-mail
- Usado com Pydantic para validar campos de email
- Verifica sintaxe e domínio
- Suporta IDN (Internationalized Domain Names)

### Segurança e Autenticação

#### **PyJWT (≥2.10.1)**
**Por que usar:** Implementação de JSON Web Tokens
- Autenticação stateless
- Geração e validação de tokens JWT
- Usado para autenticar usuários entre requisições

#### **Bcrypt (4.1.3)**
**Por que usar:** Hashing seguro de senhas
- Algoritmo de hash adaptativo
- Proteção contra ataques de força bruta
- Amplamente testado e confiável

#### **Passlib (≥1.7.4)**
**Por que usar:** Framework de hash de senhas
- Suporta múltiplos algoritmos (incluindo bcrypt)
- API consistente para diferentes métodos de hash
- Fácil migração entre algoritmos

#### **Python-Jose (≥3.3.0)**
**Por que usar:** Implementação de JOSE (JavaScript Object Signing and Encryption)
- Criação e validação de JWTs
- Suporte a múltiplos algoritmos de assinatura
- Compatível com padrões Web

#### **Cryptography (≥42.0.8)**
**Por que usar:** Biblioteca criptográfica de baixo nível
- Operações criptográficas seguras
- Geração de chaves
- Encriptação/decriptação

### Integração com AWS

#### **Boto3 (≥1.34.129)**
**Por que usar:** SDK oficial da AWS para Python
- Integração com serviços AWS (S3, DynamoDB, etc.)
- Upload de imagens de NFTs para S3
- Gerenciamento de recursos cloud

### HTTP e APIs

#### **Requests (≥2.31.0)**
**Por que usar:** Biblioteca HTTP simples e elegante
- Chamadas HTTP síncronas
- Usada para integrações com APIs externas
- Suporte a sessões e autenticação

#### **Requests-OAuthlib (≥2.0.0)**
**Por que usar:** Extensão OAuth para requests
- Autenticação OAuth 1.0 e 2.0
- Integração com serviços de terceiros
- Fluxos de autorização simplificados

### Utilitários

#### **Python-dotenv (≥1.0.1)**
**Por que usar:** Carregamento de variáveis de ambiente de arquivos .env
- Separação de configuração do código
- Diferentes ambientes (dev, prod)
- Segurança (não commitar secrets)

#### **Python-multipart (≥0.0.9)**
**Por que usar:** Parser de dados multipart/form-data
- Upload de arquivos no FastAPI
- Processamento de formulários
- Suporte a dados binários

#### **TZData (≥2024.2)**
**Por que usar:** Banco de dados de fusos horários
- Timestamps corretos globalmente
- Conversões de timezone
- Histórico de mudanças de horário

### Análise de Dados

#### **Pandas (≥2.2.0)**
**Por que usar:** Manipulação e análise de dados
- Processamento de grandes volumes de dados
- Análises estatísticas de pulls de gacha
- Exportação de relatórios

#### **NumPy (≥1.26.0)**
**Por que usar:** Computação científica
- Operações matemáticas eficientes
- Arrays multidimensionais
- Cálculos de probabilidade para sistema de raridade

### CLI e Utilitários

#### **Typer (≥0.9.0)**
**Por que usar:** Framework para criar CLIs
- Scripts de manutenção
- Ferramentas de administração
- Interface de linha de comando amigável

#### **JQ (≥1.6.0)**
**Por que usar:** Processamento de JSON
- Manipulação de dados JSON complexos
- Queries e transformações
- Debug de APIs

### Desenvolvimento e Qualidade de Código

#### **Pytest (≥8.0.0)**
**Por que usar:** Framework de testes
- Testes unitários e de integração
- Fixtures e mocking
- Relatórios detalhados

#### **Black (≥24.1.1)**
**Por que usar:** Formatador de código Python
- Estilo de código consistente
- Formatação automática
- Zero configuração

#### **Isort (≥5.13.2)**
**Por que usar:** Organização de imports
- Imports ordenados automaticamente
- Compatível com Black
- Melhora legibilidade

#### **Flake8 (≥7.0.0)**
**Por que usar:** Linter de código
- Detecta erros de sintaxe
- Verifica estilo PEP 8
- Identifica código não usado

#### **Mypy (≥1.8.0)**
**Por que usar:** Verificador de tipos estáticos
- Detecta erros de tipo antes da execução
- Melhora qualidade do código
- Documentação implícita

---

## 🎨 Dependências do Frontend

### Core Framework

#### **React (19.0.0)**
**Por que usar:** Biblioteca JavaScript para interfaces
- Component-based architecture
- Virtual DOM para performance
- Ecossistema rico
- React 19 traz melhorias de performance e novas features

#### **React-DOM (19.0.0)**
**Por que usar:** Renderização React no navegador
- Manipulação do DOM
- Eventos sintéticos
- Hydration para SSR

#### **React-Router-DOM (7.5.1)**
**Por que usar:** Roteamento para aplicações React
- Navegação declarativa
- Rotas dinâmicas
- Gerenciamento de histórico

### Build Tools

#### **React-Scripts (5.0.1)**
**Por que usar:** Scripts de build do Create React App
- Configuração zero
- Webpack pré-configurado
- Hot reload automático
- Build de produção otimizado

#### **@craco/craco (7.1.0)**
**Por que usar:** Override de configuração do CRA
- Customização sem eject
- Integração com Tailwind CSS
- Configuração de path aliases (@/)

### Design System e UI

#### **Tailwind CSS (3.4.17)**
**Por que usar:** Framework CSS utility-first
- Desenvolvimento rápido
- Tamanho pequeno em produção
- Design system consistente
- Customização fácil

#### **Tailwindcss-animate (1.0.7)**
**Por que usar:** Animações para Tailwind
- Animações pré-configuradas
- Smooth transitions
- Keyframes reutilizáveis

#### **Radix UI (Múltiplos pacotes)**
**Por que usar:** Componentes acessíveis e não-estilizados
- **@radix-ui/react-dialog** - Modals e dialogs
- **@radix-ui/react-select** - Dropdowns customizáveis
- **@radix-ui/react-button** - Botões acessíveis
- **@radix-ui/react-tooltip** - Tooltips
- Acessibilidade WCAG AAA
- Unstyled (total controle de estilo)
- Keyboard navigation

#### **Lucide-react (0.507.0)**
**Por que usar:** Ícones SVG
- Ícones modernos e limpos
- Tree-shakeable (apenas ícones usados)
- Customizáveis
- Alternativa leve ao FontAwesome

#### **Class-variance-authority (0.7.1)**
**Por que usar:** Utilitário para variantes de componentes
- Gerenciamento de classes CSS
- Variantes type-safe
- Composição de estilos

#### **clsx (2.1.1) e tailwind-merge (3.2.0)**
**Por que usar:** Merging de classes CSS
- Combina classes condicionalmente
- Resolve conflitos do Tailwind
- Syntax limpa

### Formulários e Validação

#### **React-Hook-Form (7.56.2)**
**Por que usar:** Gerenciamento de formulários
- Performance otimizada (menos re-renders)
- Validação integrada
- API simples e intuitiva

#### **@hookform/resolvers (5.0.1)**
**Por que usar:** Integração de schemas de validação
- Conecta Zod com React Hook Form
- Validação type-safe
- Mensagens de erro consistentes

#### **Zod (3.24.4)**
**Por que usar:** Schema validation TypeScript-first
- Type inference automático
- Validação em runtime
- Mensagens de erro customizáveis

### Data Fetching

#### **Axios (1.8.4)**
**Por que usar:** Cliente HTTP
- Interceptors para auth
- Timeout configuration
- Cancelamento de requests
- Transformação automática de dados

### Componentes Especializados

#### **Sonner (2.0.3)**
**Por que usar:** Toast notifications
- Animações suaves
- Múltiplos tipos (success, error, info)
- Promise-based toasts
- Mobile-friendly

#### **React-Day-Picker (8.10.1)**
**Por que usar:** Seletor de datas
- Customizável
- Acessível
- i18n support

#### **Date-fns (4.1.0)**
**Por que usar:** Manipulação de datas
- Modular (tree-shakeable)
- Imutável
- TypeScript support
- Alternativa leve ao Moment.js

#### **Embla-carousel-react (8.6.0)**
**Por que usar:** Carrossel de imagens
- Performance otimizada
- Touch/swipe support
- Responsivo
- Plugins extensíveis

#### **Vaul (1.1.2)**
**Por que usar:** Drawer component
- Mobile-first
- Gesture-based
- Smooth animations

#### **Input-OTP (1.4.2)**
**Por que usar:** Input de códigos OTP
- Auto-focus entre campos
- Paste support
- Validação integrada

### Utilitários

#### **Next-themes (0.4.6)**
**Por que usar:** Gerenciamento de temas
- Dark mode
- System preference detection
- No flash on load

#### **React-resizable-panels (3.0.1)**
**Por que usar:** Painéis redimensionáveis
- Drag to resize
- Responsive
- Collapse/expand

#### **CMDK (1.1.1)**
**Por que usar:** Command menu
- Command palette (Cmd+K)
- Fuzzy search
- Keyboard navigation

---

## 🌐 Blockchain e Web3 (A Implementar)

### Tecnologias Planejadas:

#### **Ethers.js ou Wagmi**
**Por que usar:**
- Interação com blockchain Ethereum e compatíveis
- Assinatura de transações
- Leitura/escrita de smart contracts
- Gestão de carteiras

#### **Chainlink VRF**
**Por que usar:**
- Aleatoriedade verificável on-chain
- Impossível de manipular
- Auditável e transparente
- Usado para determinar raridade dos NFTs

#### **Smart Contracts (Solidity)**
**Contratos Necessários:**

1. **PaymentContract**
   - Recebe pagamentos em WLD/MCW
   - Transfere tokens para carteira do tesouro
   - Emite evento para iniciar mint

2. **NFTContract (ERC-721)**
   - Mintagem de NFTs
   - Metadata on-chain ou IPFS
   - Transferência para usuário

3. **ChainlinkVRFConsumer**
   - Requisita número aleatório
   - Callback com resultado
   - Determina raridade do NFT

---

## 🔒 Variáveis de Ambiente

### Backend (.env)

```bash
MONGO_URL="mongodb://localhost:27017"
DB_NAME="test_database"
CORS_ORIGINS="*"
```

### Frontend (.env)

```bash
REACT_APP_BACKEND_URL=https://gacha-machine.preview.emergentagent.com
WDS_SOCKET_PORT=443
REACT_APP_ENABLE_VISUAL_EDITS=false
ENABLE_HEALTH_CHECK=false
```

---

## 📊 Sistema de Raridade

O GachaX implementa um sistema de 5 níveis de raridade:

| Tier | Nome | Probabilidade | Cor |
|------|------|---------------|-----|
| 1 | Básico | 50% | #4A4949 (Cinza) |
| 2 | Essencial | 30% | #28B2C0 (Ciano) |
| 3 | Raro | 15% | #01A891 (Verde-água) |
| 4 | Épico | 4% | #D6B74A (Dourado) |
| 5 | Lendário | 1% | #FF0101 (Vermelho) |

---

## 🚀 Como Executar

### Pré-requisitos

- Python 3.8+
- Node.js 18+
- Yarn
- MongoDB
- MetaMask (para testes)

### Instalação

```bash
# Backend
cd /app/backend
pip install -r requirements.txt

# Frontend
cd /app/frontend
yarn install
```

### Executar

```bash
# Reiniciar todos os serviços
sudo supervisorctl restart all

# Verificar status
sudo supervisorctl status
```

### URLs

- **Frontend:** https://gacha-machine.preview.emergentagent.com
- **Backend API:** https://gacha-machine.preview.emergentagent.com/api
- **Docs API:** https://gacha-machine.preview.emergentagent.com/api/docs

---

## 🔄 Fluxo de Funcionamento Atual (Mock)

1. **Usuário conecta MetaMask**
2. **Seleciona token (WLD ou MCW)**
3. **Clica em "Puxar Gachapon"**
4. **Backend gera número aleatório (mock)**
5. **Calcula raridade baseado no número**
6. **Seleciona NFT da coleção**
7. **Salva no MongoDB**
8. **Retorna NFT para frontend**
9. **Modal mostra o NFT obtido**

---

## 🎯 Próximos Passos (Implementação Real)

### Fase 1: Smart Contracts
- [ ] Desenvolver contrato ERC-721 para NFTs
- [ ] Desenvolver contrato de pagamento
- [ ] Integrar Chainlink VRF
- [ ] Deploy em testnet (World Chain Sepolia + Base Sepolia)
- [ ] Testes completos

### Fase 2: Integração Web3
- [ ] Instalar ethers.js ou wagmi
- [ ] Implementar conexão com contratos
- [ ] Implementar fluxo de pagamento real
- [ ] Implementar escuta de eventos blockchain
- [ ] Adicionar suporte a múltiplas redes

### Fase 3: NFT Metadata
- [ ] Definir estrutura de metadata
- [ ] Setup IPFS ou metadata on-chain
- [ ] Gerar imagens dos NFTs
- [ ] Upload para storage descentralizado

### Fase 4: Produção
- [ ] Deploy contratos em mainnet
- [ ] Configurar Chainlink VRF production
- [ ] Auditoria de segurança
- [ ] Testes de stress
- [ ] Launch!

---

## 🤝 Contribuindo

Este projeto está em desenvolvimento ativo. Contribuições são bem-vindas!

---

## 📄 Licença

[Definir licença]

---

## 📞 Suporte

Para dúvidas ou suporte, entre em contato através de [definir canal de suporte].
