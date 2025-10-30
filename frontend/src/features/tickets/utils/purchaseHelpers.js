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
 * Convert ticket ID to blockchain ID
 * @param {Object} ticket - Ticket object
 * @returns {BigInt} Blockchain ticket ID
 */
export const getBlockchainTicketId = (ticket) => {
  if (ticket.blockchain_id) {
    return BigInt(ticket.blockchain_id)
  }
  
  const hexId = ticket.id.toString()
  return BigInt('0x' + hexId)
}

/**
 * Process blockchain transaction for ticket purchase
 * @param {Object} ticket - Ticket object
 * @param {number} quantity - Number of tickets
 * @returns {Promise<Object>} Transaction result { success: boolean, tx: Object, error: string }
 */
export const processBlockchainTransaction = async (ticket, quantity) => {
  try {
    if (!window.ethereum) {
      throw new Error('Wallet not detected')
    }

    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    
    const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS
    if (!contractAddress) {
      throw new Error('Contract not configured')
    }

    const abi = ['function buy(uint256 id) payable']
    const contract = new ethers.Contract(contractAddress, abi, signer)
    
    const priceWei = ethers.parseEther(String(ticket.price_eth || 0))
    const totalPrice = priceWei * BigInt(quantity)
    const ticketBlockchainId = getBlockchainTicketId(ticket)
    
    toast.loading('Processing transaction...')
    const tx = await contract.buy(ticketBlockchainId, { value: totalPrice })
    await tx.wait()
    
    return { success: true, tx, error: null }
  } catch (error) {
    console.error('Blockchain transaction error:', error)
    return { 
      success: false, 
      tx: null, 
      error: error?.message || 'Transaction failed' 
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
    toast.error(error, { duration: 7000 })
  } else {
    toast.error(error)
  }
}

/**
 * Complete purchase success flow
 * @param {Function} setTicketQuantities - State setter for ticket quantities
 * @param {Function} loadEventData - Function to reload event data
 */
export const handlePurchaseSuccess = async (setTicketQuantities, loadEventData) => {
  toast.dismiss()
  toast.success('Tickets purchased successfully! 🎉')
  setTicketQuantities({})
  await loadEventData()
}

/**
 * Main purchase flow orchestrator
 * @param {Array} selectedTickets - Array of selected ticket objects
 * @param {Function} getTicketQuantity - Function to get quantity for a ticket
 * @param {Object} walletContext - Wallet context object
 * @param {string} address - Buyer wallet address
 * @param {Function} setTicketQuantities - State setter for ticket quantities
 * @param {Function} loadEventData - Function to reload event data
 * @returns {Promise<boolean>} Success status
 */
export const executePurchaseFlow = async (
  selectedTickets,
  getTicketQuantity,
  walletContext,
  address,
  setTicketQuantities,
  loadEventData
) => {
  const { isConnected, isSepolia, connect, switchToTargetChain } = walletContext

  const validation = validatePurchase(isConnected, isSepolia, connect, switchToTargetChain)
  if (!validation.isValid) {
    return false
  }

  try {
    for (const ticket of selectedTickets) {
      const quantity = getTicketQuantity(ticket.id)
      
      const txResult = await processBlockchainTransaction(ticket, quantity)
      if (!txResult.success) {
        handlePurchaseError(txResult.error)
        return false
      }

      const recordResult = await recordPurchaseInBackend(
        ticket.id,
        address,
        txResult.tx.hash,
        quantity
      )

      if (!recordResult.success) {
        handlePurchaseError(recordResult.error, recordResult.errorType)
        
        if (recordResult.errorType === 'max_tickets_per_wallet') {
          await loadEventData()
        }
        
        return false
      }
    }

    await handlePurchaseSuccess(setTicketQuantities, loadEventData)
    return true
  } catch (error) {
    handlePurchaseError(error?.message || 'Purchase failed')
    return false
  }
}
