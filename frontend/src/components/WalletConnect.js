import { Button } from "@/components/ui/button";

const WalletConnect = ({ isConnected, walletAddress, onConnect, onDisconnect }) => {
  const shortenAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (isConnected && walletAddress) {
    return (
      <div className="flex items-center space-x-2" data-testid="wallet-connected">
        <div className="hidden sm:block px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl border border-[#28B2C0]/30">
          <p className="text-sm font-bold" style={{color: '#4A4949'}}>{shortenAddress(walletAddress)}</p>
        </div>
        <Button
          onClick={onDisconnect}
          variant="outline"
          className="pill-button border-2 font-bold"
          style={{borderColor: '#28B2C0', color: '#28B2C0'}}
          data-testid="disconnect-button"
        >
          Desconectar
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={onConnect}
      className="pill-button text-white font-bold shadow-lg"
      style={{background: 'linear-gradient(to right, #28B2C0, #01A891)'}}
      data-testid="connect-wallet-button"
    >
      <span className="mr-2">👛</span>
      Conectar Carteira
    </Button>
  );
};

export default WalletConnect;