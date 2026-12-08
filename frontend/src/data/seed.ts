export type FoodTemperature = 'hot' | 'cold' | 'room';
export interface MenuItem { id: number; name: string; category: string; price: number; description: string; image: string; available: boolean; rating: number; temperature?: FoodTemperature; featured?: boolean; sortOrder?: number }
export interface Review { id: number; name: string; rating: number; comment: string; createdAt: string }
export interface OrderItem { menuId: number; name: string; qty: number; price: number }
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served' | 'cancelled';
export interface Order { id: number; table: number; customer: string; items: OrderItem[]; total: number; status: OrderStatus; time: string; staff: string; payment: string }
export interface StockItem { id: number; name: string; unit: string; qty: number; minQty: number; cost: number }
export interface StaffMember { id: number; name: string; role: string; phone: string; salary: number; ordersToday: number; rating: number }
export interface Reseller { id: number; name: string; area: string; commission: number; sales: number; orders: number; phone: string }

const API = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${API}${path}`, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

// ---- Seed data (used when backend is not running) ----
export const seedMenu: MenuItem[] = [
  { id: 1, name: "Chicken Burger", category: "Burger", price: 249, description: "Crispy fried chicken, cheese, house sauce, fresh bun.", image: "/menu/1.jpg", available: true, rating: 4.8, temperature: "hot", featured: false, sortOrder: 30 },
  { id: 2, name: "Beef Cheese Burger", category: "Burger", price: 329, description: "Grilled beef patty, double cheese, smoky mayo.", image: "/menu/2.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 31 },
  { id: 3, name: "Chicken Biryani", category: "Biryani", price: 280, description: "Fragrant basmati, tender chicken, raita & salad.", image: "/menu/3.jpg", available: true, rating: 4.9, temperature: "hot", featured: false, sortOrder: 20 },
  { id: 4, name: "Kacchi Biryani", category: "Biryani", price: 350, description: "Slow-cooked mutton kacchi with potato & borhani.", image: "/menu/4.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 9 },
  { id: 5, name: "Chicken Pizza", category: "Pizza", price: 549, description: "BBQ chicken, mozzarella, capsicum, oregano.", image: "/menu/5.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 40 },
  { id: 6, name: "Pepperoni Pizza", category: "Pizza", price: 649, description: "Classic pepperoni, extra cheese, tomato sauce.", image: "/menu/6.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 41 },
  { id: 7, name: "Fried Chicken (4 pc)", category: "Fast Food", price: 399, description: "Crispy spicy fried chicken with fries.", image: "/menu/7.jpg", available: true, rating: 4.5, temperature: "hot", featured: false, sortOrder: 42 },
  { id: 8, name: "Chicken Shawarma", category: "Fast Food", price: 199, description: "Juicy chicken shawarma wrap with garlic sauce.", image: "/menu/8.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 43 },
  { id: 9, name: "Masala Dosa", category: "Indian", price: 180, description: "Crispy dosa, spiced potato filling, chutney.", image: "/menu/9.jpg", available: true, rating: 4.4, temperature: "hot", featured: false, sortOrder: 60 },
  { id: 10, name: "Chocolate Milkshake", category: "Drinks", price: 160, description: "Thick chocolate shake with whipped cream.", image: "/menu/10.jpg", available: true, rating: 4.8, temperature: "cold", featured: false, sortOrder: 90 },
  { id: 11, name: "Fresh Orange Juice", category: "Drinks", price: 120, description: "Freshly squeezed orange juice, no sugar added.", image: "/menu/11.jpg", available: true, rating: 4.5, temperature: "cold", featured: false, sortOrder: 91 },
  { id: 12, name: "Chocolate Brownie", category: "Dessert", price: 140, description: "Warm fudge brownie with vanilla ice cream.", image: "/menu/12.jpg", available: true, rating: 4.9, temperature: "hot", featured: false, sortOrder: 80 },
  { id: 13, name: "Premium Ribeye Steak", category: "Premium Steak", price: 1890, description: "Char-grilled ribeye, garlic butter, rosemary potatoes and pepper sauce.", image: "/menu/13.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 1 },
  { id: 14, name: "Sirloin Steak Platter", category: "Premium Steak", price: 1690, description: "Juicy sirloin steak with grilled vegetables, fries and mushroom sauce.", image: "/menu/14.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 2 },
  { id: 15, name: "T-Bone Steak", category: "Premium Steak", price: 2190, description: "Thick-cut T-bone, smoked butter, roasted garlic and seasonal greens.", image: "/menu/15.jpg", available: true, rating: 5.0, temperature: "hot", featured: true, sortOrder: 3 },
  { id: 16, name: "Pepper Crusted Beef Steak", category: "Premium Steak", price: 1790, description: "Cracked black pepper crust, creamy peppercorn sauce and mashed potato.", image: "/menu/16.jpg", available: true, rating: 4.8, temperature: "hot", featured: true, sortOrder: 4 },
  { id: 17, name: "BBQ Beef Steak", category: "Premium Steak", price: 1590, description: "Smoky BBQ-glazed beef steak with corn, fries and house slaw.", image: "/menu/17.jpg", available: true, rating: 4.8, temperature: "hot", featured: true, sortOrder: 5 },
  { id: 18, name: "Beef Bhuna", category: "Deshi", price: 420, description: "Slow-cooked beef in rich onion, ginger and garam masala gravy.", image: "/menu/18.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 10 },
  { id: 19, name: "Kala Bhuna", category: "Deshi", price: 480, description: "Dark, spicy Chattogram-style beef kala bhuna with mustard oil aroma.", image: "/menu/19.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 11 },
  { id: 20, name: "Chicken Roast", category: "Deshi", price: 360, description: "Biye-bari style chicken roast in sweet, spicy onion-yogurt gravy.", image: "/menu/20.jpg", available: true, rating: 4.8, temperature: "hot", featured: false, sortOrder: 12 },
  { id: 21, name: "Rui Fish Curry", category: "Deshi", price: 340, description: "River rui fish simmered in tomato, turmeric and green chilli curry.", image: "/menu/21.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 13 },
  { id: 22, name: "Ilish Bhaja", category: "Deshi", price: 650, description: "Golden fried hilsa with onion, green chilli and steamed rice pairing.", image: "/menu/22.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 14 },
  { id: 23, name: "Mixed Bhorta Platter", category: "Deshi", price: 220, description: "Alu, begun, tomato and shutki bhorta with mustard oil and chilli.", image: "/menu/23.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 15 },
  { id: 24, name: "Mutton Rezala", category: "Deshi", price: 520, description: "Tender mutton in creamy white rezala gravy with whole spices.", image: "/menu/24.jpg", available: true, rating: 4.8, temperature: "hot", featured: false, sortOrder: 16 },
  { id: 25, name: "Dal Tadka", category: "Deshi", price: 160, description: "Yellow dal tempered with garlic, ghee and dried red chilli.", image: "/menu/25.jpg", available: true, rating: 4.5, temperature: "hot", featured: false, sortOrder: 17 },
  { id: 26, name: "Beef Tehari", category: "Biryani", price: 380, description: "Old Dhaka style beef tehari with mustard oil, potato and green chilli.", image: "/menu/26.jpg", available: true, rating: 4.8, temperature: "hot", featured: false, sortOrder: 22 },
  { id: 27, name: "Chicken Hakka Noodles", category: "Chinese", price: 320, description: "Wok-tossed noodles, chicken, egg, vegetables and soy-garlic sauce.", image: "/menu/27.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 50 },
  { id: 28, name: "Egg Fried Rice", category: "Chinese", price: 260, description: "Smoky wok fried rice with egg, peas, carrot and spring onion.", image: "/menu/28.jpg", available: true, rating: 4.5, temperature: "hot", featured: false, sortOrder: 51 },
  { id: 29, name: "Chicken Momos", category: "Chinese", price: 280, description: "Juicy steamed chicken momos with spicy chilli-garlic chutney.", image: "/menu/29.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 52 },
  { id: 30, name: "Sweet & Sour Chicken", category: "Chinese", price: 380, description: "Crispy chicken glazed in tangy sweet and sour sauce with pineapple.", image: "/menu/30.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 53 },
  { id: 31, name: "Hot & Sour Soup", category: "Chinese", price: 240, description: "Peppery chicken soup with mushroom, egg ribbons and vinegar warmth.", image: "/menu/31.jpg", available: true, rating: 4.5, temperature: "hot", featured: false, sortOrder: 54 },
  { id: 32, name: "Butter Chicken", category: "Indian", price: 450, description: "Creamy tomato-butter chicken curry with kasuri methi.", image: "/menu/32.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 61 },
  { id: 33, name: "Paneer Tikka Masala", category: "Indian", price: 390, description: "Charred paneer cubes in spiced tomato-cashew masala.", image: "/menu/33.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 62 },
  { id: 34, name: "Chicken Tandoori", category: "Indian", price: 420, description: "Yogurt-spiced chicken roasted in tandoor style with mint chutney.", image: "/menu/34.jpg", available: true, rating: 4.8, temperature: "hot", featured: false, sortOrder: 63 },
  { id: 35, name: "Garlic Naan Basket", category: "Indian", price: 140, description: "Soft tandoor naan brushed with garlic butter and coriander.", image: "/menu/35.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 64 },
  { id: 36, name: "Hyderabadi Biryani", category: "Biryani", price: 460, description: "Layered dum biryani with saffron rice, fried onion and mirchi salan.", image: "/menu/36.jpg", available: true, rating: 4.8, temperature: "hot", featured: false, sortOrder: 23 },
  { id: 37, name: "Creamy Alfredo Pasta", category: "European", price: 520, description: "Fettuccine in parmesan cream sauce with grilled chicken and herbs.", image: "/menu/37.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 70 },
  { id: 38, name: "Grilled Salmon", category: "European", price: 990, description: "Herb-grilled salmon, lemon butter, greens and baby potatoes.", image: "/menu/38.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 71 },
  { id: 39, name: "Chicken Steak Platter", category: "European", price: 690, description: "Grilled chicken steak, mushroom sauce, vegetables and fries.", image: "/menu/39.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 72 },
  { id: 40, name: "Tomato Basil Soup", category: "European", price: 260, description: "Roasted tomato soup with basil oil and toasted bread.", image: "/menu/40.jpg", available: true, rating: 4.5, temperature: "hot", featured: false, sortOrder: 73 },
  { id: 41, name: "Mediterranean Salad", category: "European", price: 340, description: "Crisp vegetables, olives, feta, herbs and lemon-olive dressing.", image: "/menu/41.jpg", available: true, rating: 4.6, temperature: "cold", featured: false, sortOrder: 74 },
  { id: 42, name: "BBQ Beef Burger", category: "Burger", price: 379, description: "Smoky BBQ beef patty, cheddar, onion rings and house sauce.", image: "/menu/42.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 32 },
  { id: 43, name: "Margherita Pizza", category: "Pizza", price: 499, description: "San Marzano tomato, mozzarella, basil and olive oil.", image: "/menu/43.jpg", available: true, rating: 4.7, temperature: "hot", featured: false, sortOrder: 44 },
  { id: 44, name: "Spicy Chicken Wings", category: "Fast Food", price: 320, description: "Crispy wings tossed in chilli-garlic glaze with ranch dip.", image: "/menu/44.jpg", available: true, rating: 4.6, temperature: "hot", featured: false, sortOrder: 45 },
  { id: 45, name: "Chocolate Cake", category: "Dessert", price: 220, description: "Moist chocolate layer cake with glossy ganache.", image: "/menu/45.jpg", available: true, rating: 4.8, temperature: "room", featured: false, sortOrder: 81 },
  { id: 46, name: "Ice Cream Sundae", category: "Dessert", price: 240, description: "Vanilla scoops, chocolate sauce, nuts and a cherry on top.", image: "/menu/46.jpg", available: true, rating: 4.8, temperature: "cold", featured: false, sortOrder: 82 },
  { id: 47, name: "Caramel Pudding", category: "Dessert", price: 180, description: "Silky chilled caramel pudding with burnt-sugar topping.", image: "/menu/47.jpg", available: true, rating: 4.7, temperature: "cold", featured: false, sortOrder: 83 },
  { id: 48, name: "Fresh Mango Juice", category: "Drinks", price: 160, description: "Chilled ripe mango juice, naturally sweet and thick.", image: "/menu/48.jpg", available: true, rating: 4.8, temperature: "cold", featured: false, sortOrder: 92 },
  { id: 49, name: "Mint Lemonade", category: "Drinks", price: 130, description: "Ice-cold lemonade with fresh mint and soda sparkle.", image: "/menu/49.jpg", available: true, rating: 4.6, temperature: "cold", featured: false, sortOrder: 93 },
  { id: 50, name: "Cold Coffee", category: "Drinks", price: 190, description: "Blended iced coffee with milk, chocolate and cream.", image: "/menu/50.jpg", available: true, rating: 4.7, temperature: "cold", featured: false, sortOrder: 94 },
  { id: 51, name: "Strawberry Smoothie", category: "Drinks", price: 210, description: "Chilled strawberry-yogurt smoothie with honey.", image: "/menu/51.jpg", available: true, rating: 4.8, temperature: "cold", featured: false, sortOrder: 95 },
  { id: 52, name: "Blue Lagoon Mocktail", category: "Drinks", price: 220, description: "Icy blue citrus mocktail with mint and lemon.", image: "/menu/52.jpg", available: true, rating: 4.6, temperature: "cold", featured: false, sortOrder: 96 },
  { id: 53, name: "Beef Curry", category: "Deshi", price: 460, description: "Tender beef pieces simmered in a rich, glossy onion-tomato curry — served hot in a bowl.", image: "/menu/53.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 6 },
  { id: 54, name: "Chingri Malaikari", category: "Deshi", price: 690, description: "Big juicy prawns in creamy coconut-milk malaikari gravy with whole spices.", image: "/menu/54.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 7 },
  { id: 55, name: "Seafood Fish Platter", category: "Seafood", price: 1190, description: "Grilled sea fish, prawns and calamari platter with lemon, herbs and house sauce.", image: "/menu/55.jpg", available: true, rating: 4.9, temperature: "hot", featured: true, sortOrder: 8 },
];

export const seedReviews: Review[] = [
  { id: 1, name: 'Nusrat Jahan', rating: 5, comment: 'Kacchi biryani and beef bhuna tasted just like a family celebration. Service was warm and quick.', createdAt: '2026-12-07T19:30:00.000Z' },
  { id: 2, name: 'Tanvir Hasan', rating: 5, comment: 'The ribeye steak was juicy, properly rested and beautifully plated. Premium feel throughout.', createdAt: '2026-12-06T20:15:00.000Z' },
  { id: 3, name: 'Ayesha Siddika', rating: 4, comment: 'Loved the cold mango juice and the easy table booking. Will come again with family.', createdAt: '2026-12-05T18:45:00.000Z' },
  { id: 4, name: 'Mehedi Khan', rating: 5, comment: 'Kala bhuna with paratha is a must-try. The menu photos made ordering fun for everyone.', createdAt: '2026-12-04T21:00:00.000Z' },
];

export const seedOrders: Order[] = [
  { id: 1001, table: 5, customer: 'Rahim Uddin', items: [{ menuId: 1, name: 'Chicken Burger', qty: 2, price: 249 }, { menuId: 10, name: 'Chocolate Milkshake', qty: 1, price: 160 }], total: 658, status: 'preparing', time: '12:05 PM', staff: 'Karim', payment: 'cash' },
  { id: 1002, table: 2, customer: 'Nusrat Jahan', items: [{ menuId: 3, name: 'Chicken Biryani', qty: 2, price: 280 }, { menuId: 11, name: 'Fresh Orange Juice', qty: 2, price: 120 }], total: 800, status: 'new', time: '12:12 PM', staff: 'Karim', payment: 'bKash' },
  { id: 1003, table: 8, customer: 'Tanvir Hasan', items: [{ menuId: 5, name: 'Chicken Pizza', qty: 1, price: 549 }, { menuId: 12, name: 'Chocolate Brownie', qty: 2, price: 140 }], total: 829, status: 'ready', time: '11:48 AM', staff: 'Sakib', payment: 'card' },
  { id: 1004, table: 1, customer: 'Ayesha Siddika', items: [{ menuId: 4, name: 'Kacchi Biryani', qty: 3, price: 350 }], total: 1050, status: 'served', time: '11:30 AM', staff: 'Sakib', payment: 'cash' },
  { id: 1005, table: 7, customer: 'Arif Rahman', items: [{ menuId: 2, name: 'Beef Cheese Burger', qty: 1, price: 329 }, { menuId: 7, name: 'Fried Chicken (4 pc)', qty: 1, price: 399 }], total: 728, status: 'preparing', time: '12:18 PM', staff: 'Karim', payment: 'cash' },
  { id: 1006, table: 3, customer: 'Mehedi Khan', items: [{ menuId: 8, name: 'Chicken Shawarma', qty: 2, price: 199 }, { menuId: 10, name: 'Chocolate Milkshake', qty: 2, price: 160 }], total: 718, status: 'new', time: '12:22 PM', staff: 'Sakib', payment: 'bKash' },
];

export const seedStock: StockItem[] = [
  { id: 1, name: 'Chicken (raw)', unit: 'kg', qty: 18, minQty: 10, cost: 320 },
  { id: 2, name: 'Beef Patty', unit: 'kg', qty: 6, minQty: 8, cost: 650 },
  { id: 3, name: 'Basmati Rice', unit: 'kg', qty: 45, minQty: 15, cost: 180 },
  { id: 4, name: 'Cheese Slices', unit: 'pack', qty: 4, minQty: 5, cost: 420 },
  { id: 5, name: 'Burger Buns', unit: 'pc', qty: 60, minQty: 30, cost: 12 },
  { id: 6, name: 'Pizza Dough', unit: 'pc', qty: 25, minQty: 10, cost: 45 },
  { id: 7, name: 'Cooking Oil', unit: 'L', qty: 12, minQty: 5, cost: 190 },
  { id: 8, name: 'Soft Drinks', unit: 'bottle', qty: 48, minQty: 20, cost: 35 },
];

export const seedStaff: StaffMember[] = [
  { id: 1, name: 'Karim Uddin', role: 'Waiter', phone: '01711-000111', salary: 18000, ordersToday: 14, rating: 4.8 },
  { id: 2, name: 'Sakib Hasan', role: 'Waiter', phone: '01711-000222', salary: 18000, ordersToday: 11, rating: 4.6 },
  { id: 3, name: 'Rashed Ali', role: 'Chef', phone: '01711-000333', salary: 35000, ordersToday: 25, rating: 4.9 },
  { id: 4, name: 'Mitu Akter', role: 'Cashier', phone: '01711-000444', salary: 20000, ordersToday: 0, rating: 4.7 },
  { id: 5, name: 'Jamal Hossain', role: 'Delivery Rider', phone: '01711-000555', salary: 16000, ordersToday: 9, rating: 4.5 },
];

export const seedResellers: Reseller[] = [
  { id: 1, name: 'FoodPanda Partner', area: 'Dhanmondi', commission: 15, sales: 45200, orders: 120, phone: '01711-111000' },
  { id: 2, name: 'HungryNaki Agent', area: 'Mirpur', commission: 12, sales: 31800, orders: 86, phone: '01711-111111' },
  { id: 3, name: 'Local Catering Co.', area: 'Uttara', commission: 10, sales: 27500, orders: 64, phone: '01711-111222' },
];

export const seedWeekly = [
  { day: 'Sat', revenue: 18400 }, { day: 'Sun', revenue: 22100 }, { day: 'Mon', revenue: 19800 },
  { day: 'Tue', revenue: 24600 }, { day: 'Wed', revenue: 21300 }, { day: 'Thu', revenue: 28900 },
  { day: 'Fri', revenue: 32400 },
];

export const categories = ['All', 'Premium Steak', 'Deshi', 'Seafood', 'Biryani', 'Chinese', 'Indian', 'European', 'Burger', 'Pizza', 'Fast Food', 'Dessert', 'Drinks'];

export type TableStatus = 'free' | 'occupied' | 'new-order' | 'eating' | 'needs-cleaning' | 'new-guests';
export interface TableInfo { id: number; seats: number; status: TableStatus; customer?: string; since?: string }
export interface Booking { id: number; name: string; phone: string; table: number; date: string; time: string; guests: number; note?: string }

export const seedTables: TableInfo[] = [
  { id: 1, seats: 4, status: 'eating', customer: 'Ayesha Siddika', since: '11:30 AM' },
  { id: 2, seats: 2, status: 'new-order', customer: 'Nusrat Jahan', since: '12:12 PM' },
  { id: 3, seats: 4, status: 'new-guests', customer: 'Mehedi Khan', since: '12:22 PM' },
  { id: 4, seats: 6, status: 'free' },
  { id: 5, seats: 4, status: 'eating', customer: 'Rahim Uddin', since: '12:05 PM' },
  { id: 6, seats: 2, status: 'needs-cleaning', since: '12:00 PM' },
  { id: 7, seats: 4, status: 'new-order', customer: 'Arif Rahman', since: '12:18 PM' },
  { id: 8, seats: 6, status: 'eating', customer: 'Tanvir Hasan', since: '11:48 AM' },
  { id: 9, seats: 2, status: 'free' },
  { id: 10, seats: 8, status: 'free' },
];

export const seedBookings: Booking[] = [
  { id: 1, name: 'Fahim Chowdhury', phone: '01711-222333', table: 4, date: '2026-12-08', time: '7:00 PM', guests: 5, note: 'Birthday dinner' },
  { id: 2, name: 'Sadia Rahman', phone: '01711-222444', table: 10, date: '2026-12-08', time: '8:30 PM', guests: 8, note: 'Family get-together' },
];

export function money(n: number, currency: string) {
  return `${currency} ${n.toLocaleString('en-US')}`;
}
