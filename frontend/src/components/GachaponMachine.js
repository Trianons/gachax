import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import NFTRevealModal from "./NFTRevealModal";

const GachaponMachine = ({ isConnected, selectedToken, onTokenChange, onPull }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [revealedNFT, setRevealedNFT] = useState(null);
  const [showReveal, setShowReveal] = useState(false);

  const handlePull = async () => {
    if (!isConnected) {
      toast.error("Conecte sua carteira primeiro!");
      return;
    }

    setIsSpinning(true);
    
    try {
      // Simulate spinning animation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Pull from gacha
      const result = await onPull(selectedToken);
      
      // Show result
      setRevealedNFT(result.nft_item);
      setShowReveal(true);
      
      toast.success("NFT obtido com sucesso!");
    } catch (error) {
      console.error("Error pulling gacha:", error);
      toast.error("Erro ao puxar Gachapon");
    } finally {
      setIsSpinning(false);
    }
  };

  return (
    <>
      <section className="relative">
        <div className="glass-card rounded-3xl p-8 md:p-12">
          <div className="text-center mb-8">
            <h2 
              className="text-4xl md:text-5xl font-black mb-3 bg-gradient-to-r from-[#28B2C0] via-[#01A891] to-[#D6B74A] bg-clip-text text-transparent"
              style={{fontFamily: 'Space Grotesk, sans-serif'}}
            >
              Máquina Gachapon
            </h2>
            <p className="font-medium" style={{color: '#4A4949'}}>Puxe e descubra seu NFT único!</p>
          </div>

          <div className="flex flex-col items-center space-y-8">
            {/* Gachapon Machine */}
            <div className="gachapon-machine" data-testid="gachapon-machine">
              <div className="flex flex-col items-center">
                {/* Sphere */}
                <div className={`gachapon-sphere ${isSpinning ? 'animate-spin-gacha' : ''}`}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative flex items-center justify-center">
                      <div className="absolute w-20 h-20 bg-gradient-to-br from-[#D6B74A] to-[#B89639] rounded-lg transform rotate-45 opacity-80" 
                           style={{boxShadow: '0 0 30px rgba(214, 183, 74, 0.6)'}} />
                      <div className="absolute w-16 h-2 bg-[#4A4949] rounded-full" style={{top: '35%'}} />
                      <span className="text-5xl relative z-10" role="img" aria-label="treasure">💎</span>
                      <div className="absolute -top-2 -right-2 w-4 h-4 bg-[#D6B74A] rounded-full animate-pulse" 
                           style={{boxShadow: '0 0 10px rgba(214, 183, 74, 0.8)'}} />
                      <div className="absolute -bottom-1 -left-2 w-3 h-3 bg-[#28B2C0] rounded-full animate-pulse" 
                           style={{animationDelay: '0.3s', boxShadow: '0 0 8px rgba(40, 178, 192, 0.8)'}} />
                    </div>
                  </div>
                  {isSpinning && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      {[...Array(12)].map((_, i) => (
                        <div
                          key={i}
                          className="particle"
                          style={{
                            left: `${50 + 40 * Math.cos(i * 30 * Math.PI / 180)}%`,
                            top: `${50 + 40 * Math.sin(i * 30 * Math.PI / 180)}%`,
                            animationDelay: `${i * 0.1}s`
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Base */}
                <div className="gachapon-base mt-4">
                  <div className="absolute left-1/2 top-8 transform -translate-x-1/2 text-white text-center">
                    <p className="text-2xl font-black" style={{fontFamily: 'Space Grotesk, sans-serif'}}>GachaX</p>
                    <p className="text-xs opacity-75 mt-1">Tesouros NFT</p>
                  </div>
                  
                  {/* Lever */}
                  <div 
                    className={`gachapon-lever ${isSpinning ? 'animate-shake' : ''}`}
                    onClick={handlePull}
                    data-testid="gacha-lever"
                  >
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-xs font-bold rotate-90">
                      PULL
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="w-full max-w-md space-y-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-[#28B2C0]/30 shadow-lg">
                <label className="block text-sm font-bold mb-3" style={{color: '#4A4949'}}>
                  Selecione o Token
                </label>
                <Select value={selectedToken} onValueChange={onTokenChange}>
                  <SelectTrigger className="w-full" data-testid="token-selector">
                    <SelectValue placeholder="Escolha um token" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WLD" data-testid="token-wld">🌍 WLD - Worldcoin</SelectItem>
                    <SelectItem value="MCW" data-testid="token-mcw">💎 MCW Token</SelectItem>
                  </SelectContent>
                </Select>

                <div className="mt-4 p-3 rounded-xl" style={{background: '#28B2C0/10'}}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium" style={{color: '#28B2C0'}}>Custo:</span>
                    <span className="font-bold" style={{color: '#4A4949'}}>1 {selectedToken}</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={handlePull}
                disabled={!isConnected || isSpinning}
                className="w-full h-14 text-lg font-bold pill-button text-white shadow-lg"
                style={{background: isConnected && !isSpinning ? 'linear-gradient(to right, #28B2C0, #01A891)' : undefined}}
                data-testid="pull-gacha-button"
              >
                {isSpinning ? (
                  <>
                    <span className="animate-spin mr-2">🎰</span>
                    Girando...
                  </>
                ) : (
                  <>
                    <span className="mr-2">🎲</span>
                    {isConnected ? "Puxar Gachapon" : "Conecte sua Carteira"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* NFT Reveal Modal */}
      {showReveal && revealedNFT && (
        <NFTRevealModal
          nft={revealedNFT}
          onClose={() => {
            setShowReveal(false);
            setRevealedNFT(null);
          }}
        />
      )}
    </>
  );
};

export default GachaponMachine;