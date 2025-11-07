import { Button } from "@/components/ui/button";

const WalletConnect = ({ isConnected, walletAddress, onConnect, onDisconnect }) => {
  const shortenAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (isConnected && walletAddress) {
    return (
      <div className="flex items-center space-x-2" data-testid="wallet-connected">
        <div className="hidden sm:block px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200/50">
          <p className="text-sm font-bold text-purple-900">{shortenAddress(walletAddress)}</p>
        </div>
        <Button
          onClick={onDisconnect}
          variant="outline"
          className="pill-button border-2 border-purple-300 text-purple-700 hover:bg-purple-50 font-bold"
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
      className="pill-button bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold shadow-lg"
      data-testid="connect-wallet-button"
    >
      <span className="mr-2">👛</span>
      Conectar Carteira
    </Button>
  );
};

export default WalletConnect;