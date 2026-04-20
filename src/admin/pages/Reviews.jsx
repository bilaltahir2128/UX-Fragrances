import React, { useState, useEffect } from 'react';
import supabase from '../../supabase/client';
import { useToast } from '../../context/ToastContext';
import { Star, Search } from 'lucide-react';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { showToast } = useToast();

  const fetchReviews = async () => {
    setLoading(true);
    const { data, error } = await supabase
       .from('reviews')
       .select(`*, products(name)`)
       .order('created_at', { ascending: false });
    
    if (data) setReviews(data);
    if (error) showToast(error.message, 'error');
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) showToast(error.message, 'error');
    else {
      showToast("Review deleted securely.", "success");
      setReviews(prev => prev.filter(r => r.id !== id));
    }
  };

  const filteredReviews = reviews.filter(r => !searchQuery || r.reviewer_name.toLowerCase().includes(searchQuery.toLowerCase()) || r.comment.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex flex-col gap-6 font-sans">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold font-serif text-navy uppercase tracking-widest">Customer Reviews</h1>
         <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest bg-gray-100 px-4 py-2 rounded-full">
            {reviews.length} Total Elements
         </span>
      </div>

      <div className="bg-white p-4 rounded-sm shadow-sm border border-gray-100">
        <div className="relative w-full">
           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
           <input 
             type="text" 
             placeholder="Search reviews by name or keyword..." 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-sm focus:outline-none focus:border-navy text-black bg-white"
           />
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><div className="w-8 h-8 border-4 border-navy border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="flex flex-col gap-4">
           {filteredReviews.length === 0 ? (
              <div className="bg-white p-10 text-center rounded-sm border border-gray-100">
                 <p className="text-xs uppercase tracking-widest text-gray-400 font-bold">No Reviews Found</p>
              </div>
           ) : filteredReviews.map(review => (
              <div key={review.id} className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-start justify-between gap-6">
                 <div className="flex flex-col gap-3 flex-1">
                    <div className="flex flex-col">
                       <span className="text-sm font-bold text-black">{review.reviewer_name}</span>
                       <span className="text-[9px] uppercase tracking-widest text-gray-400 font-semibold">{review.reviewer_email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                       {[1, 2, 3, 4, 5].map(star => (
                         <Star key={star} className={`w-3 h-3 ${review.rating >= star ? 'fill-current' : 'text-gray-200'}`} />
                       ))}
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed max-w-2xl">{review.comment}</p>
                 </div>
                 
                 <div className="flex flex-col items-end justify-between min-h-full min-w-[200px]">
                    <div className="flex flex-col items-end mb-4">
                       <span className="text-[9px] uppercase tracking-widest text-gray-400 font-bold mb-1">Reviewed Product</span>
                       <span className="text-xs font-serif text-navy font-bold tracking-widest text-right">{review.products?.name || "Unknown Product"}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-auto">
                       <span className="text-[9px] text-gray-400 uppercase tracking-widest">{new Date(review.created_at).toLocaleDateString()}</span>
                       <button onClick={() => handleDelete(review.id)} className="text-[9px] text-red-500 hover:text-white border border-red-500 hover:bg-red-500 px-4 py-2 font-bold uppercase tracking-widest transition-colors rounded-sm">
                          Delete
                       </button>
                    </div>
                 </div>
              </div>
           ))}
        </div>
      )}
    </div>
  );
}
