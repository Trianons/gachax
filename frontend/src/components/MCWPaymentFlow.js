import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Loader2, CheckCircle2, XCircle, Sparkles, ExternalLink, Copy } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MCWPaymentFlow = ({ onNFTMinted, onWalletAddressChange }) => {

const MCWPaymentFlow = ({ onNFTMinted, onWalletAddressChange }) => {
  const [config, setConfig] = useState(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [walletAddress, setWalletAddress] = useState('');
  const [txHash, setTxHash] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, verifying, minting, success, error
  const [mintedNFT, setMintedNFT] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Carregar configuração do backend
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await axios.get(`${API}/payment/config`);
        setConfig(response.data);
      } catch (err) {
        console.error('Error loading config:', err);
        toast.error('Erro ao carregar configurações');
      } finally {
        setConfigLoading(false);
      }
    };
    
    loadConfig();
  }, []);

  // Notificar App.js sobre mudança de endereço
  useEffect(() => {
    if (onWalletAddressChange && walletAddress) {
      onWalletAddressChange(walletAddress);
    }
  }, [walletAddress, onWalletAddressChange]);

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado!`);
  };

  const handleClaimNFT = async () => {
    // Validações
    if (!walletAddress || !txHash) {
      toast.error('Por favor, preencha todos os campos');
      return;
    }

    if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error('Endereço de carteira inválido');
      return;
    }

    if (!txHash.match(/^0x[a-fA-F0-9]{64}$/)) {
      toast.error('Hash de transação inválido');
      return;
    }

    try {
      setPaymentStatus('verifying');
      setErrorMessage('');
      toast.info('🔍 Verificando pagamento na blockchain...');
      
      // Verificar pagamento
      const verifyResponse = await axios.post(`${API}/payment/verify`, {
        tx_hash: txHash,
        wallet_address: walletAddress
      });
      
      if (!verifyResponse.data.valid) {
        throw new Error(verifyResponse.data.error || 'Pagamento não verificado');
      }
      
      toast.success('✅ Pagamento verificado!');
      
      // Mintar NFT
      setPaymentStatus('minting');
      toast.info('🎁 Criando seu NFT...');
      
      const mintResponse = await axios.post(`${API}/nft/mint`, {
        wallet_address: walletAddress,
        payment_tx_hash: txHash
      });
      
      setMintedNFT(mintResponse.data);
      setPaymentStatus('success');
      
      if (mintResponse.data.mode === 'MOCK') {
        toast.success(
          `🎉 NFT Criado (MOCK)! ${mintResponse.data.nft_item.name} - ${mintResponse.data.nft_item.rarity_name}`,
          { duration: 5000 }
        );
      } else {
        toast.success(
          `🎉 NFT Enviado para sua carteira! Token #${mintResponse.data.token_id}`,
          { duration: 5000 }
        );
      }
      
      // Notificar componente pai
      if (onNFTMinted) {
        onNFTMinted(mintResponse.data);
      }
      
      // Limpar campos após sucesso
      setTimeout(() => {
        setTxHash('');
        setPaymentStatus('idle');
      }, 3000);
      
    } catch (err) {
      console.error('Error claiming NFT:', err);
      setPaymentStatus('error');
      
      let errorMsg = 'Erro ao processar solicitação';
      
      if (err.response?.data?.detail) {
        errorMsg = err.response.data.detail;
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
      
      // Resetar após erro
      setTimeout(() => {
        setPaymentStatus('idle');
      }, 5000);
    }
  };

  if (configLoading) {
    return (
      <div className="bg-white/50 backdrop-blur-sm rounded-3xl p-8 border border-[#28B2C0]/30 shadow-xl">
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#28B2C0]" />
          <p className="mt-2 text-sm text-gray-600">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  const isProcessing = ['verifying', 'minting'].includes(paymentStatus);

  return (
    <div className="bg-gradient-to-br from-[#28B2C0]/10 to-[#01A891]/10 rounded-3xl p-8 border-2 border-[#28B2C0]/30 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D6B74A] to-[#FF0101] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#4A4949' }}>
              Comprar Gachapon NFT
            </h3>
            <p className="text-sm text-gray-600">Pague 5.000 MCW e receba um NFT aleatório!</p>
          </div>
        </div>
      </div>

      {/* Instruções */}
      <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
        <h4 className="font-bold text-blue-900 mb-2">📱 Como Comprar:</h4>
        <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
          <li>Obtenha MCW através do <strong>World App</strong> ou <strong>Uniswap</strong></li>
          <li>Envie <strong>5.000 MCW</strong> para o endereço abaixo usando sua carteira UNO</li>
          <li>Copie o hash da transação</li>
          <li>Cole aqui e reivindique seu NFT!</li>
        </ol>
      </div>

      {/* Endereço de Pagamento */}
      {config && (
        <div className="mb-6 p-4 bg-white/80 rounded-xl border border-[#28B2C0]/20">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-700">💰 Envie 5.000 MCW para:</span>
          </div>
          <div className="flex items-center space-x-2">
            <code className="flex-1 p-3 bg-gray-100 rounded-lg text-sm font-mono break-all">
              {config.payment_recipient}
            </code>
            <Button
              onClick={() => copyToClipboard(config.payment_recipient, 'Endereço')}
              variant="outline"
              size="sm"
              className="shrink-0"
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          <div className="mt-3 flex items-center space-x-2">
            <a
              href={`https://app.uniswap.org/swap?chain=worldchain&outputCurrency=${config.mcw_token_address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center space-x-2 p-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors text-sm font-semibold"
            >
              <span>🦄 Comprar MCW na Uniswap</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Formulário */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Seu Endereço de Carteira (World Chain)
          </label>
          <Input
            type="text"
            placeholder="0x..."
            value={walletAddress}
            onChange={(e) => setWalletAddress(e.target.value)}
            className="w-full"
            disabled={isProcessing || paymentStatus === 'success'}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Hash da Transação (TX Hash)
          </label>
          <Input
            type="text"
            placeholder="0x..."
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            className="w-full"
            disabled={isProcessing || paymentStatus === 'success'}
          />
          <p className="text-xs text-gray-500 mt-1">
            Cole o hash da transação após enviar os 5.000 MCW
          </p>
        </div>
      </div>

      {/* Status do Processo */}
      {isProcessing && (
        <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <div className="flex-1">
              <p className="font-semibold text-blue-900">
                {paymentStatus === 'verifying' && '🔍 Verificando pagamento na blockchain...'}
                {paymentStatus === 'minting' && '🎁 Criando seu NFT...'}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Isso pode levar alguns segundos...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Status de Sucesso */}
      {paymentStatus === 'success' && mintedNFT && (
        <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-200">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
            <div className="flex-1">
              <p className="font-semibold text-green-900">🎉 NFT Criado com Sucesso!</p>
              <p className="text-sm text-green-700 mt-1">
                {mintedNFT.nft_item.name} - {mintedNFT.nft_item.rarity_name}
              </p>
              {mintedNFT.mode === 'MOCK' && (
                <p className="text-xs text-orange-600 mt-1">
                  🔴 MOCK MODE - Configure o contrato NFT para produção
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Status de Erro */}
      {paymentStatus === 'error' && errorMessage && (
        <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
          <div className="flex items-start space-x-3">
            <XCircle className="w-6 h-6 text-red-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-red-900">Erro ao processar</p>
              <p className="text-sm text-red-700 mt-1">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Botão de Reivindicar */}
      <Button
        onClick={handleClaimNFT}
        disabled={!walletAddress || !txHash || isProcessing || paymentStatus === 'success'}
        className="w-full h-14 text-lg font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
        style={{
          background: walletAddress && txHash && !isProcessing && paymentStatus !== 'success'
            ? 'linear-gradient(135deg, #D6B74A 0%, #FF0101 100%)'
            : '#9CA3AF',
          color: 'white'
        }}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            Processando...
          </>
        ) : paymentStatus === 'success' ? (
          <>✅ NFT Criado!</>
        ) : (
          <>💎 Reivindicar Meu NFT</>
        )}
      </Button>

      {/* Informações Adicionais */}
      <div className="mt-4 p-3 bg-white/60 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          <strong>Network:</strong> World Chain Mainnet • <strong>Preço:</strong> 5.000 MCW
        </p>
      </div>
    </div>
  );
};

export default MCWPaymentFlow;
