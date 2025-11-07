import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const NFTGallery = ({ nfts, rarityTiers }) => {
  const [selectedRarity, setSelectedRarity] = useState("all");

  const filteredNFTs = selectedRarity === "all" 
    ? nfts 
    : nfts.filter(nft => nft.rarity_name === selectedRarity);

  const getRarityColor = (rarityTier) => {
    const tier = rarityTiers.find(t => t.tier === rarityTier);
    return tier?.color || "#94A3B8";
  };

  return (
    <section className="space-y-8">
      {/* Title & Filters */}
      <div className="text-center space-y-4">
        <h2 
          className="text-4xl md:text-5xl font-black bg-gradient-to-r from-[#28B2C0] to-[#01A891] bg-clip-text text-transparent"
          style={{fontFamily: 'Space Grotesk, sans-serif'}}
        >
          NFTs Disponíveis
        </h2>
        <p className="font-medium" style={{color: '#4A4949'}}>Descubra todos os NFTs que você pode obter</p>
      </div>

      {/* Rarity Filters */}
      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={() => setSelectedRarity("all")}
          className={`pill-button px-6 py-2 text-sm font-bold ${
            selectedRarity === "all"
              ? "text-white"
              : "bg-white/80 hover:bg-white"
          }`}
          style={selectedRarity === "all" ? {background: 'linear-gradient(to right, #28B2C0, #01A891)'} : {color: '#4A4949'}}
          data-testid="filter-all"
        >
          Todos
        </button>
        {rarityTiers.map((tier) => (
          <button
            key={tier.tier}
            onClick={() => setSelectedRarity(tier.name)}
            className={`pill-button px-6 py-2 text-sm font-bold ${
              selectedRarity === tier.name
                ? "text-white"
                : "bg-white/80 hover:bg-white"
            }`}
            style={{
              background: selectedRarity === tier.name ? tier.color : undefined,
              color: selectedRarity !== tier.name ? '#4A4949' : undefined
            }}
            data-testid={`filter-${tier.name.toLowerCase()}`}
          >
            {tier.name} ({(tier.probability * 100).toFixed(0)}%)
          </button>
        ))}
      </div>

      {/* Rarity Tiers Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {rarityTiers.map((tier) => (
          <div
            key={tier.tier}
            className="rarity-card glass-card rounded-2xl p-6 border-2"
            style={{ borderColor: tier.color }}
            data-testid={`rarity-tier-${tier.name.toLowerCase()}`}
          >
            <div className="text-center space-y-3">
              <div 
                className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl"
                style={{ background: tier.color }}
              >
                {tier.tier === 5 ? "👑" : tier.tier === 4 ? "⭐" : tier.tier === 3 ? "💎" : tier.tier === 2 ? "🔷" : "🔹"}
              </div>
              <div>
                <h3 className="font-black text-lg" style={{ color: tier.color, fontFamily: 'Space Grotesk, sans-serif' }}>
                  {tier.name}
                </h3>
                <p className="text-xs text-purple-600 mt-1">{tier.description}</p>
              </div>
              <div className="pt-2">
                <div className="inline-block px-4 py-1 bg-white/50 rounded-full">
                  <p className="text-sm font-bold" style={{ color: tier.color }}>
                    {(tier.probability * 100).toFixed(0)}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* NFT Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNFTs.map((nft, index) => (
          <Card
            key={nft.id || index}
            className="nft-card overflow-hidden border-0 shadow-xl"
            data-testid={`nft-card-${nft.name.toLowerCase().replace(/\s/g, '-')}`}
          >
            <div className="relative">
              {/* NFT Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={nft.image_url}
                  alt={nft.name}
                  className="w-full h-full object-cover"
                />
                <div 
                  className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"
                />
                <Badge
                  className="absolute top-4 right-4 px-3 py-1 text-xs font-bold"
                  style={{ 
                    background: getRarityColor(nft.rarity_tier),
                    color: 'white'
                  }}
                >
                  {nft.rarity_name}
                </Badge>
              </div>

              {/* NFT Info */}
              <div className="p-6 bg-white space-y-4">
                <div>
                  <h3 className="text-xl font-black" style={{fontFamily: 'Space Grotesk, sans-serif', color: '#4A4949'}}>
                    {nft.name}
                  </h3>
                  <p className="text-sm mt-1" style={{color: '#28B2C0'}}>{nft.description}</p>
                </div>

                {/* Features */}
                <div>
                  <h4 className="text-xs font-bold mb-2 uppercase tracking-wide" style={{color: '#4A4949'}}>Features</h4>
                  <div className="space-y-1">
                    {nft.features.map((feature, i) => (
                      <div key={i} className="flex items-start space-x-2 text-xs">
                        <span style={{color: '#28B2C0'}}>✦</span>
                        <span style={{color: '#4A4949'}}>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Benefits */}
                <div>
                  <h4 className="text-xs font-bold mb-2 uppercase tracking-wide" style={{color: '#4A4949'}}>Benefícios</h4>
                  <div className="space-y-1">
                    {nft.benefits.map((benefit, i) => (
                      <div key={i} className="flex items-start space-x-2 text-xs">
                        <span style={{color: '#01A891'}}>✓</span>
                        <span style={{color: '#4A4949'}}>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Probability */}
                <div className="pt-3 border-t" style={{borderColor: '#28B2C0/20'}}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium" style={{color: '#4A4949'}}>Probabilidade</span>
                    <span 
                      className="text-sm font-bold"
                      style={{ color: getRarityColor(nft.rarity_tier) }}
                    >
                      {(nft.probability * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full overflow-hidden" style={{background: '#28B2C0/20'}}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${nft.probability * 100}%`,
                        background: getRarityColor(nft.rarity_tier)
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredNFTs.length === 0 && (
        <div className="text-center py-12">
          <p className="text-lg" style={{color: '#4A4949'}}>Nenhum NFT encontrado com este filtro.</p>
        </div>
      )}
    </section>
  );
};

export default NFTGallery;