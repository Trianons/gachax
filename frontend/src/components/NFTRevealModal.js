import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const NFTRevealModal = ({ nft, onClose }) => {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    // Delay showing details for dramatic effect
    const timer = setTimeout(() => {
      setShowDetails(true);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  const getRarityColor = (rarityTier) => {
    const colors = {
      1: "#4A4949",
      2: "#28B2C0",
      3: "#01A891",
      4: "#D6B74A",
      5: "#FF0101"
    };
    return colors[rarityTier] || "#4A4949";
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden" data-testid="nft-reveal-modal">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-10 animate-glow-pulse" style={{background: 'linear-gradient(to bottom right, #28B2C0, #01A891, #D6B74A)'}} />
        
        <div className="relative z-10 p-8">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-3xl font-black text-center" style={{fontFamily: 'Space Grotesk, sans-serif'}}>
              <span className="text-4xl mb-4 block animate-bounce-in">🎉</span>
              Parabéns!
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* NFT Image */}
            <div className="relative animate-bounce-in">
              <div className="relative h-80 rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={nft.image_url}
                  alt={nft.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <Badge
                  className="absolute top-4 right-4 px-4 py-2 text-sm font-bold animate-glow-pulse"
                  style={{ 
                    background: getRarityColor(nft.rarity_tier),
                    color: 'white',
                    boxShadow: `0 0 20px ${getRarityColor(nft.rarity_tier)}`
                  }}
                  data-testid="nft-rarity-badge"
                >
                  {nft.rarity_name}
                </Badge>
              </div>
            </div>

            {/* NFT Details */}
            {showDetails && (
              <div className="space-y-4 animate-reveal-slide" data-testid="nft-details">
                <div className="text-center">
                  <h3 className="text-2xl font-black" style={{fontFamily: 'Space Grotesk, sans-serif', color: '#4A4949'}}>
                    {nft.name}
                  </h3>
                  <p className="mt-2" style={{color: '#28B2C0'}}>{nft.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Features */}
                  <div className="rounded-xl p-4" style={{background: '#28B2C0/10'}}>
                    <h4 className="text-xs font-bold mb-3 uppercase tracking-wide" style={{color: '#4A4949'}}>Features</h4>
                    <div className="space-y-2">
                      {nft.features.map((feature, i) => (
                        <div key={i} className="flex items-start space-x-2 text-xs">
                          <span style={{color: '#28B2C0'}}>✦</span>
                          <span style={{color: '#4A4949'}}>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Benefits */}
                  <div className="rounded-xl p-4" style={{background: '#01A891/10'}}>
                    <h4 className="text-xs font-bold mb-3 uppercase tracking-wide" style={{color: '#4A4949'}}>Benefícios</h4>
                    <div className="space-y-2">
                      {nft.benefits.map((benefit, i) => (
                        <div key={i} className="flex items-start space-x-2 text-xs">
                          <span style={{color: '#01A891'}}>✓</span>
                          <span style={{color: '#4A4949'}}>{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Probability */}
                <div className="bg-white/50 rounded-xl p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium" style={{color: '#4A4949'}}>Probabilidade de obter</span>
                    <span 
                      className="text-lg font-bold"
                      style={{ color: getRarityColor(nft.rarity_tier) }}
                    >
                      {(nft.probability * 100).toFixed(2)}%
                    </span>
                  </div>
                  <p className="text-xs mt-2" style={{color: '#01A891'}}>Você teve sorte! 🍀</p>
                </div>

                {/* Close Button */}
                <Button
                  onClick={onClose}
                  className="w-full h-12 text-lg font-bold pill-button text-white"
                  style={{background: 'linear-gradient(to right, #28B2C0, #01A891)'}}
                  data-testid="close-reveal-button"
                >
                  Incrível! 🎉
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NFTRevealModal;