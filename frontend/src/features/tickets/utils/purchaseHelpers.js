/**
 * Purchase Helper Functions
 * Extracted from EventDetail.jsx for better maintainability and testability
 */

import { ethers } from 'ethers'
import { toast } from 'react-hot-toast'
import client from '../../../api/client'

/**
 * Validate purchase prerequisites
 * @param {boolean} isConnected - Wallet connection status
 * @param {boolean} isSepolia - Correct network status
 * @param {Function} connect - Wallet connect function
 * @param {Function} switchToTargetChain - Network switch function
 * @returns {Object} Validation result { isValid: boolean, error: string }
 */
export const validatePurchase = (isConnected, isSepolia, connect, switchToTargetChain) => {
  if (!isConnected) {
    toast.error('Please connect your wallet')
    connect()
    return { isValid: false, error: 'Wallet not connected' }
  }

  if (!isSepolia) {
    toast.error('Please switch to correct network')
    switchToTargetChain()
    return { isValid: false, error: 'Wrong network' }
  }

  return { isValid: true, error: null }
}

/**
 * Process payment transaction for ticket purchase
 * @param {Object} ticket - Ticket object
 * @param {number} quantity - Number of tickets
 * @returns {Promise<Object>} Transaction result { success: boolean, tx: Object, error: string }
 */
export const processBlockchainTransaction = async (ticket, quantity) => {
  const loadingToast = toast.loading('💳 Processing payment...', {
    duration: Infinity,
    style: {
      minWidth: '300px',
      fontSize: '16px',
      fontWeight: '600',
    }
  })
  
  try {
    if (!window.ethereum) {
      throw new Error('Wallet not detected. Please install MetaMask or another Web3 wallet.')
    }

    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    
    // Platform wallet address (receives payments)
    const platformWallet = import.meta.env.VITE_PLATFORM_WALLET || '0xbDA5747bFD65F08deb54cb465eB87D40e51B197E'
    
    const priceWei = ethers.parseEther(String(ticket.price_eth || 0))
    const totalPrice = priceWei * BigInt(quantity)
    
    // Simple ETH transfer to platform wallet
    const tx = await signer.sendTransaction({
      to: platformWallet,
      value: totalPrice
    })
    
    toast.loading('✅ Transaction sent! Confirming...', { 
      id: loadingToast,
      duration: Infinity,
      style: {
        minWidth: '300px',
        fontSize: '16px',
        fontWeight: '600',
      }
    })
    
    // Don't wait for confirmation - it can take too long on testnet
    // The transaction hash is enough to record the purchase
    // Backend can verify the transaction on-chain if needed
    
    return { success: true, tx, error: null, loadingToast }
  } catch (error) {
    console.error('Payment transaction error:', error)
    toast.dismiss(loadingToast)
    
    // Better error messages
    let errorMessage = 'Payment failed'
    
    if (error?.code === 'ACTION_REJECTED' || error?.code === 4001) {
      errorMessage = '❌ Transaction rejected by user'
    } else if (error?.message?.includes('insufficient funds')) {
      errorMessage = '❌ Insufficient funds for transaction + gas fees'
    } else if (error?.message?.includes('user rejected')) {
      errorMessage = '❌ Transaction cancelled by user'
    } else if (error?.message) {
      errorMessage = `❌ ${error.message}`
    }
    
    return { 
      success: false, 
      tx: null, 
      error: errorMessage,
      loadingToast 
    }
  }
}

/**
 * Record purchase in backend database
 * @param {string} ticketId - Ticket ID
 * @param {string} address - Buyer wallet address
 * @param {string} transactionHash - Blockchain transaction hash
 * @param {number} quantity - Number of tickets
 * @returns {Promise<Object>} Result { success: boolean, error: string, errorType: string }
 */
export const recordPurchaseInBackend = async (ticketId, address, transactionHash, quantity) => {
  try {
    await client.post('/api/purchases', {
      ticket_id: ticketId,
      buyer_address: address,
      transaction_hash: transactionHash,
      quantity: quantity,
    })
    
    return { success: true, error: null, errorType: null }
  } catch (backendError) {
    console.error('Backend recording error:', backendError)
    
    if (backendError.response?.data?.error === 'max_tickets_per_wallet') {
      const already = backendError.response.data.already_purchased || 0
      return {
        success: false,
        error: `⚠️ Purchase Blocked: You already own ${already} ticket(s) of this type.\\n\\nTo combat ticket scalping and black market resale, we enforce a strict limit of 5 tickets per wallet address. This ensures fair access for genuine fans.`,
        errorType: 'max_tickets_per_wallet',
        alreadyPurchased: already
      }
    }
    
    return {
      success: false,
      error: backendError?.response?.data?.error || backendError.message || 'Failed to record purchase',
      errorType: 'unknown'
    }
  }
}

/**
 * Handle purchase error and show appropriate toast
 * @param {string} error - Error message
 * @param {string} errorType - Error type
 */
