import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import supabase from '../supabase/client';
import { CheckCircle } from 'lucide-react';

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const deliveryFee = 200;
  
  const [formData, setFormData] = useState({
    full_name: '', city: '', phone: '', street_address: '', complete_address: '', nearby_landmark: ''
  });

  if (cartItems.length === 0 && !success) {
     return (
       <div className="flex-1 flex flex-col items-center justify-center py-32 px-6 bg-[#f8f9fa] min-h-[60vh]">
         <h2 className="text-3xl font-serif text-navy uppercase tracking-widest mb-4">Your Cart is Empty</h2>
         <Link to="/collection" className="bg-navy text-white px-8 py-4 text-xs tracking-widest uppercase font-bold hover:bg-[#0a1532] transition-colors rounded-sm shadow-xl">Explore Collection</Link>
       </div>
     );
  }

  const handleOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const payloads = cartItems.map(item => ({
       ...formData,
       product_name: item.name,
       product_price: item.price,
       quantity: item.quantity,
       total_price: (item.price * item.quantity),
       status: 'pending'
    }));
    
    if (payloads.length > 0) payloads[0].total_price += deliveryFee;

    const { error } = await supabase.from('orders').insert(payloads);

    if (!error) {
       setSuccess(true);
       clearCart();
       window.scrollTo(0, 0);
    }
    setIsSubmitting(false);
  };

  const finalTotal = cartTotal + deliveryFee;

  if (success) {
    return (
       <div className="flex-1 flex flex-col items-center justify-center py-32 px-6 min-h-[60vh] bg-white">
         <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center border border-gray-100 p-16 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] rounded-2xl text-center">
           <CheckCircle size={64} className="text-green-500 mb-6" />
           <h2 className="text-4xl font-serif text-navy uppercase tracking-widest mb-4">Order Confirmed</h2>
           <p className="text-gray-500 tracking-widest mb-8 text-center max-w-md font-sans text-xs leading-relaxed">Thank you for your purchase. We have received your order securely and will contact you shortly.</p>
           <Link to="/" className="border border-navy text-navy px-8 py-4 text-xs tracking-widest uppercase font-bold hover:bg-navy hover:text-white transition-colors rounded-sm">Return Home</Link>
         </motion.div>
       </div>
    );
  }

  return (
    <div className="flex-1 bg-[#f8f9fa] py-16 px-6 font-sans">
       <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Form */}
          <div>
            <h1 className="text-3xl font-serif text-navy uppercase tracking-widest mb-8">Checkout Details</h1>
            <form onSubmit={handleOrder} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Full Name</label>
                  <input required type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="bg-white border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors rounded-xl" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">City</label>
                    <input required type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="bg-white border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors rounded-xl" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">Phone</label>
                    <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="bg-white border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors rounded-xl" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">House / Street No</label>
                  <input required type="text" value={formData.street_address} onChange={e => setFormData({...formData, street_address: e.target.value})} className="bg-white border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors rounded-xl" />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">Complete Address</label>
                  <textarea required rows="2" value={formData.complete_address} onChange={e => setFormData({...formData, complete_address: e.target.value})} className="bg-white border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors resize-none rounded-xl"></textarea>
                </div>
                
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold tracking-widest uppercase text-gray-500">Nearby Landmark</label>
                  <input required type="text" value={formData.nearby_landmark} onChange={e => setFormData({...formData, nearby_landmark: e.target.value})} className="bg-white border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors rounded-xl" />
                </div>

                <button disabled={isSubmitting} type="submit" className="mt-4 bg-navy text-white py-5 text-sm font-bold tracking-[0.2em] rounded-xl uppercase hover:bg-[#0a1532] transition-colors duration-300 flex justify-center items-center shadow-2xl shadow-navy/20">
                  {isSubmitting ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : "Confirm Order"}
                </button>
            </form>
          </div>

          {/* Cart Breakdown */}
          <div className="lg:pl-8">
             <div className="bg-white p-8 border border-gray-100 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] rounded-3xl sticky top-32">
                <h3 className="text-sm font-bold tracking-widest uppercase text-navy mb-6">Order Summary</h3>
                <div className="flex flex-col gap-6 mb-8 max-h-[40vh] overflow-y-auto pr-2 sidebar-scroll">
                   {cartItems.map(item => (
                     <div key={item.id} className="flex gap-4">
                        <div className="w-16 h-20 bg-gray-100 shrink-0 rounded-sm overflow-hidden">
                           {item.image_url && <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />}
                        </div>
                        <div className="flex flex-col justify-between py-1 flex-1">
                           <div>
                             <span className="text-xs font-serif font-bold uppercase tracking-wider block text-navy">{item.name}</span>
                             <span className="text-[9px] text-gray-400 font-sans tracking-widest uppercase font-bold mt-1 block">Qty: {item.quantity}</span>
                           </div>
                           <span className="text-[11px] font-serif italic text-navy font-bold">PKR {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                     </div>
                   ))}
                </div>

                <div className="border-t border-gray-100 pt-6 flex flex-col gap-4">
                   <div className="flex justify-between items-center text-xs tracking-widest text-gray-500 uppercase font-bold">
                     <span>Subtotal</span>
                     <span className="font-serif text-navy italic">PKR {cartTotal.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center text-xs tracking-widest text-gray-500 uppercase font-bold">
                     <span>Delivery Rate</span>
                     <span className="font-serif text-amber-500 italic">PKR {deliveryFee.toLocaleString()}</span>
                   </div>
                   <div className="border-t border-gray-100 mt-2 pt-6 flex justify-between items-center">
                     <span className="text-sm tracking-widest uppercase font-bold text-navy">Total</span>
                     <span className="text-2xl font-serif text-navy font-bold">PKR {finalTotal.toLocaleString()}</span>
                   </div>
                </div>
             </div>
          </div>

       </div>
    </div>
  );
}
