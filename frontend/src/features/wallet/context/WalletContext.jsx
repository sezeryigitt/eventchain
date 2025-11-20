import React from 'react'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'
import client from '../../../api/client'

const TARGET_CHAIN_ID = 11155111 // Sepolia Testnet

export const WalletContext = React.createContext({
  address: null,
  isConnected: false,
  chainId: null,
  isSepolia: false,
  connect: async () => {},
  disconnect: () => {},
  switchToTargetChain: async () => {},
  showSetupGuide: false,
  setShowSetupGuide: () => {},
})

export function WalletProvider({ children }) {
  const [address, setAddress] = React.useState(null)
  const [chainId, setChainId] = React.useState(null)
  const [showSetupGuide, setShowSetupGuide] = React.useState(false)
  const connectingRef = React.useRef(false)

  const isConnected = !!address
  const isSepolia = chainId === TARGET_CHAIN_ID

// Sepolia network params (11155111)
  const TARGET_CHAIN_PARAMS = {
    chainId: '0xaa36a7', // 11155111
    chainName: 'Sepolia Testnet',
    nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://rpc.sepolia.org'],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
  }

  const getProvider = React.useCallback(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      return new ethers.BrowserProvider(window.ethereum)
    }
    // Don't show error toast here, let connect() handle it
    return null
  }, [])

  const refreshState = React.useCallback(async () => {
    try {
      const provider = getProvider()
      if (!provider) return
      const network = await provider.getNetwork()
      setChainId(Number(network.chainId))
      const accounts = await provider.send('eth_accounts', [])
      if (accounts && accounts.length > 0) {
        setAddress(ethers.getAddress(accounts[0]))
      } else {
        setAddress(null)
      }
    } catch (err) {
      // noop
    }
  }, [getProvider])

  const connect = React.useCallback(async () => {
    // Prevent duplicate connection requests
    if (connectingRef.current) {
      console.log('Connection already in progress...');
      return;
    }

    const provider = getProvider()
    if (!provider) {
      // MetaMask not found - show setup guide
      setShowSetupGuide(true)
      return
    }

    connectingRef.current = true;
    try {
      const accounts = await provider.send('eth_requestAccounts', [])
      const network = await provider.getNetwork()
      setChainId(Number(network.chainId))
      const addr = ethers.getAddress(accounts[0])
      setAddress(addr)
      
      // Save user to database
      try {
        console.log('Saving user to database:', addr);
        const response = await client.post('/api/users/connect', { wallet_address: addr });
        console.log('User saved successfully:', response.data);
      } catch (err) {
        console.error('Failed to save user:', err);
        console.error('Error details:', err.response?.data || err.message);
      }
      
      if (Number(network.chainId) !== TARGET_CHAIN_ID) {
        toast.error('Wrong network. Please switch to Sepolia Testnet.')
      } else {
        toast.success('Wallet connected')
      }
    } catch (err) {
      // Ignore if user already has a pending request
      if (err?.code !== -32002) {
        toast.error('Connection rejected')
      }
    } finally {
      connectingRef.current = false;
    }
  }, [getProvider])

  const disconnect = React.useCallback(() => {
    setAddress(null)
  }, [])

  const switchToTargetChain = React.useCallback(async () => {
    const provider = getProvider()
    if (!provider) return
    try {
      await provider.send('wallet_switchEthereumChain', [{ chainId: TARGET_CHAIN_PARAMS.chainId }])
      toast.success('Switched to Sepolia')
      const network = await provider.getNetwork()
      setChainId(Number(network.chainId))
    } catch (err) {
      // If the chain is not added to MetaMask, add it
      if (err && (err?.code === 4902 || err?.message?.includes('Unrecognized chain ID'))) {
        try {
          await provider.send('wallet_addEthereumChain', [TARGET_CHAIN_PARAMS])
          toast.success('Sepolia added. Switching...')
          await provider.send('wallet_switchEthereumChain', [{ chainId: TARGET_CHAIN_PARAMS.chainId }])
          const network = await provider.getNetwork()
          setChainId(Number(network.chainId))
        } catch (addErr) {
          toast.error('Failed to add/switch network')
        }
      } else {
        toast.error('Failed to switch network')
      }
    }
  }, [getProvider])

  React.useEffect(() => {
    refreshState()
    if (typeof window !== 'undefined' && window.ethereum) {
      const handlerAccounts = (accs) => {
        setAddress(accs && accs.length > 0 ? ethers.getAddress(accs[0]) : null)
      }
      const handlerChain = (cid) => {
        const parsed = typeof cid === 'string' ? parseInt(cid, 16) : Number(cid)
        setChainId(parsed)
        if (parsed !== TARGET_CHAIN_ID) {
          toast.error('Wrong network. Please switch to Sepolia Testnet to proceed.')
        }
      }
      window.ethereum.on('accountsChanged', handlerAccounts)
      window.ethereum.on('chainChanged', handlerChain)
      return () => {
        try {
          window.ethereum.removeListener('accountsChanged', handlerAccounts)
          window.ethereum.removeListener('chainChanged', handlerChain)
        } catch {}
      }
    }
  }, [refreshState])

  const value = React.useMemo(() => ({
    address,
    isConnected,
    chainId,
    isSepolia,
    connect,
    disconnect,
    switchToTargetChain,
    showSetupGuide,
    setShowSetupGuide,
  }), [address, isConnected, chainId, isSepolia, connect, disconnect, switchToTargetChain, showSetupGuide])

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  )
}
