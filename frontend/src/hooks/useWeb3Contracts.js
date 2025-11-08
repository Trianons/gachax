import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ERC-20 ABI mínimo para MCW Token
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'event Transfer(address indexed from, address indexed to, uint256 value)'
];

export const useWeb3Contracts = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Carregar configuração do backend
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await axios.get(`${API}/payment/config`);
        setConfig(response.data);
      } catch (err) {
        console.error('Error loading config:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadConfig();
  }, []);

  // Obter saldo MCW
  const getMCWBalance = useCallback(async (walletAddress) => {
    if (!config) throw new Error('Configuration not loaded');
    
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const mcwContract = new ethers.Contract(
        config.mcw_token_address,
        ERC20_ABI,
        provider
      );
      
      const balance = await mcwContract.balanceOf(walletAddress);
      const decimals = await mcwContract.decimals();
      return ethers.formatUnits(balance, decimals);
    } catch (err) {
      console.error('Error getting MCW balance:', err);
      throw err;
    }
  }, [config]);

  // Enviar pagamento MCW
  const sendMCWPayment = useCallback(async (amount = 5000) => {
    if (!config) throw new Error('Configuration not loaded');
    if (!window.ethereum) throw new Error('MetaMask not installed');

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      const mcwContract = new ethers.Contract(
        config.mcw_token_address,
        ERC20_ABI,
        signer
      );

      // Converter para wei (18 decimals)
      const amountWei = ethers.parseUnits(amount.toString(), 18);

      // Enviar transação
      const tx = await mcwContract.transfer(
        config.payment_recipient,
        amountWei
      );

      console.log('Transaction sent:', tx.hash);
      
      // Aguardar confirmação
      const receipt = await tx.wait();
      
      console.log('Transaction confirmed:', receipt);
      
      return {
        success: true,
        txHash: tx.hash,
        receipt: receipt
      };
    } catch (err) {
      console.error('Error sending MCW payment:', err);
      throw err;
    }
  }, [config]);

  // Verificar pagamento
  const verifyPayment = useCallback(async (txHash, walletAddress) => {
    try {
      const response = await axios.post(`${API}/payment/verify`, {
        tx_hash: txHash,
        wallet_address: walletAddress
      });
      
      return response.data;
    } catch (err) {
      console.error('Error verifying payment:', err);
      throw err;
    }
  }, []);

  // Solicitar mint de NFT
  const mintNFT = useCallback(async (walletAddress, paymentTxHash) => {
    try {
      const response = await axios.post(`${API}/nft/mint`, {
        wallet_address: walletAddress,
        payment_tx_hash: paymentTxHash
      });
      
      return response.data;
    } catch (err) {
      console.error('Error minting NFT:', err);
      throw err;
    }
  }, []);

  // Obter NFTs da carteira
  const getWalletNFTs = useCallback(async (walletAddress) => {
    try {
      const response = await axios.get(`${API}/nft/wallet/${walletAddress}`);
      return response.data;
    } catch (err) {
      console.error('Error getting wallet NFTs:', err);
      throw err;
    }
  }, []);

  return {
    config,
    loading,
    error,
    getMCWBalance,
    sendMCWPayment,
    verifyPayment,
    mintNFT,
    getWalletNFTs
  };
};
