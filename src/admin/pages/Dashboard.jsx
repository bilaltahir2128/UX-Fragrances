import React, { useState, useEffect } from 'react';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Package, Clock, DollarSign, Box } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, totalRevenue: 0, totalProducts: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchData = async () => {
    // Products count
    const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
    
    // Orders stats
    const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    
    if (orders) {
      const pending = orders.filter(o => o.status === 'pending').length;
      const revenue = orders.filter(o => o.status === 'confirmed').reduce((sum, order) => sum + (order.total_price || 0), 0);
      
      setStats({
        totalOrders: orders.length,
        pendingOrders: pending,
        totalRevenue: revenue,
        totalProducts: productsCount || 0
      });

      setRecentOrders(orders.slice(0, 5));

      // Chart config (Orders Last 7 Days)
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString('en-US', { weekday: 'short' });
      }).reverse();

      const counts = last7Days.reduce((acc, day) => ({ ...acc, [day]: 0 }), {});
      
      orders.forEach(o => {
        const d = new Date(o.created_at).toLocaleDateString('en-US', { weekday: 'short' });
        if (counts[d] !== undefined) counts[d]++;
      });

      setChartData(last7Days.map(day => ({ name: day, orders: counts[day] })));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // Realtime Subscriptions
    const channel = supabase.channel('dashboard-orders')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
        showToast('New order received!', 'info');
        fetchData();
      }).subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const getBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500 text-white';
      case 'confirmed': return 'bg-blue-500 text-white';
      case 'delivered': return 'bg-green-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  if (loading) return <div className="flex h-full items-center justify-center"><div className="w-8 h-8 border-4 border-navy border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="flex flex-col gap-6 font-sans">
      <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.totalOrders, icon: <Package className="text-navy" size={20} /> },
          { label: 'Pending Orders', value: stats.pendingOrders, icon: <Clock className="text-yellow-500" size={20} /> },
          { label: 'Total Revenue', value: `PKR ${stats.totalRevenue.toLocaleString()}`, icon: <DollarSign className="text-green-500" size={20} /> },
          { label: 'Total Products', value: stats.totalProducts, icon: <Box className="text-blue-500" size={20} /> },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-sm shadow-sm flex flex-col justify-between h-28 border border-gray-100">
            {stat.icon}
            <div>
              <p className="text-2xl font-bold mt-2 font-serif text-navy">{stat.value}</p>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-1 font-bold">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Chart */}
        <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 lg:col-span-2">
          <h3 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-6">Orders Last 7 Days</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ca3af' }} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ fontSize: '12px' }} />
                <Bar dataKey="orders" fill="#0D1B3E" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 overflow-y-auto max-h-[350px]">
          <h3 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-6">Recent Orders</h3>
          <div className="flex flex-col gap-4">
            {recentOrders.length === 0 ? (
               <p className="text-xs text-gray-400 text-center py-4">No recent orders</p>
            ) : recentOrders.map(order => (
              <div key={order.id} className="flex justify-between items-center pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="flex flex-col max-w-[150px]">
                  <span className="font-bold text-xs truncate text-black">{order.full_name}</span>
                  <span className="text-[10px] text-gray-400 truncate mt-1">{order.product_name}</span>
                  <span className="text-xs text-navy font-bold mt-1 font-serif">PKR {order.total_price?.toLocaleString()}</span>
                </div>
                <div className={`px-3 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${getBadgeClass(order.status)}`}>
                  {order.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
