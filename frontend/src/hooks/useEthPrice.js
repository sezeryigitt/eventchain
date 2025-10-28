import { useState, useEffect } from 'react';

/**
 * Hook to fetch and cache ETH price in USD
 * Uses CoinGecko API (free tier, no API key required)
 */
export function useEthPrice() {
  const [ethPrice, setEthPrice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchEthPrice = async () => {
      try {
        // Use CoinGecko API (free, no auth required)
        const response = await fetch(
          'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd'
        );
        
        if (!response.ok) throw new Error('Failed to fetch ETH price');
        
        const data = await response.json();
        
        if (mounted && data?.ethereum?.usd) {
          setEthPrice(data.ethereum.usd);
        }
      } catch (error) {
        console.error('Error fetching ETH price:', error);
        // Fallback to approximate price if API fails
        if (mounted) {
          setEthPrice(3000); // Approximate fallback
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchEthPrice();

    // Refresh price every 5 minutes
    const interval = setInterval(fetchEthPrice, 5 * 60 * 1000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  /**
   * Convert ETH amount to USD
   * @param {number|string} ethAmount - Amount in ETH
   * @returns {string} Formatted USD amount
   */
  const ethToUsd = (ethAmount) => {
    if (!ethPrice || !ethAmount) return '~$0';
    
    const eth = parseFloat(ethAmount);
    if (isNaN(eth)) return '~$0';
    
    const usd = eth * ethPrice;
    
    // Format based on amount
    if (usd < 1) {
      return `~$${usd.toFixed(2)}`;
    } else if (usd < 1000) {
      return `~$${Math.round(usd)}`;
    } else {
      return `~$${(usd / 1000).toFixed(1)}k`;
    }
  };

  return { ethPrice, ethToUsd, loading };
}
