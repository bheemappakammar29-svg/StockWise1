import { uid } from './format';

const now = Date.now();
const day = 86400000;

export const sampleProducts = () => [
  { id: uid(), name: 'Acer Aspire Laptop', sku: 'LP-AC-001', category: 'Electronics', price: 54999, quantity: 24, reorderLevel: 10, createdAt: new Date(now - 40 * day).toISOString() },
  { id: uid(), name: 'Logitech Wireless Mouse', sku: 'MS-LG-002', category: 'Accessories', price: 799, quantity: 120, reorderLevel: 30, createdAt: new Date(now - 38 * day).toISOString() },
  { id: uid(), name: 'HP DeskJet Printer', sku: 'PR-HP-003', category: 'Electronics', price: 8499, quantity: 8, reorderLevel: 12, createdAt: new Date(now - 35 * day).toISOString() },
  { id: uid(), name: 'Samsung Galaxy Tab', sku: 'TB-SG-004', category: 'Electronics', price: 18999, quantity: 15, reorderLevel: 8, createdAt: new Date(now - 30 * day).toISOString() },
  { id: uid(), name: 'Anker USB-C Cable', sku: 'CB-AN-005', category: 'Accessories', price: 399, quantity: 0, reorderLevel: 50, createdAt: new Date(now - 28 * day).toISOString() },
  { id: uid(), name: 'Sony Headphones', sku: 'HP-SN-006', category: 'Audio', price: 2999, quantity: 42, reorderLevel: 15, createdAt: new Date(now - 25 * day).toISOString() },
  { id: uid(), name: 'Dell 27" Monitor', sku: 'MN-DL-007', category: 'Electronics', price: 15999, quantity: 11, reorderLevel: 10, createdAt: new Date(now - 22 * day).toISOString() },
  { id: uid(), name: 'JBL Bluetooth Speaker', sku: 'SP-JB-008', category: 'Audio', price: 2499, quantity: 6, reorderLevel: 20, createdAt: new Date(now - 18 * day).toISOString() },
  { id: uid(), name: 'Microsoft Office 365', sku: 'SW-MS-009', category: 'Software', price: 4999, quantity: 50, reorderLevel: 25, createdAt: new Date(now - 15 * day).toISOString() },
  { id: uid(), name: 'HP Wireless Keyboard', sku: 'KB-HP-010', category: 'Accessories', price: 1299, quantity: 35, reorderLevel: 20, createdAt: new Date(now - 12 * day).toISOString() },
  { id: uid(), name: 'Canon Pixma Scanner', sku: 'SC-CN-011', category: 'Electronics', price: 6999, quantity: 4, reorderLevel: 8, createdAt: new Date(now - 9 * day).toISOString() },
  { id: uid(), name: 'Belkin Surge Protector', sku: 'PS-BL-012', category: 'Accessories', price: 699, quantity: 80, reorderLevel: 40, createdAt: new Date(now - 5 * day).toISOString() },
];

export const sampleCustomers = () => [
  { id: uid(), name: 'Rajesh Kumar', email: 'rajesh.kumar@gmail.com', phone: '9876543210', company: 'TechMart India', address: 'MG Road, Bengaluru, KA', createdAt: new Date(now - 35 * day).toISOString() },
  { id: uid(), name: 'Priya Sharma', email: 'priya.sharma@outlook.com', phone: '9123456780', company: 'Sharma Electronics', address: 'Connaught Place, New Delhi', createdAt: new Date(now - 30 * day).toISOString() },
  { id: uid(), name: 'Amit Patel', email: 'amit.patel@yahoo.com', phone: '9988776655', company: 'Patel Traders', address: 'Satellite Road, Ahmedabad, GJ', createdAt: new Date(now - 22 * day).toISOString() },
  { id: uid(), name: 'Sneha Reddy', email: 'sneha.reddy@gmail.com', phone: '9001122334', company: 'Reddy Infotech', address: 'Hitech City, Hyderabad, TS', createdAt: new Date(now - 14 * day).toISOString() },
  { id: uid(), name: 'Walk-in Customer', email: '', phone: '', company: '', address: '', createdAt: new Date(now - 60 * day).toISOString() },
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const sampleSales = (products, customers) => {
  const sales = [];
  for (let i = 0; i < 48; i++) {
    const date = new Date(now - Math.floor(Math.random() * 30) * day - Math.floor(Math.random() * day));
    const itemCount = 1 + Math.floor(Math.random() * 3);
    const items = [];
    for (let j = 0; j < itemCount; j++) {
      const p = pick(products);
      const qty = 1 + Math.floor(Math.random() * 4);
      items.push({
        productId: p.id,
        name: p.name,
        price: p.price,
        quantity: qty,
        subtotal: p.price * qty,
      });
    }
    const total = items.reduce((s, it) => s + it.subtotal, 0);
    sales.push({
      id: uid(),
      receiptNo: 'INV-' + String(1000 + i),
      customerId: pick(customers).id,
      items,
      total,
      paymentMethod: pick(['Cash', 'Card', 'UPI', 'Net Banking']),
      date: date.toISOString(),
    });
  }
  return sales.sort((a, b) => new Date(b.date) - new Date(a.date));
};

export const sampleMovements = (products) => {
  const moves = [];
  const types = ['in', 'out', 'adjustment'];
  for (let i = 0; i < 25; i++) {
    const p = pick(products);
    const type = pick(types);
    const qty = 1 + Math.floor(Math.random() * 30);
    const date = new Date(now - Math.floor(Math.random() * 25) * day);
    moves.push({
      id: uid(),
      productId: p.id,
      productName: p.name,
      type,
      quantity: qty,
      note: type === 'in' ? 'Stock received from supplier' : type === 'out' ? 'Manual stock out' : 'Stock adjustment',
      date: date.toISOString(),
    });
  }
  return moves.sort((a, b) => new Date(b.date) - new Date(a.date));
};
