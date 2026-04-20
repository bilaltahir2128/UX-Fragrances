import React, { useState, useEffect } from 'react';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const ordersPerPage = 10;
  const { showToast } = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (data) setOrders(data);
    if (error) showToast(error.message, 'error');
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, newStatus) => {
    const previousOrders = [...orders];
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    
    showToast('Order status updated', 'success');

    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    if (error) {
      setOrders(previousOrders);
      showToast(error.message, 'error');
    }
  };

  const getBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filter !== 'All' && order.status.toLowerCase() !== filter.toLowerCase()) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!order.full_name?.toLowerCase().includes(q) && !order.city?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage);
  const currentOrders = filteredOrders.slice((page - 1) * ordersPerPage, page * ordersPerPage);

  return (
    <div className="flex flex-col gap-6 font-sans">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Orders</h1>
      </div>

      <div className="bg-white p-4 rounded-sm shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Confirmed', 'Delivered', 'Cancelled'].map(tab => (
            <button
              key={tab}
              onClick={() => { setFilter(tab); setPage(1); }}
              className={`px-4 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase transition-colors border ${
                filter === tab 
                  ? 'bg-navy text-white border-navy' 
                  : 'bg-transparent text-navy border-navy hover:bg-navy/5'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="relative w-full md:w-64">
           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
           <input 
             type="text" 
             placeholder="Search by name or city..." 
             value={searchQuery}
             onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
             className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-full focus:outline-none focus:border-navy text-black bg-white"
           />
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><div className="w-8 h-8 border-4 border-navy border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="bg-white shadow-sm border border-gray-100 overflow-hidden text-black rounded-sm">
           <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-gray-50 border-b border-gray-100 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                   <th className="p-4 py-3">Customer</th>
                   <th className="p-4 py-3">Contact / City</th>
                   <th className="p-4 py-3">Product</th>
                   <th className="p-4 py-3 text-center">Qty</th>
                   <th className="p-4 py-3">Total</th>
                   <th className="p-4 py-3">Date</th>
                   <th className="p-4 py-3">Status</th>
                   <th className="p-4 py-3 text-right">Actions</th>
                 </tr>
               </thead>
               <tbody>
                 {currentOrders.length === 0 ? (
                   <tr><td colSpan="8" className="p-8 text-center text-gray-400 text-xs uppercase tracking-widest">No orders found</td></tr>
                 ) : currentOrders.map(order => (
                   <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors text-xs font-medium">
                     <td className="p-4 font-bold tracking-wider">{order.full_name}</td>
                     <td className="p-4 text-gray-500">{order.phone} <br/><span className="text-[10px] uppercase tracking-widest">{order.city}</span></td>
                     <td className="p-4 font-serif tracking-wider">{order.product_name}</td>
                     <td className="p-4 text-center">{order.quantity}</td>
                     <td className="p-4 font-bold text-navy font-serif tracking-wide">PKR {order.total_price?.toLocaleString()}</td>
                     <td className="p-4 text-gray-500 uppercase tracking-widest text-[10px]">{new Date(order.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                     <td className="p-4">
                       <span className={`px-3 py-1 rounded-full text-[9px] font-bold tracking-widest uppercase ${getBadgeClass(order.status)}`}>
                         {order.status}
                       </span>
                     </td>
                     <td className="p-4 text-right">
                       <select 
                         value="" 
                         onChange={(e) => updateStatus(order.id, e.target.value)}
                         className="bg-transparent border border-gray-200 text-navy font-bold text-[9px] tracking-widest uppercase p-2 rounded-sm focus:outline-none hover:bg-gray-50 cursor-pointer"
                       >
                         <option value="" disabled hidden>Update Status</option>
                         {order.status !== 'pending' && <option value="pending">Mark Pending</option>}
                         {order.status !== 'confirmed' && <option value="confirmed">Mark Confirmed</option>}
                         {order.status !== 'delivered' && <option value="delivered">Mark Delivered</option>}
                         {order.status !== 'cancelled' && <option value="cancelled">Mark Cancelled</option>}
                       </select>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
           
           {totalPages > 1 && (
             <div className="p-4 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-widest">
               <span>Showing {(page - 1) * ordersPerPage + 1} to {Math.min(page * ordersPerPage, filteredOrders.length)} of {filteredOrders.length} orders</span>
               <div className="flex gap-2">
                 <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border border-navy text-navy disabled:opacity-30 hover:bg-navy hover:text-white transition-colors rounded-sm"><ChevronLeft size={14} /></button>
                 <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border border-navy text-navy disabled:opacity-30 hover:bg-navy hover:text-white transition-colors rounded-sm"><ChevronRight size={14} /></button>
               </div>
             </div>
           )}
        </div>
      )}
    </div>
  );
}