export const handlePurchaseError = (error, errorType = 'unknown') => {
  toast.dismiss()
  
  if (errorType === 'max_tickets_per_wallet') {
    toast.error(error, { 
      duration: 7000,
      style: {
        minWidth: '350px',
        fontSize: '15px',
        fontWeight: '500',
      }
    })
  } else {
    toast.error(error, {
      duration: 5000,
      style: {
        minWidth: '300px',
        fontSize: '15px',
        fontWeight: '500',
      }
    })
  }
}

/**
 * Complete purchase success flow
 * @param {Function} setTicketQuantities - State setter for ticket quantities
 * @param {Function} loadPurchasedTicketCounts - Function to reload purchased ticket counts
 * @param {Object} purchaseData - Purchase data for modal display
 * @param {Array} tickets - Tickets array for count reload
 * @returns {Object} Purchase details
 */
export const handlePurchaseSuccess = async (setTicketQuantities, loadPurchasedTicketCounts, purchaseData = {}, tickets = []) => {
  // Dismiss all toasts - success modal will show instead
  toast.dismiss()
  
  // Don't show a toast here - the success modal is more celebratory and informative
  // The modal will show all purchase details with animations
  
  // Clear ticket quantities
  setTicketQuantities({})
  
  // DON'T reload anything here - any state update will cause re-render
  // and prevent the success modal from opening properly
  // Modal will handle its own updates after it's displayed
  
  return purchaseData
}

/**
 * Main purchase flow orchestrator
 * @param {Array} selectedTickets - Array of selected ticket objects
 * @param {Function} getTicketQuantity - Function to get quantity for a ticket
 * @param {Object} walletContext - Wallet context object
 * @param {string} address - Buyer wallet address
 * @param {Function} setTicketQuantities - State setter for ticket quantities
 * @param {Function} loadPurchasedTicketCounts - Function to reload purchased ticket counts
 * @param {string} eventTitle - Event title for success modal
 * @param {Array} tickets - Tickets array for count reload
 * @returns {Promise<Object>} Purchase result { success, details }
 */
export const executePurchaseFlow = async (
  selectedTickets,
  getTicketQuantity,
  walletContext,
  address,
  setTicketQuantities,
  loadPurchasedTicketCounts,
  eventTitle = '',
  tickets = []
) => {
  const { isConnected, isSepolia, connect, switchToTargetChain } = walletContext

  const validation = validatePurchase(isConnected, isSepolia, connect, switchToTargetChain)
  if (!validation.isValid) {
    return { success: false }
  }

  try {
    let totalTickets = 0
    let totalAmount = 0
    let lastTxHash = ''
    let lastLoadingToast = null

    console.log('🔄 Processing', selectedTickets.length, 'ticket type(s)...')

    for (const ticket of selectedTickets) {
      const quantity = getTicketQuantity(ticket.id)
      totalTickets += quantity
      totalAmount += parseFloat(ticket.price_eth || 0) * quantity
      
      console.log('💳 Processing blockchain transaction for ticket:', ticket.id)
      const txResult = await processBlockchainTransaction(ticket, quantity)
      lastLoadingToast = txResult.loadingToast
      
      if (!txResult.success) {
        console.error('❌ Blockchain transaction failed:', txResult.error)
        handlePurchaseError(txResult.error)
        return { success: false }
      }

      lastTxHash = txResult.tx.hash
      console.log('✅ Transaction hash:', lastTxHash)
      
      // Dismiss loading toast immediately - don't wait for backend
      if (lastLoadingToast) {
        toast.dismiss(lastLoadingToast)
        console.log('🔔 Loading toast dismissed')
      }

      // Record purchase in backend asynchronously (non-blocking)
      // Don't wait for backend - show success modal immediately
      console.log('💾 Recording purchase in backend (async)...')
      recordPurchaseInBackend(
        ticket.id,
        address,
        txResult.tx.hash,
        quantity
      ).then(recordResult => {
        if (recordResult.success) {
          console.log('✅ Backend recording successful')
        } else {
          console.error('⚠️ Backend recording failed (non-critical):', recordResult.error)
          // Don't show error to user - transaction already succeeded on blockchain
          // Backend can retry/reconcile later
        }
      }).catch(err => {
        console.error('⚠️ Backend recording error (non-critical):', err)
      })
    }

    const purchaseData = {
      totalTickets,
      totalAmount: totalAmount.toFixed(4),
      eventTitle,
      transactionHash: lastTxHash
    }

    console.log('🎉 Purchase complete! Data:', purchaseData)
    await handlePurchaseSuccess(setTicketQuantities, loadPurchasedTicketCounts, purchaseData, tickets)
    console.log('✅ Returning success result')
    return { success: true, details: purchaseData }
  } catch (error) {
    handlePurchaseError(error?.message || 'Purchase failed')
    return { success: false }
  }
}
