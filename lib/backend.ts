
import { createClient } from '@supabase/supabase-js';
import { Product, SalesData, StockData, AccessLog, UserRole } from '../types';

const SUPABASE_URL = 'https://hnsjzotuuwtdiuyblkhv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhuc2p6b3R1dXd0ZGl1eWJsa2h2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NjIzMDEsImV4cCI6MjA4NTUzODMwMX0.qksWLLN3enm-5NzXrkrZb7vjPFN-8Y3WOI-VfERvhvE';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const SESSION_KEY = 'ec_pos_session';
const USERS_TABLE = 'app_users'; 

class SupabaseBackend {
  async login(username: string, password: string): Promise<any> {
    const { data, error } = await supabase.from(USERS_TABLE).select('*').ilike('username', username).eq('password', password).maybeSingle();
    if (error) throw new Error(`Database Error: ${error.message}`);
    if (!data) throw new Error('Invalid email or password');
    
    if (!data.is_active) {
      throw new Error('ACCOUNT_PENDING_APPROVAL');
    }

    localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    await this.recordLog(data, 'login');
    return data;
  }

  async verifyOtp(email: string, otp: string): Promise<any> {
    const { data, error } = await supabase
      .from(USERS_TABLE)
      .select('*')
      .eq('email', email)
      .eq('otp_code', otp)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error('Invalid OTP or Email.');
    
    if (new Date(data.otp_expiry) < new Date()) {
      throw new Error('OTP has expired.');
    }

    return data;
  }

  async finalizeSetup(userId: string, newUsername: string, newPass: string): Promise<void> {
    const { error } = await supabase
      .from(USERS_TABLE)
      .update({ 
        username: newUsername,
        password: newPass, 
        is_setup_complete: true,
        is_active: true, 
        otp_code: null,
        otp_expiry: null 
      })
      .eq('id', userId);

    if (error) throw new Error(error.message);
  }

  async updatePassword(userId: string, newPass: string): Promise<void> {
    const { error } = await supabase
      .from(USERS_TABLE)
      .update({ password: newPass })
      .eq('id', userId);

    if (error) throw new Error(error.message);
  }

  async administrativeUpdateUser(userId: string, updateData: any): Promise<void> {
    const session = await this.getSession();
    if (!session || !['admin', 'super-admin'].includes(session.role)) throw new Error('AUTHORIZATION_REQUIRED');

    const { error } = await supabase
      .from(USERS_TABLE)
      .update(updateData)
      .eq('id', userId);

    if (error) throw new Error(error.message);
    await this.recordLog(session, 'update_user');
  }

  async logout() {
    const session = await this.getSession();
    if (session) await this.recordLog(session, 'logout');
    localStorage.removeItem(SESSION_KEY);
  }

  async getSession() {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  }

  private async recordLog(user: any, type: AccessLog['type']) {
    const timestamp = new Date().toISOString();
    try {
      if (type === 'login') {
        await supabase.from(USERS_TABLE).update({ last_login: timestamp }).eq('id', user.id);
      } else if (type === 'logout') {
        await supabase.from(USERS_TABLE).update({ last_logout: timestamp }).eq('id', user.id);
      }
      await supabase.from('access_logs').insert({ user_id: user.id, user_name: user.name, type, timestamp });
    } catch {}
  }

  async signup(userData: any): Promise<any> {
    const session = await this.getSession();
    const nameParts = (userData.name || '').trim().split(/\s+/).filter(Boolean);
    const initials = nameParts.length > 0 ? nameParts.map(n => n[0]).join('').toUpperCase().substring(0, 2) : '??';
    
    const payload = {
      name: userData.name,
      username: userData.username,
      password: userData.password,
      email: userData.email,
      role: userData.role || 'staff',
      initials: initials,
      is_setup_complete: true, 
      is_active: userData.is_active ?? false,
      permissions: userData.permissions || {
        canManageInventory: false,
        canManageOrders: true,
        canManageCustomers: true,
        canManageUsers: false
      }
    };
    
    const { data, error } = await supabase.from(USERS_TABLE).insert([payload]).select().single();
    if (error) {
      if (error.code === '23505') throw new Error('Username or email already exists.');
      throw new Error(error.message);
    }
    
    if (session) await this.recordLog(session, 'create_user');
    return data;
  }

  async deleteUser(targetUserId: string): Promise<void> {
    const session = await this.getSession();
    if (!session) throw new Error('Unauthorized');
    
    const { error } = await supabase.from(USERS_TABLE).delete().eq('id', targetUserId);
    if (error) throw new Error(error.message);
    
    await this.recordLog(session, 'delete_user');
  }

  async getTerminatedUsers() {
    const { data } = await supabase.from('terminated_users').select('*').order('terminated_at', { ascending: false });
    return data || [];
  }

  async getUsers() {
    const { data } = await supabase.from(USERS_TABLE).select('*').order('name');
    return data || [];
  }

