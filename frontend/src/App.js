import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import GachaponMachine from "@/components/GachaponMachine";
import NFTGallery from "@/components/NFTGallery";
import WalletConnect from "@/components/WalletConnect";
import NetworkSwitcher from "@/components/NetworkSwitcher";
import MCWPaymentFlow from "@/components/MCWPaymentFlow";
import MyNFTCollection from "@/components/MyNFTCollection";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const [walletAddress, setWalletAddress] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [availableNFTs, setAvailableNFTs] = useState([]);
  const [rarityTiers, setRarityTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedToken, setSelectedToken] = useState("WLD");
  const [chainId, setChainId] = useState(null);
  const [nftRefreshTrigger, setNftRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [nftsRes, tiersRes] = await Promise.all([
        axios.get(`${API}/nfts/available`),
        axios.get(`${API}/rarity-tiers`)
      ]);
      setAvailableNFTs(nftsRes.data);
      setRarityTiers(tiersRes.data);
    } catch (e) {
      console.error("Error fetching data:", e);
      toast.error("Erro ao carregar dados");
    } finally {
      setLoading(false);
    }
  };

  const handleWalletConnect = async () => {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts"
        });
        
        const chainIdHex = await window.ethereum.request({
          method: "eth_chainId"
        });
        
        setWalletAddress(accounts[0]);
        setIsConnected(true);
        setChainId(parseInt(chainIdHex, 16));
        toast.success("Carteira conectada com sucesso!");
      } catch (error) {
        console.error("Error connecting wallet:", error);
        toast.error("Erro ao conectar carteira");
      }
    } else {
      toast.error("Por favor, instale MetaMask para continuar");
      window.open("https://metamask.io/download/", "_blank");
    }
  };

  const handleDisconnect = () => {
    setWalletAddress(null);
    setIsConnected(false);
    setChainId(null);
    toast.info("Carteira desconectada");
  };

  const handleNetworkSwitch = async (targetChainId) => {
    if (!window.ethereum) return;
    
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: `0x${targetChainId.toString(16)}` }]
      });
      setChainId(targetChainId);
      toast.success("Rede alterada com sucesso!");
    } catch (error) {
      if (error.code === 4902) {
        toast.error("Rede não encontrada. Adicione a World Chain manualmente.");
      } else {
        toast.error("Erro ao trocar de rede");
      }
    }
  };

  const handleGachaPull = async (tokenType) => {
    if (!isConnected) {
      toast.error("Por favor, conecte sua carteira primeiro");
      return;
    }

    try {
      const response = await axios.post(`${API}/gacha/pull`, {
        wallet_address: walletAddress,
        token_type: tokenType,
        amount: 1
      });
      
      return response.data;
    } catch (error) {
      console.error("Error pulling gacha:", error);
      toast.error("Erro ao puxar Gachapon");
      throw error;
    }
  };

  const handleNFTMinted = (mintResult) => {
    // Atualizar trigger para recarregar NFTs
    setNftRefreshTrigger(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-2xl font-bold text-purple-600 animate-pulse">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#28B2C0]/10 via-[#01A891]/10 to-[#D6B74A]/10">
      <Toaster position="top-right" richColors />
      
      {/* Header */}
      <header className="backdrop-blur-sm bg-white/30 border-b border-[#28B2C0]/30 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-14 h-14 relative flex items-center justify-center">
                <img 
                  src="https://customer-assets.emergentagent.com/job_gachapon-nft/artifacts/fn5h8rbe_ChatGPT%20Image%207%20de%20nov.%20de%202025%2C%2018_58_20.png" 
                  alt="GachaX Logo"
                  className="w-full h-full object-contain drop-shadow-lg"
                  style={{filter: 'drop-shadow(0 4px 12px rgba(40, 178, 192, 0.3))'}}
                />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-[#28B2C0] via-[#01A891] to-[#D6B74A] bg-clip-text text-transparent" style={{fontFamily: 'Space Grotesk, sans-serif'}}>GachaX</h1>
                <p className="text-xs font-medium" style={{color: '#4A4949'}}>Colecionável e Utilitário</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <NetworkSwitcher 
                chainId={chainId}
                onSwitch={handleNetworkSwitch}
              />
              <WalletConnect
                isConnected={isConnected}
                walletAddress={walletAddress}
                onConnect={handleWalletConnect}
                onDisconnect={handleDisconnect}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* MCW Payment Flow Section */}
        <MCWPaymentFlow
          isConnected={isConnected}
          walletAddress={walletAddress}
          onNFTMinted={handleNFTMinted}
        />

        {/* My NFT Collection Section */}
        <MyNFTCollection
          walletAddress={walletAddress}
          isConnected={isConnected}
          refreshTrigger={nftRefreshTrigger}
        />

        {/* Gachapon Machine Section (Old Mock Version) */}
        <GachaponMachine
          isConnected={isConnected}
          selectedToken={selectedToken}
          onTokenChange={setSelectedToken}
          onPull={handleGachaPull}
        />

        {/* NFT Gallery Section */}
        <NFTGallery
          nfts={availableNFTs}
          rarityTiers={rarityTiers}
        />

        {/* Faucets & Resources */}
        <section className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 border border-[#28B2C0]/30 shadow-xl">
          <h3 className="text-2xl font-bold mb-6" style={{fontFamily: 'Space Grotesk, sans-serif', color: '#4A4949'}}>Recursos & Faucets</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="https://faucets.chain.link/worldchain-testnet"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-3 p-4 bg-gradient-to-r from-[#28B2C0] to-[#01A891] rounded-xl text-white hover:shadow-lg transition-all duration-300 hover:scale-105"
              data-testid="chainlink-faucet-link"
            >
              <span className="text-2xl">💧</span>
              <div>
                <p className="font-bold">Chainlink Faucet</p>
                <p className="text-xs opacity-90">Obtenha tokens de teste</p>
              </div>
            </a>
            
            <a
              href="https://www.alchemy.com/faucets/world-chain-sepolia"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-3 p-4 rounded-xl text-white hover:shadow-lg transition-all duration-300 hover:scale-105"
              style={{background: 'linear-gradient(to right, #D6B74A, #28B2C0)'}}
              data-testid="alchemy-faucet-link"
            >
              <span className="text-2xl">⚡</span>
              <div>
                <p className="font-bold">Alchemy Faucet</p>
                <p className="text-xs opacity-90">World Chain Sepolia</p>
              </div>
            </a>
            
            <a
              href="https://bridge.worldchain.org"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-3 p-4 rounded-xl text-white hover:shadow-lg transition-all duration-300 hover:scale-105"
              style={{background: '#FF0101'}}
              data-testid="bridge-link"
            >
              <span className="text-2xl">🌉</span>
              <div>
                <p className="font-bold">Bridge</p>
                <p className="text-xs opacity-90">Transfira tokens</p>
              </div>
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white/30 backdrop-blur-sm border-t border-[#28B2C0]/30 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center" style={{color: '#4A4949'}}>
          <div className="flex items-center justify-center space-x-3 mb-2">
            <img 
              src="https://customer-assets.emergentagent.com/job_gachapon-nft/artifacts/fn5h8rbe_ChatGPT%20Image%207%20de%20nov.%20de%202025%2C%2018_58_20.png" 
              alt="GachaX Logo"
              className="w-10 h-10 object-contain drop-shadow-lg"
            />
            <p className="text-lg font-bold bg-gradient-to-r from-[#28B2C0] via-[#01A891] to-[#D6B74A] bg-clip-text text-transparent">GachaX</p>
          </div>
          <p className="text-sm">Powered by World Chain & Chainlink VRF</p>
          <p className="text-xs mt-2 opacity-75">Mock Mode - Ready for Production Integration</p>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;