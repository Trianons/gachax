import React, { useState, useEffect } from 'react';
import { useWeb3Contracts } from '@/hooks/useWeb3Contracts';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, CheckCircle2, XCircle, Coins, Sparkles } from 'lucide-react';

const MCWPaymentFlow = ({ isConnected, walletAddress, onNFTMinted }) => {
  const {
    config,
    loading: configLoading,
    getMCWBalance,
    sendMCWPayment,
    verifyPayment,
    mintNFT
  } = useWeb3Contracts();

  const [mcwBalance, setMcwBalance] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, sending, verifying, minting, success, error
  const [txHash, setTxHash] = useState(null);
  const [mintedNFT, setMintedNFT] = useState(null);
  const [loadingBalance, setLoadingBalance] = useState(false);

  // Carregar saldo MCW
  useEffect(() => {
    if (isConnected && walletAddress && config) {
      loadBalance();
    }
  }, [isConnected, walletAddress, config]);

  const loadBalance = async () => {
    if (!walletAddress) return;
    
    setLoadingBalance(true);
    try {
      const balance = await getMCWBalance(walletAddress);
      setMcwBalance(parseFloat(balance));
    } catch (err) {
      console.error('Error loading balance:', err);
    } finally {
      setLoadingBalance(false);
    }
  };

  const handlePayAndMint = async () => {
    if (!isConnected) {
      toast.error('Por favor, conecte sua carteira primeiro');
      return;
    }

    try {
      // 1. Enviar pagamento MCW
      setPaymentStatus('sending');
      toast.info('Enviando 5.000 MCW...');
      
      const paymentResult = await sendMCWPayment(5000);
      setTxHash(paymentResult.txHash);
      
      toast.success('Pagamento enviado! Aguardando confirmação...');
      
      // 2. Verificar pagamento
      setPaymentStatus('verifying');
      await new Promise(resolve => setTimeout(resolve, 2000)); // Pequeno delay
      
      const verificationResult = await verifyPayment(paymentResult.txHash, walletAddress);
      
      if (!verificationResult.valid) {
        throw new Error(verificationResult.error || 'Pagamento não verificado');
      }
      
      toast.success('Pagamento verificado! ✅');
      
      // 3. Mintar NFT
      setPaymentStatus('minting');
      toast.info('🎁 Criando seu NFT...');
      
      const mintResult = await mintNFT(walletAddress, paymentResult.txHash);
      setMintedNFT(mintResult);
      
      // 4. Sucesso!
      setPaymentStatus('success');
      
      if (mintResult.mode === 'MOCK') {
        toast.success(
          `🎉 NFT Criado (MOCK)! ${mintResult.nft_item.name} - ${mintResult.nft_item.rarity_name}`,
          { duration: 5000 }
        );
      } else {
        toast.success(
          `🎉 NFT Enviado para sua carteira! Token #${mintResult.token_id}`,
          { duration: 5000 }
        );
      }
      
      // Atualizar saldo
      await loadBalance();
      
      // Notificar componente pai
      if (onNFTMinted) {
        onNFTMinted(mintResult);
      }
      
      // Resetar após 3 segundos
      setTimeout(() => {
        setPaymentStatus('idle');
        setTxHash(null);
      }, 3000);
      
    } catch (err) {
      console.error('Error in payment flow:', err);
      setPaymentStatus('error');
      
      let errorMessage = 'Erro no processo de pagamento';
      
      if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
        errorMessage = 'Transação cancelada pelo usuário';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      toast.error(errorMessage);
      
      // Resetar após erro
      setTimeout(() => {
        setPaymentStatus('idle');
      }, 3000);
    }
  };

  if (configLoading) {
    return (
      <div className="text-center py-8">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#28B2C0]" />
        <p className="mt-2 text-sm text-gray-600">Carregando configurações...</p>
      </div>
    );
  }

  const hasEnoughMCW = mcwBalance && mcwBalance >= 5000;
  const isProcessing = ['sending', 'verifying', 'minting'].includes(paymentStatus);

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

      {/* Saldo MCW */}
      {isConnected && (
        <div className="bg-white/80 rounded-xl p-4 mb-6 border border-[#28B2C0]/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Coins className="w-5 h-5 text-[#D6B74A]" />
              <span className="font-semibold text-gray-700">Seu Saldo MCW:</span>
            </div>
            <div className="flex items-center space-x-2">
              {loadingBalance ? (
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
              ) : (
                <>
                  <span className="text-2xl font-bold" style={{ color: hasEnoughMCW ? '#01A891' : '#FF0101' }}>
                    {mcwBalance !== null ? mcwBalance.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '---'}
                  </span>
                  <span className="text-sm text-gray-500">MCW</span>
                </>
              )}
            </div>
          </div>
          
          {mcwBalance !== null && !hasEnoughMCW && (
            <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="text-sm text-red-600">
                ⚠️ Saldo insuficiente. Você precisa de 5.000 MCW (faltam {(5000 - mcwBalance).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} MCW)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Status do Processo */}
      {isProcessing && (
        <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-center space-x-3">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <div className="flex-1">
              <p className="font-semibold text-blue-900">
                {paymentStatus === 'sending' && '📤 Enviando pagamento...'}
                {paymentStatus === 'verifying' && '🔍 Verificando pagamento...'}
                {paymentStatus === 'minting' && '🎁 Criando seu NFT...'}
              </p>
              {txHash && (
                <p className="text-xs text-blue-600 mt-1 font-mono truncate">
                  TX: {txHash}
                </p>
              )}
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
      {paymentStatus === 'error' && (
        <div className="mb-6 p-4 bg-red-50 rounded-xl border border-red-200">
          <div className="flex items-center space-x-3">
            <XCircle className="w-6 h-6 text-red-600" />
            <p className="font-semibold text-red-900">Erro no processo. Tente novamente.</p>
          </div>
        </div>
      )}

      {/* Botão de Pagamento */}
      <Button
        onClick={handlePayAndMint}
        disabled={!isConnected || isProcessing || !hasEnoughMCW || paymentStatus === 'success'}
        className="w-full h-14 text-lg font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
        style={{
          background: isConnected && hasEnoughMCW && !isProcessing
            ? 'linear-gradient(135deg, #D6B74A 0%, #FF0101 100%)'
            : '#9CA3AF',
          color: 'white'
        }}
      >
        {!isConnected ? (
          '🔐 Conecte sua carteira'
        ) : isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            Processando...
          </>
        ) : paymentStatus === 'success' ? (
          <>✅ NFT Criado!</>
        ) : !hasEnoughMCW ? (
          '⚠️ Saldo MCW Insuficiente'
        ) : (
          <>💎 Pagar 5.000 MCW e Receber NFT</>
        )}
      </Button>

      {/* Informações */}
      <div className="mt-4 p-3 bg-white/60 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          <strong>Como funciona:</strong> Ao clicar, você enviará 5.000 MCW. Após confirmação,
          um NFT aleatório será criado e enviado para sua carteira automaticamente.
        </p>
      </div>
    </div>
  );
};

export default MCWPaymentFlow;
