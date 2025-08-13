import React from 'react'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'

const TARGET_CHAIN_ID = 31337 // Hardhat local

export const WalletContext = React.createContext({
  address: null,
  isConnected: false,
  chainId: null,
  isSepolia: false,
  connect: async () => {},
  disconnect: () => {},
})

export function WalletProvider({ children }) {
  const [address, setAddress] = React.useState(null)
  const [chainId, setChainId] = React.useState(null)

  const isConnected = !!address
  const isSepolia = chainId === TARGET_CHAIN_ID

  const getProvider = React.useCallback(() => {
    if (typeof window !== 'undefined' && window.ethereum) {
      return new ethers.BrowserProvider(window.ethereum)
    }
    toast.error('MetaMask not found')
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
    const provider = getProvider()
    if (!provider) return
    try {
      const accounts = await provider.send('eth_requestAccounts', [])
      const network = await provider.getNetwork()
      setChainId(Number(network.chainId))
      const addr = ethers.getAddress(accounts[0])
      setAddress(addr)
      if (Number(network.chainId) !== TARGET_CHAIN_ID) {
        toast.error('Wrong network. Please switch to Hardhat Local Network.')
      } else {
        toast.success('Wallet connected')
      }
    } catch (err) {
      toast.error('Connection rejected')
    }
  }, [getProvider])

  const disconnect = React.useCallback(() => {
    setAddress(null)
  }, [])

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
          toast.error('Wrong network. Switch to Hardhat Local Network to proceed.')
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
  }), [address, isConnected, chainId, isSepolia, connect, disconnect])

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  )
}