  async getProducts(): Promise<Product[]> {
    const { data, error } = await supabase.from('products').select('*').order('name');
    if (error) throw error;
    return data || [];
  }

  async getCustomers() {
    const { data, error } = await supabase.from('customers').select('*').order('name');
    if (error) throw error;
    return data || [];
  }

  async updateCustomer(customer: any): Promise<any> {
    const { id, ...updateData } = customer;
    const { data, error } = await supabase.from('customers').update(updateData).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data;
  }

  async saveProduct(product: Product): Promise<Product> {
    const { id, ...saveData } = product;
    if (id && id.length > 30) {
      const { data, error } = await supabase.from('products').update(saveData).eq('id', id).select().single();
      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase.from('products').insert([saveData]).select().single();
      if (error) throw error;
      return data;
    }
  }

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  }

  async processTransaction(cartItems: { product: Product, quantity: number }[], customerName: string, paymentMethod: string): Promise<void> {
    if (!customerName.trim()) throw new Error('Customer name is required.');
    if (cartItems.length === 0) throw new Error('Cart is empty.');
    
    const totalPrice = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const session = await this.getSession();
    
    const orderPayload = {
      total_price: totalPrice, 
      salesperson_id: session?.id || null,
      salesperson_name: session?.name || 'Staff', 
      customer_name: customerName, 
      payment_method: paymentMethod,
      status: 'DELIVERED', // For POS checkout, it's usually considered complete immediately
      items_summary: cartItems.map(i => `${i.quantity}x ${i.product.name}`).join(', '),
      display_id: `#${Math.floor(1000 + Math.random() * 9000)}`
    };

    const { error: orderError } = await supabase.from('orders').insert([orderPayload]);

    if (orderError) {
      console.warn("Database Insert Failed, attempting fallback simulation...", orderError);
      // In a prototype environment, we might want to allow the UI to proceed if the DB is missing a specific column
      // but only if it's not a critical business error. For this recreation, let's treat it as a hard error.
      throw new Error(`Transaction Error: ${orderError.message}`);
    }

    // Attempt to update stock
    for (const item of cartItems) {
      try {
        await supabase.from('products').update({ 
          stock: Math.max(0, item.product.stock - item.quantity) 
        }).eq('id', item.product.id);
      } catch (e) {
        console.warn(`Failed to update stock for ${item.product.name}`);
      }
    }
    
    // Also record as a transaction record
    try {
        await supabase.from('transactions').insert([{
            amount: totalPrice,
            customer_name: customerName,
            payment_method: paymentMethod,
            salesperson_name: session?.name || 'Staff',
            items_summary: orderPayload.items_summary,
            display_id: orderPayload.display_id
        }]);
    } catch (e) {}
  }

  async updateOrderStatus(orderId: string, status: string): Promise<void> {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) throw error;
  }

  async getOrders() {
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    return data || [];
  }

  async getTransactions() {
    const { data } = await supabase.from('transactions').select('*').order('created_at', { ascending: false });
    return data || [];
  }

  async getAccessLogs() {
    const { data } = await supabase.from('access_logs').select('*').order('timestamp', { ascending: false });
    return data || [];
  }

  async getSystemStats() {
    try {
      const { count: usersCount } = await supabase.from(USERS_TABLE).select('*', { count: 'exact', head: true });
      const { count: ordersCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
      const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
      const { count: pendingCount } = await supabase.from(USERS_TABLE).select('*', { count: 'exact', head: true }).eq('is_active', false);
      
      return { 
        usersCount: usersCount || 0, 
        ordersCount: ordersCount || 0, 
        productsCount: productsCount || 0, 
        pendingCount: pendingCount || 0,
        totalRevenue: 0 
      };
    } catch (e) {
        return { usersCount: 0, ordersCount: 0, productsCount: 0, pendingCount: 0, totalRevenue: 0 };
    }
  }

  async getDetailedAnalytics() {
    return { trend: [], bestRevDay: 'N/A', bestSalesDay: 'N/A' };
  }

  async getDashboardStats(): Promise<{ sales: SalesData, stock: StockData }> {
    try {
      const { data: products } = await supabase.from('products').select('price, stock');
      const amountInStock = (products || []).reduce((acc, p) => acc + (p.price * p.stock), 0);
      return { 
        sales: { today: 0, saleCount: 0, yesterday: 0, thisMonth: 0 }, 
        stock: { registeredProducts: products?.length || 0, amountInStock, availableItems: (products || []).filter(p => p.stock > 0).length } 
      };
    } catch (e) {
      return { 
        sales: { today: 0, saleCount: 0, yesterday: 0, thisMonth: 0 }, 
        stock: { registeredProducts: 0, amountInStock: 0, availableItems: 0 } 
      };
    }
  }
}

export const backend = new SupabaseBackend();
