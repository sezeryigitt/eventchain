export const groupByEvent = (list) => {
  const map = new Map();
  const orderMap = new Map(); // Track first occurrence order
  let orderIndex = 0;
  
  for (const p of list) {
    const key = p.event_id || `e-${p.id}`;
    if (!map.has(key)) {
      orderMap.set(key, orderIndex++);
      map.set(key, {
        event_id: p.event_id,
        title: p.event_title,
        date: p.event_date,
        venue: p.event_venue,
        _dt: p._dt || (p.event_date ? new Date(p.event_date).getTime() : null),
        tickets: new Map(),
      });
    }
    const grp = map.get(key);
    const tkey = p.ticket_id;
    if (!grp.tickets.has(tkey)) {
      grp.tickets.set(tkey, { ticket_id: p.ticket_id, name: p.ticket_name, price: p.price_eth, purchases: [] });
    }
    grp.tickets.get(tkey).purchases.push(p);
  }
  // Convert nested maps to arrays
  const arr = [...map.entries()].map(([key, g]) => ({
    ...g,
    _order: orderMap.get(key),
    tickets: [...g.tickets.values()].sort((a,b) => String(a.name||'').localeCompare(String(b.name||'')))
  }));
  // Preserve the input order (which is already sorted by user's preference)
  arr.sort((a,b) => a._order - b._order);
  return arr;
};

