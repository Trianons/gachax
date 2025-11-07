import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NETWORKS = {
  480: { name: "World Chain", color: "#01A891" },
  4801: { name: "World Chain Sepolia", color: "#D6B74A" },
  1: { name: "Ethereum", color: "#28B2C0" },
};

const NetworkSwitcher = ({ chainId, onSwitch }) => {
  const currentNetwork = NETWORKS[chainId] || { name: "Rede Desconhecida", color: "#94A3B8" };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="pill-button border-2 bg-white/80 backdrop-blur-sm hover:bg-white font-bold"
          style={{borderColor: '#28B2C0'}}
          data-testid="network-switcher"
        >
          <div className="flex items-center space-x-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: currentNetwork.color }}
            />
            <span className="hidden sm:inline" style={{color: '#4A4949'}}>{currentNetwork.name}</span>
            <span className="sm:hidden" style={{color: '#4A4949'}}>🌐</span>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem
          onClick={() => onSwitch(480)}
          className="cursor-pointer"
          data-testid="network-worldchain"
        >
          <div className="flex items-center space-x-3 w-full">
            <div className="w-3 h-3 rounded-full" style={{ background: "#10B981" }} />
            <span className="flex-1">World Chain</span>
            {chainId === 480 && <span className="text-green-500">✓</span>}
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onSwitch(4801)}
          className="cursor-pointer"
          data-testid="network-worldchain-sepolia"
        >
          <div className="flex items-center space-x-3 w-full">
            <div className="w-3 h-3 rounded-full" style={{ background: "#F59E0B" }} />
            <span className="flex-1">World Chain Sepolia</span>
            {chainId === 4801 && <span className="text-green-500">✓</span>}
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NetworkSwitcher;