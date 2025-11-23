import { useState, useMemo, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import client from '../../../api/client';
import { groupByEvent } from '../../events/utils/event';

export function useMyTickets(address) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all'); // all | upcoming | past | refunded
  const [sort, setSort] = useState('date_asc'); // date_asc | date_desc | title_asc | title_desc
  const [viewMode, setViewMode] = useState('cards'); // cards | list | calendar

  useEffect(() => {
    if (!address) {
      setLoading(false);
      return;
    }
    let mounted = true;
    setLoading(true);
    (async () => {
      try {
        const { data } = await client.get(`/api/purchases`, { params: { buyer: address } });
        if (mounted) {
          setItems(data || []);
          setLoading(false);
        }
      } catch (e) {
        if (mounted) {
          toast.error('Failed to fetch purchases');
          setLoading(false);
        }
      }
    })();
    return () => { mounted = false; };
  }, [address]);

  const cleanItems = useMemo(() => (items || []).filter(p => {
    // Filter out purchases with missing critical event data
    // Allow tickets even if ticket_name is null (will show as "Unknown Ticket")
    return p.event_title && 
           p.event_date && 
           p.event_id;
  }), [items]);

  // Derived groups
  const now = Date.now();
  const withDerived = useMemo(() => cleanItems.map(p => {
    const dt = p.event_date ? new Date(p.event_date).getTime() : null;
    const upcoming = dt ? dt >= now : true;
    const refunded = p.is_active === 0;
    const status = refunded ? 'refunded' : (upcoming ? 'upcoming' : 'past');
    return { ...p, _status: status, _dt: dt };
  }), [cleanItems, now]);

  // Filter + search
  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return withDerived.filter(p => {
      if (status !== 'all' && p._status !== status) return false;
      if (!qq) return true;
      const hay = `${p.event_title || ''} ${p.ticket_name || ''} ${p.event_venue || ''}`.toLowerCase();
      return hay.includes(qq);
    });
  }, [withDerived, q, status]);

  // Sort
  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sort) {
      case 'date_asc':
        arr.sort((a,b) => (a._dt||0) - (b._dt||0)); break;
      case 'title_asc':
        arr.sort((a,b) => String(a.event_title||'').localeCompare(String(b.event_title||''))); break;
      case 'title_desc':
        arr.sort((a,b) => String(b.event_title||'').localeCompare(String(a.event_title||''))); break;
      case 'date_desc':
      default:
        arr.sort((a,b) => (b._dt||0) - (a._dt||0)); break;
    }
    return arr;
  }, [filtered, sort]);

  // Group by status for sections
  // Sections use sorted data which already includes status filter and search
  const sections = useMemo(() => ({
    upcoming: sorted.filter(p => p._status === 'upcoming'),
    past: sorted.filter(p => p._status === 'past'),
    refunded: sorted.filter(p => p._status === 'refunded'),
  }), [sorted]);
  
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4001';

  return {
    loading,
    q,
    setQ,
    status,
    setStatus,
    sort,
    setSort,
    viewMode,
    setViewMode,
    cleanItems: sorted,  // Return sorted and filtered items
    sections,
    now,
    apiBase,
    groupByEvent
  };
}

