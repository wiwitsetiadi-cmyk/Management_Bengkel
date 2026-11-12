import { useState, useCallback } from 'react';
import { fetchApi } from '../api';
import type { Order, Sparepart, Service, Transaction, Mechanic } from '../data';

export function useData(showToast: (msg: string) => void) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [parts, setParts] = useState<Sparepart[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [resOrders, resParts, resTransactions, resMechanics, resServices] = await Promise.all([
        fetchApi('/api/orders'),
        fetchApi('/api/spareparts'),
        fetchApi('/api/transactions'),
        fetchApi('/api/mechanics'),
        fetchApi('/api/services')
      ]);

      let hasError = false;

      if (resOrders.ok) { setOrders(await resOrders.json()); } else { hasError = true; }
      if (resParts.ok) { setParts(await resParts.json()); } else { hasError = true; }
      if (resTransactions.ok) { setTransactions(await resTransactions.json()); } else { hasError = true; }
      if (resMechanics.ok) { setMechanics(await resMechanics.json()); } else { hasError = true; }
      if (resServices.ok) { setServices(await resServices.json()); } else { hasError = true; }

      if (hasError) {
        showToast('Gagal terhubung ke database server');
      }
    } catch (error) {
      console.error('Fetch Error:', error);
      showToast('Gagal terhubung ke database server');
    }
  }, [showToast]);

  // ✅ MVP-1 1.7: refreshOrders untuk polling dasbor. Tanpa toast, gagal = state lama.
  const refreshOrders = useCallback(async () => {
    try {
      const res = await fetchApi('/api/orders');
      if (res.ok) {
        setOrders(await res.json());
      }
    } catch (error) {
      // Diamkan jika gagal, pertahankan state lama
    }
  }, []);

  // Kembalikan semua state dan fungsi agar bisa dipakai di App.tsx
  return {
    orders, setOrders,
    parts, setParts,
    services, setServices,
    transactions, setTransactions,
    mechanics, setMechanics,
    fetchData,
    refreshOrders // ✅ MVP-1 1.7
  };
}