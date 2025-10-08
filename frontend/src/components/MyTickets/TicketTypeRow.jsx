import React from 'react';
import { toast } from 'react-hot-toast';
import Modal from '../../components/Modal';
import QrIcon from '../../components/icons/QrIcon';
import TransferIcon from '../../components/icons/TransferIcon';
import client from '../../api/client';

function TicketTypeRow({ type, apiBase, ordinals }) {
  const [open, setOpen] = React.useState(false);
  const [qrModalOpen, setQrModalOpen] = React.useState(false);
  const [transferModalOpen, setTransferModalOpen] = React.useState(false);
  const [recipient, setRecipient] = React.useState("");
  const [transferLoading, setTransferLoading] = React.useState(false);
  const [transferError, setTransferError] = React.useState("");
  // Track which purchase IDs have tx info expanded
  const [techOpen, setTechOpen] = React.useState(() => new Set());
  const count = type.purchases.length;
  // Stable ascending order for user-facing numbering starting from 1
  const purchasesSorted = React.useMemo(() => {
    return [...type.purchases].sort((a,b) => (a.id||0) - (b.id||0));
  }, [type.purchases]);
  
  const copyTx = async (tx) => {
    try { await navigator.clipboard.writeText(String(tx || '')); toast('Tx kopyalandı'); } catch {}
  };
  
  const toggleTech = (id) => {
    setTechOpen(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  
  // Transfer logic
  const onTransfer = async (purchaseId) => {
    setTransferLoading(true);
    setTransferError("");
    try {
      // Backend API call (dummy, replace with contract logic if needed)
      await client.post(`/api/transfer`, { purchaseId, recipient });
      toast('Transfer başarılı!');
      setTransferModalOpen(false);
      setRecipient("");
    } catch (err) {
      setTransferError('Transfer başarısız: ' + (err?.response?.data?.error || err.message));
    } finally {
      setTransferLoading(false);
    }
  };
  
  return (
    <div className="rounded-xl border border-gray-100 p-4 bg-gradient-to-r from-gray-50 to-white hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="text-lg font-semibold text-gray-900">{type.name || 'Ticket'}</div>
            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              {type.price} ETH
            </span>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            You own <span className="font-semibold text-gray-800">{count}</span> {count > 1 ? 'tickets' : 'ticket'} for this type.
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            className={`text-sm px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              open 
                ? 'bg-gray-800 text-white hover:bg-black shadow-md' 
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
            }`} 
            onClick={() => setOpen(v => !v)}
          >
            {open ? 'Hide Details' : 'Show Details'}
          </button>
          <button 
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors" 
            onClick={() => setQrModalOpen(true)}
          >
            <QrIcon /> 
            <span className="hidden sm:inline">QR Code</span>
          </button>
          <button 
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors" 
            onClick={() => setTransferModalOpen(true)}
          >
            <TransferIcon /> 
            <span className="hidden sm:inline">Transfer</span>
          </button>
        </div>
      </div>
      
      {/* Ticket Details */}
      {open && (
        <div className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {purchasesSorted.map((p, idx) => (
              <div key={p.id} className="rounded-lg border border-gray-200 bg-white p-3 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-1 rounded">
                      #{ordinals && ordinals.get(p.id) ? ordinals.get(p.id) : idx + 1}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                        techOpen.has(p.id)
                          ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                          : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                      }`}
                      onClick={() => toggleTech(p.id)}
                    >
                      {techOpen.has(p.id) ? 'Hide TX' : 'Show TX'}
                    </button>
                    <span className={`text-xs px-2 py-1 rounded ${
                      p.verified 
                        ? 'bg-green-100 text-green-700 border border-green-200' 
                        : 'bg-gray-100 text-gray-700 border border-gray-200'
                    }`}>
                      {p.verified ? '✓ Verified' : '⏳ Pending'}
                    </span>
                  </div>
                </div>
                
                {techOpen.has(p.id) && (
                  <div className="mt-2 p-2 bg-gray-50 rounded border">
                    <div className="text-xs text-gray-600 mb-1 font-medium">Transaction Hash</div>
                    <div className="flex items-start gap-2">
                      <code className="font-mono text-xs break-all bg-white border rounded px-2 py-1 flex-1">
                        {p.transaction_hash || 'No hash available'}
                      </code>
                      <button 
                        className="text-xs px-2 py-1 rounded border hover:bg-white whitespace-nowrap transition-colors" 
                        onClick={() => copyTx(p.transaction_hash)}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QR Modal */}
      <Modal open={qrModalOpen} onClose={() => setQrModalOpen(false)} title={`${type.name || 'Ticket'} • QR Codes (${count})`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {purchasesSorted.map((p, idx) => (
            <div key={p.id} className="rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    #{ordinals && ordinals.get(p.id) ? ordinals.get(p.id) : idx + 1}
                  </div>
                </div>
                <a 
                  className="text-sm px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors" 
                  href={`${apiBase}/api/purchases/${p.id}/qr`} 
                  target="_blank" 
                  rel="noreferrer"
                >
                  View QR
                </a>
              </div>
              <div className="text-sm text-gray-700">Ticket QR Code</div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Transfer Modal */}
      <Modal open={transferModalOpen} onClose={() => setTransferModalOpen(false)} title={`Transfer • ${type.name || 'Ticket'}`}>
        <p className="text-sm text-gray-600 mb-3">
          Transfer this ticket to another wallet address. Enter the recipient's address below.
        </p>
        <input
          type="text"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Recipient wallet address (0x...)"
          value={recipient}
          onChange={e => setRecipient(e.target.value)}
        />
        {transferError && (
          <div className="text-red-500 text-sm mb-3 p-2 bg-red-50 rounded border border-red-200">
            {transferError}
          </div>
        )}
        <div className="space-y-2">
          {type.purchases.map(p => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
              <div className="text-sm font-medium">
                Ticket #{ordinals && ordinals.get(p.id) ? ordinals.get(p.id) : p.id}
              </div>
              <button
                className="text-sm px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                disabled={transferLoading || !recipient}
                onClick={() => onTransfer(p.id)}
              >
                {transferLoading ? 'Transferring...' : 'Transfer'}
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}

export default TicketTypeRow;