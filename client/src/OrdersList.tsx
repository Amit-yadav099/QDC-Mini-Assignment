import React from 'react';
import type { Order, Garment } from './App';

interface Props {
  orders: Order[];
  selectedStatus: 'all' | 'received' | 'in_cleaning' | 'ready' | 'delivered';
}


const statusLabel: Record<string, string> = {
  received: 'Received',
  in_cleaning: 'In Cleaning',
  ready: 'Ready for Pickup',
  delivered: 'Delivered',
};



export const OrdersList: React.FC<Props> = ({ orders, selectedStatus }) => {

// to filter the garments 
   const filterGarments = (garments: Garment[]) => {
    if (selectedStatus === 'all') return garments;
    return garments.filter(g => g.status === selectedStatus);
  };

  // for at least one matching
  const hasAnyMatchingGarment = orders.some(order => 
    filterGarments(order.garments).length > 0
  );

    if (orders.length === 0) {
    return <p>No active orders.</p>;
  }

  if (!hasAnyMatchingGarment) {
    return <p>No garments match the selected status: <strong>{selectedStatus}</strong>.</p>;
  }


    return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {orders.map((order) => {
        const filteredGarments = filterGarments(order.garments);
        if (filteredGarments.length === 0) return null; // skip this order
        return (
          <div
            key={order.id}
            style={{
              border: '1px solid #ccc',
              borderRadius: 4,
              padding: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong>{order.id}</strong>
              <span>{order.customerName}</span>
            </div>
            <small>Created: {new Date(order.createdAt).toLocaleString()}</small>
            <ul>
              {filteredGarments.map((g) => (
                <li key={g.id}>
                  {g.description} - <em>{statusLabel[g.status] ?? g.status}</em>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
};