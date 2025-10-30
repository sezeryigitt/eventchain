import React from 'react';

const USD_ESTIMATE_RATE = 3200;
const NETWORK_NAME = 'Hardhat Testnet';

/**
 * Order Summary Component
 * Displays selected tickets and total price with wallet connection status
 */
export default function OrderSummary({
  selectedTickets,
  getTicketQuantity,
  getTotalPrice,
  highlightSummary,
  isConnected,
  isSepolia,
  connect,
  switchToTargetChain,
  handlePurchaseClick
}) {
  return (
    <div className="sticky top-24">
      <div className={`bg-white rounded-xl shadow-lg border-2 overflow-hidden transition-all duration-300 ${
        highlightSummary ? 'border-blue-400 shadow-blue-200 shadow-2xl' : 'border-slate-200'
      }`}>
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Order Summary
            </h3>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-white/20 rounded-md">
              <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs font-bold text-white">{NETWORK_NAME}</span>
            </div>
          </div>
        </div>

        <div className="p-5">
          {selectedTickets.length === 0 ? (
            <EmptyOrderState />
          ) : (
            <>
              <TicketsList 
                selectedTickets={selectedTickets}
                getTicketQuantity={getTicketQuantity}
              />
              <TotalPrice getTotalPrice={getTotalPrice} />
            </>
          )}
        </div>

        {selectedTickets.length > 0 && (
          <div className="px-5 pb-5">
            <GasFeeWarning />
            <PurchaseButton
              isConnected={isConnected}
              isSepolia={isSepolia}
              connect={connect}
              switchToTargetChain={switchToTargetChain}
              handlePurchaseClick={handlePurchaseClick}
            />
          </div>
        )}
      </div>
      
      <InfoCards />
    </div>
  );
}

function EmptyOrderState() {
  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-3">
        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <p className="text-sm font-medium text-slate-600">No tickets selected</p>
      <p className="text-xs text-slate-500 mt-1">Select quantity to add tickets</p>
    </div>
  );
}

function TicketsList({ selectedTickets, getTicketQuantity }) {
  return (
    <div className="space-y-3">
      {selectedTickets.map(ticket => {
        const quantity = getTicketQuantity(ticket.id);
        const priceEth = parseFloat(ticket.price_eth || 0);
        const totalUSD = priceEth * USD_ESTIMATE_RATE * quantity;
        
        return (
          <div key={ticket.id} className="flex items-start justify-between py-2 border-b border-slate-200 last:border-0 transition-colors hover:bg-slate-50">
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">{quantity} × {ticket.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{ticket.price_eth} ETH each</p>
            </div>
            <div className="text-right ml-3 min-w-[90px]">
              <p className="text-sm font-bold text-slate-900 tabular-nums">{(priceEth * quantity).toFixed(4)} ETH</p>
              <p className="text-xs text-slate-500 tabular-nums">
                ≈ {new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0
                }).format(totalUSD)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TotalPrice({ getTotalPrice }) {
  const { totalUSD, totalETH } = getTotalPrice();
  
  return (
    <div className="pt-3 border-t-2 border-slate-300 mt-4">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-semibold text-slate-600">Total</span>
        <div className="text-right min-w-[90px]">
          <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tabular-nums">
            {totalETH.toFixed(4)} ETH
          </p>
          <p className="text-sm text-slate-500 tabular-nums">
            ≈ {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0
            }).format(totalUSD)}
          </p>
        </div>
      </div>
      <p className="text-xs text-slate-500 text-right mt-2 italic">+ Gas fees (added by wallet)</p>
    </div>
  );
}

function GasFeeWarning() {
  return (
    <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
      <div className="flex items-start gap-2">
        <svg className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        <div>
          <p className="text-xs font-bold text-amber-900">Gas Fees Apply</p>
          <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
            Network transaction fees (gas) will be added by your wallet and are not included above.
          </p>
        </div>
      </div>
    </div>
  );
}

function PurchaseButton({ isConnected, isSepolia, connect, switchToTargetChain, handlePurchaseClick }) {
  if (!isConnected) {
    return (
      <>
        <WalletInfoBox 
          title="Connect Your Wallet"
          description="You'll need a Web3 wallet (like MetaMask) to purchase tickets on the blockchain."
          iconColor="blue"
        />
        <button
          onClick={connect}
          className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
          Connect Wallet to Continue
        </button>
      </>
    );
  }

  if (!isSepolia) {
    return (
      <>
        <WalletInfoBox 
          title="Wrong Network"
          description={`Please switch to ${NETWORK_NAME} to purchase tickets.`}
          iconColor="amber"
        />
        <button
          onClick={switchToTargetChain}
          className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
          Switch to {NETWORK_NAME}
        </button>
      </>
    );
  }

  return (
    <>
      <button
        onClick={handlePurchaseClick}
        className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        Complete Purchase
      </button>
      
      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-emerald-700">
        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
        <span className="font-semibold">Wallet Connected</span>
      </div>
    </>
  );
}

function WalletInfoBox({ title, description, iconColor }) {
  const colors = {
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      iconBg: 'bg-blue-100',
      iconText: 'text-blue-600',
      titleText: 'text-blue-900',
      descText: 'text-blue-800'
    },
    amber: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      iconBg: 'bg-amber-100',
      iconText: 'text-amber-600',
      titleText: 'text-amber-900',
      descText: 'text-amber-800'
    }
  };
  
  const color = colors[iconColor] || colors.blue;
  
  return (
    <div className={`mb-4 p-4 ${color.bg} rounded-lg border ${color.border}`}>
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 ${color.iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
          <svg className={`w-6 h-6 ${color.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
        </div>
        <div>
          <p className={`text-sm font-bold ${color.titleText} mb-1`}>{title}</p>
          <p className={`text-xs ${color.descText} leading-relaxed`}>{description}</p>
        </div>
      </div>
    </div>
  );
}

function InfoCards() {
  return (
    <div className="mt-4 space-y-3">
      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <p className="text-xs text-blue-900 leading-relaxed">
            <strong>Secure Payment:</strong> All transactions are processed on the blockchain. Your tickets will be delivered instantly to your wallet.
          </p>
        </div>
      </div>
      
      <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <p className="text-xs text-emerald-900 leading-relaxed">
            <strong>Network:</strong> Purchases are made on {NETWORK_NAME}. Ensure you have ETH for gas fees.
          </p>
        </div>
      </div>
    </div>
  );
}
