import React, { useState, useEffect } from 'react';
import { Loader2, Package, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const MyNFTCollection = ({ walletAddress, refreshTrigger }) => {
  const [nfts, setNfts] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (walletAddress && walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      loadNFTs();
    } else {
      setNfts(null);
    }
  }, [walletAddress, refreshTrigger]);

  const loadNFTs = async () => {
    if (!walletAddress) return;
    
    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/nft/wallet/${walletAddress}`);
      setNfts(response.data);
    } catch (err) {
      console.error('Error loading NFTs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!walletAddress) {
    return (
      <section className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 border border-[#28B2C0]/30 shadow-xl">
        <div className="text-center py-8">
          <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">Minha Coleção de NFTs</h3>
          <p className="text-gray-500">Informe seu endereço de carteira acima para ver seus NFTs</p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 border border-[#28B2C0]/30 shadow-xl">
        <div className="text-center py-8">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-[#28B2C0] mb-4" />
          <p className="text-gray-600">Carregando seus NFTs...</p>
        </div>
      </section>
    );
  }

  const dbNFTs = nfts?.database_nfts || [];
  const hasNFTs = dbNFTs.length > 0;

  return (
    <section className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 border border-[#28B2C0]/30 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#4A4949' }}>
            Minha Coleção de NFTs
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {hasNFTs ? `Você possui ${dbNFTs.length} NFT${dbNFTs.length > 1 ? 's' : ''}` : 'Sua coleção está vazia'}
          </p>
        </div>
        <Button
          onClick={loadNFTs}
          variant="outline"
          size="sm"
          className="border-[#28B2C0] text-[#28B2C0] hover:bg-[#28B2C0] hover:text-white"
        >
          🔄 Atualizar
        </Button>
      </div>

      {!hasNFTs ? (
        <div className="text-center py-12">
          <Package className="w-20 h-20 mx-auto text-gray-300 mb-4" />
          <p className="text-lg text-gray-600 mb-2">Você ainda não possui NFTs</p>
          <p className="text-sm text-gray-500">Compre um Gachapon acima para começar sua coleção!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {dbNFTs.map((nft, index) => (
            <NFTCard key={nft.id || index} nft={nft} />
          ))}
        </div>
      )}

      {/* Modo Mock Warning */}
      {hasNFTs && dbNFTs[0]?.mode === 'MOCK' && (
        <div className="mt-6 p-4 bg-orange-50 rounded-xl border border-orange-200">
          <p className="text-sm text-orange-700">
            🔴 <strong>MOCK MODE:</strong> Estes NFTs foram criados em modo de teste.
            Configure o contrato NFT para mintá-los on-chain.
          </p>
        </div>
      )}
    </section>
  );
};

const NFTCard = ({ nft }) => {
  const nftItem = nft.nft_item;
  const rarityColors = {
    1: '#4A4949',
    2: '#28B2C0',
    3: '#01A891',
    4: '#D6B74A',
    5: '#FF0101'
  };

  const rarityColor = rarityColors[nftItem.rarity_tier] || '#4A4949';

  return (
    <div
      className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2"
      style={{ borderColor: rarityColor }}
    >
      {/* Imagem */}
      <div className="relative">
        <img
          src={nftItem.image_url}
          alt={nftItem.name}
          className="w-full h-48 object-cover"
        />
        {/* Badge de Raridade */}
        <div
          className="absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg"
          style={{ backgroundColor: rarityColor }}
        >
          {nftItem.rarity_name}
        </div>
        {/* Token ID */}
        {nft.token_id && (
          <div className="absolute top-2 left-2 px-3 py-1 rounded-full text-xs font-bold bg-black/60 text-white">
            #{nft.token_id}
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="p-4">
        <h4 className="font-bold text-lg mb-1" style={{ color: rarityColor }}>
          {nftItem.name}
        </h4>
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {nftItem.description}
        </p>

        {/* Features */}
        {nftItem.features && nftItem.features.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-700 mb-1">Características:</p>
            <div className="flex flex-wrap gap-1">
              {nftItem.features.slice(0, 2).map((feature, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Transaction Hash */}
        {nft.nft_mint_tx_hash && (
          <a
            href={`https://worldscan.org/tx/${nft.nft_mint_tx_hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-1 text-xs text-[#28B2C0] hover:text-[#01A891] mt-3 p-2 bg-[#28B2C0]/10 rounded-lg hover:bg-[#28B2C0]/20 transition-colors"
          >
            <span>Ver Transação</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
};

export default MyNFTCollection;
