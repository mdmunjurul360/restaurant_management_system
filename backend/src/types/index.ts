// Shared TypeScript interfaces for the whole backend.
// Every route and the in-memory store use these shapes.

export type FoodTemperature = 'hot' | 'cold' | 'room';
export interface MenuItem {
  id: number; name: string; category: string; price: number;
  description: string; image: string; available: boolean; rating: number;
  temperature?: FoodTemperature; featured?: boolean; sortOrder?: number;
}
export interface Review { id: number; name: string; rating: number; comment: string; createdAt: string }
export interface OrderItem { menuId: number; name: string; qty: number; price: number }
export interface Order {
  id: number; table: number; customer: string; items: OrderItem[];
  total: number; status: 'new' | 'preparing' | 'ready' | 'served' | 'cancelled';
  time: string; staff: string; payment: 'cash' | 'card' | 'bKash';
}
export interface StockItem { id: number; name: string; unit: string; qty: number; minQty: number; cost: number }
export interface StaffMember { id: number; name: string; role: string; phone: string; salary: number; ordersToday: number; rating: number }
export interface Reseller { id: number; name: string; area: string; commission: number; sales: number; orders: number; phone: string }
export type TableStatus = 'free' | 'occupied' | 'new-order' | 'eating' | 'needs-cleaning' | 'new-guests';
export interface TableInfo { id: number; seats: number; status: TableStatus; customer?: string; since?: string }
export interface Booking { id: number; name: string; phone: string; table: number; date: string; time: string; guests: number; note?: string }
