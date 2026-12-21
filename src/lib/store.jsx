import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { loadState, saveState } from './storage';
import { sampleProducts, sampleCustomers, sampleSales, sampleMovements } from './sampleData';
import { uid, todayISO } from './format';

const StoreContext = createContext(null);

const defaultSettings = {
  businessName: 'StockWise Trading Co.',
  ownerName: 'Admin',
  email: 'admin@stockwise.in',
  phone: '+91 98765 43210',
  address: 'Anna Salai, Chennai, Tamil Nadu 600002',
  taxPercent: 18,
  lowStockThreshold: 10,
  currency: 'INR',
  receiptFooter: 'Thank you for your business!',
};

export function StoreProvider({ children, userId }) {
  const KEYS = useMemo(() => {
    const suffix = userId ? `_${userId}` : '';
    return {
      products: `sw_products${suffix}`,
      customers: `sw_customers${suffix}`,
      sales: `sw_sales${suffix}`,
      movements: `sw_movements${suffix}`,
      settings: `sw_settings${suffix}`,
      seeded: `sw_seeded${suffix}`,
    };
  }, [userId]);

  const [products, setProducts] = useState(() => loadState(KEYS.products, null));
  const [customers, setCustomers] = useState(() => loadState(KEYS.customers, null));
  const [sales, setSales] = useState(() => loadState(KEYS.sales, null));
  const [movements, setMovements] = useState(() => loadState(KEYS.movements, null));
  const [settings, setSettings] = useState(() => loadState(KEYS.settings, defaultSettings));

  // Initialize data for this user on mount or when userId changes
  useEffect(() => {
    const seeded = loadState(KEYS.seeded, false);
    if (!seeded) {
      // New user: start with empty data (no sample seeding)
      setProducts([]);
      setCustomers([]);
      setSales([]);
      setMovements([]);
      saveState(KEYS.products, []);
      saveState(KEYS.customers, []);
      saveState(KEYS.sales, []);
      saveState(KEYS.movements, []);
      saveState(KEYS.settings, defaultSettings);
      saveState(KEYS.seeded, true);
    } else {
      // Returning user: load their saved data
      setProducts(loadState(KEYS.products, []));
      setCustomers(loadState(KEYS.customers, []));
      setSales(loadState(KEYS.sales, []));
      setMovements(loadState(KEYS.movements, []));
      setSettings(loadState(KEYS.settings, defaultSettings));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => { if (products) saveState(KEYS.products, products); }, [products, KEYS]);
  useEffect(() => { if (customers) saveState(KEYS.customers, customers); }, [customers, KEYS]);
  useEffect(() => { if (sales) saveState(KEYS.sales, sales); }, [sales, KEYS]);
  useEffect(() => { if (movements) saveState(KEYS.movements, movements); }, [movements, KEYS]);
  useEffect(() => { if (settings) saveState(KEYS.settings, settings); }, [settings, KEYS]);

  const addProduct = useCallback((data) => {
    const p = { id: uid(), createdAt: todayISO(), ...data };
    setProducts((prev) => [p, ...(prev || [])]);
    addMovement({ productId: p.id, productName: p.name, type: 'in', quantity: data.quantity, note: 'Initial stock' });
    return p;
  }, []);

  const updateProduct = useCallback((id, data) => {
    setProducts((prev) => (prev || []).map((p) => (p.id === id ? { ...p, ...data } : p)));
  }, []);

  const deleteProduct = useCallback((id) => {
    setProducts((prev) => (prev || []).filter((p) => p.id !== id));
  }, []);

  const addCustomer = useCallback((data) => {
    const c = { id: uid(), createdAt: todayISO(), ...data };
    setCustomers((prev) => [c, ...(prev || [])]);
    return c;
  }, []);

  const updateCustomer = useCallback((id, data) => {
    setCustomers((prev) => (prev || []).map((c) => (c.id === id ? { ...c, ...data } : c)));
  }, []);

  const deleteCustomer = useCallback((id) => {
    setCustomers((prev) => (prev || []).filter((c) => c.id !== id));
  }, []);

  const addMovement = useCallback((m) => {
    const move = { id: uid(), date: todayISO(), ...m };
    setMovements((prev) => [move, ...(prev || [])]);
  }, []);

  const adjustStock = useCallback((productId, delta, note, type = 'adjustment') => {
    setProducts((prev) =>
      (prev || []).map((p) => {
        if (p.id !== productId) return p;
        const newQty = Math.max(0, p.quantity + delta);
        return { ...p, quantity: newQty };
      })
    );
    const product = (products || []).find((p) => p.id === productId);
    addMovement({
      productId,
      productName: product?.name || 'Unknown',
      type: delta >= 0 ? 'in' : 'out',
      quantity: Math.abs(delta),
      note: note || (type === 'adjustment' ? 'Stock adjustment' : 'Manual update'),
    });
  }, [products, addMovement]);

  const createSale = useCallback(({ customerId, items, paymentMethod }) => {
    const total = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const sale = {
      id: uid(),
      receiptNo: 'INV-' + Date.now().toString().slice(-6),
      customerId,
      items: items.map((it) => ({
        productId: it.productId,
        name: it.name,
        price: it.price,
        quantity: it.quantity,
        subtotal: it.price * it.quantity,
      })),
      total,
      paymentMethod: paymentMethod || 'Cash',
      date: todayISO(),
    };
    setSales((prev) => [sale, ...(prev || [])]);
    setProducts((prev) =>
      (prev || []).map((p) => {
        const line = items.find((it) => it.productId === p.id);
        if (!line) return p;
        return { ...p, quantity: Math.max(0, p.quantity - line.quantity) };
      })
    );
    items.forEach((it) => {
      const move = {
        productId: it.productId,
        productName: it.name,
        type: 'out',
        quantity: it.quantity,
        note: `Sale ${sale.receiptNo}`,
      };
      setMovements((prev) => [{ id: uid(), date: todayISO(), ...move }, ...(prev || [])]);
    });
    return sale;
  }, []);

  const updateSettings = useCallback((data) => {
    setSettings((prev) => ({ ...prev, ...data }));
  }, []);

  const resetData = useCallback(() => {
    const ps = sampleProducts();
    const cs = sampleCustomers();
    const ss = sampleSales(ps, cs);
    const ms = sampleMovements(ps);
    setProducts(ps); setCustomers(cs); setSales(ss); setMovements(ms); setSettings(defaultSettings);
  }, []);

  const clearData = useCallback(() => {
    setProducts([]); setCustomers([]); setSales([]); setMovements([]);
  }, []);

  const value = useMemo(
    () => ({
      products: products || [],
      customers: customers || [],
      sales: sales || [],
      movements: movements || [],
      settings,
      addProduct, updateProduct, deleteProduct,
      addCustomer, updateCustomer, deleteCustomer,
      adjustStock, createSale, addMovement,
      updateSettings, resetData, clearData,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, customers, sales, movements, settings]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
