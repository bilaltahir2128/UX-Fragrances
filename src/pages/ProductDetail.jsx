import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import supabase from '../supabase/client';
import { dummyProducts } from '../data/dummyProducts';
import { useCart } from '../context/CartContext';
import { Star, Truck, ShieldCheck, PackageOpen, Clock, Plus, Loader2 } from 'lucide-react';

export default function ProductDetail({ onOrderClick }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLimit, setReviewsLimit] = useState(5);
  
  // Form details
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRating, setFormRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [formComment, setFormComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [added, setAdded] = useState(false);

  const formRef = useRef(null);

  useEffect(() => {
    fetchProductAndReviews();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProductAndReviews = async () => {
    setLoading(true);
    let pData = null;
    
    if (id?.startsWith('dummy-')) {
       pData = dummyProducts.find(p => p.id === id);
    } else {
       const { data } = await supabase.from('products').select('*').eq('id', id).single();
       if (data) pData = data;
    }
    
    if (pData) {
      setProduct(pData);
      setActiveImage(pData.image_url);
    }
    await fetchReviews();
    setLoading(false);
  };

  const fetchReviews = async () => {
    if (id?.startsWith('dummy-')) {
       setReviews([]);
       return;
    }
    const { data: rData } = await supabase
      .from('reviews')
      .select('*')
      .eq('product_id', id)
      .order('created_at', { ascending: false });
    if (rData) setReviews(rData);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (id?.startsWith('dummy-')) return setSubmitError('Demonstration products cannot accept reviews.');
    if (formRating === 0) return setSubmitError('Please select a rating.');
    if (formComment.trim().length < 10) return setSubmitError('Review must be at least 10 characters.');
    
    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');
    
    const { error } = await supabase.from('reviews').insert({
      product_id: id,
      reviewer_name: formName,
      reviewer_email: formEmail,
      rating: formRating,
      comment: formComment
    });
    
    setSubmitting(false);
    if (error) {
      setSubmitError('Something went wrong. Please try again.');
    } else {
      setSubmitSuccess('Thank you for your review! It has been submitted successfully.');
      setFormName('');
      setFormEmail('');
      setFormRating(0);
      setHoverRating(0);
      setFormComment('');
      fetchReviews();
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product);
    setAdded(true);
    // Instant Cart Pop-up Trigger
    window.dispatchEvent(new CustomEvent('openCart'));
    setTimeout(() => setAdded(false), 1500);
  };

  const scrollToForm = () => {
    if (formRef.current) formRef.current.scrollIntoView({ behavior: 'smooth' });
  };

  const maskEmail = (email) => {
    if (!email || !email.includes('@')) return email;
    const [name, domain] = email.split('@');
    if (name.length <= 2) return `${name}***@${domain}`;
    return `${name.substring(0, 2)}***@${domain}`;
  };

  if (loading) {
    return (
      <div className="w-full min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-navy" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center gap-6">
        <h2 className="text-3xl font-serif text-black uppercase">Product Not Found</h2>
        <button 
          onClick={() => navigate('/collection')}
          className="border border-navy text-navy px-8 py-3 text-xs uppercase tracking-widest hover:bg-navy hover:text-white transition-all"
        >
          Go Back
        </button>
      </div>
    );
  }

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    if (ratingCounts[r.rating] !== undefined) ratingCounts[r.rating]++;
  });

  const categoryLower = product.category?.toLowerCase() || '';
  const categoryColor = categoryLower === 'men' ? 'bg-blue-100 text-blue-800' 
                      : categoryLower === 'women' ? 'bg-pink-100 text-pink-800' 
                      : 'bg-purple-100 text-purple-800';

  const scentNotesArray = product.scent_notes?.split(/[\/,]+/).map(n => n.trim()).filter(Boolean) || [];

  return (
    <div className="w-full bg-white pb-24 font-sans text-black">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-8 pb-4">
        <div className="text-xs text-gray-400 font-medium uppercase tracking-widest flex items-center gap-2">
          <Link to="/" className="hover:text-black transition-colors">Home</Link>
          <span>/</span>
          <Link to="/collection" className="hover:text-black transition-colors">Collection</Link>
          <span>/</span>
          <span className="text-black pointer-events-none truncate">{product.name}</span>
        </div>
      </div>

      {/* Main Detail Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        
        {/* Left Column - Image */}
        <div className="w-full flex flex-col gap-4">
          <div className="w-full aspect-square bg-[#f8f9fa] rounded-sm overflow-hidden flex items-center justify-center relative shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)]">
            {activeImage ? (
               <img src={activeImage} alt={product.name} className="w-full h-full object-cover transition-opacity duration-300" />
            ) : (
               <div className="w-full h-full bg-gray-900 border border-gray-800 flex items-center justify-center">
                 <Loader2 className="w-8 h-8 text-white opacity-20" />
               </div>
            )}
          </div>
          
          {/* Thumbnails Gallery */}
          {product.images && product.images.length > 1 ? (
             <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
               {product.images.map((src, i) => (
                 <div 
                   key={i} 
                   onClick={() => setActiveImage(src)}
                   className={`aspect-square bg-gray-100 flex items-center justify-center cursor-pointer overflow-hidden border-2 transition-all ${activeImage === src ? 'border-navy shadow-md' : 'border-transparent hover:border-gray-300'}`}
                 >
                   <img src={src} alt={`${product.name} gallery ${i}`} className="w-full h-full object-cover" />
                 </div>
               ))}
             </div>
          ) : (
             <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
               {[1, 2, 3, 4].map(i => (
                 <div key={i} className="aspect-square bg-[#f8f9fa] border border-gray-100 flex items-center justify-center cursor-not-allowed">
                   <Plus className="w-4 h-4 text-gray-200" />
                 </div>
               ))}
             </div>
          )}
        </div>

        {/* Right Column - Info */}
        <div className="w-full flex flex-col items-start py-4">
          <span className={`text-[9px] uppercase tracking-[0.3em] font-bold px-3 py-1 rounded-full mb-6 ${categoryColor}`}>
            {product.category}
          </span>
          
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-[0.4em] mb-4">
            {product.type}
          </span>
          
          <h1 className="text-5xl md:text-6xl font-serif text-black uppercase tracking-wider leading-tight mb-4">
            {product.name}
          </h1>
          
          {/* Rating Display */}
          <div className="flex items-center gap-3 mb-8 cursor-pointer group" onClick={scrollToForm}>
            <div className="flex text-amber-400">
              {[1, 2, 3, 4, 5].map(star => {
                if (avgRating >= star) return <Star key={star} className="w-5 h-5 fill-current" />;
                if (avgRating >= star - 0.5) return <StarHalf key={star} className="w-5 h-5 fill-current" />;
                return <Star key={star} className="w-5 h-5 text-gray-300" />;
              })}
            </div>
            {reviews.length > 0 ? (
              <span className="text-sm font-semibold flex items-center gap-2">
                {avgRating} / 5 <span className="text-gray-400 font-normal">({reviews.length} reviews)</span>
              </span>
            ) : (
              <span className="text-sm text-gray-400 font-medium group-hover:text-black transition-colors">No reviews yet</span>
            )}
          </div>

          <div className="text-3xl font-serif italic text-navy mb-8">
            PKR {product.price.toLocaleString()}
          </div>

          <div className="w-full h-px bg-gray-200 mb-8"></div>

          {/* Scent Notes */}
          <div className="w-full mb-8">
            <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em] mb-4">Scent Notes</span>
            <div className="flex flex-wrap gap-2">
              {scentNotesArray.map((note, idx) => (
                <span key={idx} className="bg-gray-100 text-gray-800 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full">
                  {note}
                </span>
              ))}
            </div>
          </div>

          {/* Badge */}
          {product.badge && (
            <div className="mb-8">
              <span className="bg-amber-100 text-amber-800 text-[9px] font-bold uppercase tracking-[0.3em] px-4 py-1.5 rounded-full inline-block">
                {product.badge}
              </span>
            </div>
          )}

          <div className="w-full h-px bg-gray-200 mb-8"></div>

          {/* Description */}
          <div className="w-full mb-10">
            <span className="block text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em] mb-4">About This Fragrance</span>
            <p className="text-gray-600 leading-loose text-sm font-light text-justify">
              A carefully composed fragrance built for those who move in silence. Every note is chosen with architectural precision, leaving an impression that lingers long after you have left the room.
            </p>
          </div>

          {/* Actions */}
          <div className="w-full flex flex-col sm:flex-row gap-4 mb-10">
            <button 
              onClick={handleAddToCart}
              className="flex-1 bg-white border border-navy text-navy hover:bg-gray-50 py-5 text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300"
            >
              {added ? "Added to Cart!" : "Add to Cart"}
            </button>
            <button 
              onClick={() => onOrderClick(product)}
              className="flex-1 bg-navy border border-navy text-white hover:bg-[#08122a] py-5 text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 shadow-xl shadow-navy/20"
            >
              Order Now
            </button>
          </div>

          {/* Trust Badges */}
          <div className="w-full flex flex-wrap justify-between items-center gap-4 bg-[#FAF9F7] p-6 rounded-sm">
             <div className="flex flex-col items-center gap-2 flex-1 min-w-[80px]">
               <ShieldCheck className="w-5 h-5 text-navy opacity-80" />
               <span className="text-[9px] font-bold uppercase tracking-widest text-center text-gray-500">Easy Return</span>
             </div>
             <div className="flex flex-col items-center gap-2 flex-1 min-w-[80px]">
               <Truck className="w-5 h-5 text-navy opacity-80" />
               <span className="text-[9px] font-bold uppercase tracking-widest text-center text-gray-500 leading-tight">Delivery All<br/>Over Pakistan</span>
             </div>
             <div className="flex flex-col items-center gap-2 flex-1 min-w-[80px]">
               <PackageOpen className="w-5 h-5 text-navy opacity-80" />
               <span className="text-[9px] font-bold uppercase tracking-widest text-center text-gray-500">Allow To Open</span>
             </div>
             <div className="flex flex-col items-center gap-2 flex-1 min-w-[80px]">
               <Clock className="w-5 h-5 text-navy opacity-80" />
               <span className="text-[9px] font-bold uppercase tracking-widest text-center text-gray-500 leading-tight">3-5 Working<br/>Days</span>
             </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="w-full bg-[#FAF9F7] mt-32 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-24">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-16">
            <h2 className="text-4xl md:text-5xl font-serif uppercase tracking-widest">Customer Reviews</h2>
            <button onClick={scrollToForm} className="border border-navy text-navy px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-navy hover:text-white transition-colors">
              Write a Review
            </button>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 mb-20">
              {/* Summary Block */}
              <div className="lg:col-span-1 bg-white p-10 border border-gray-100 rounded-sm shadow-sm flex flex-col">
                <div className="flex items-end gap-4 mb-8">
                  <span className="text-8xl font-serif text-black leading-none">{avgRating}</span>
                  <div className="flex flex-col mb-2 gap-2">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map(star => {
                        if (avgRating >= star) return <Star key={star} className="w-4 h-4 fill-current" />;
                        if (avgRating >= star - 0.5) return <StarHalf key={star} className="w-4 h-4 fill-current" />;
                        return <Star key={star} className="w-4 h-4 text-gray-300" />;
                      })}
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">{reviews.length} Total Reviews</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {[5, 4, 3, 2, 1].map(star => (
                    <div key={star} className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-gray-500 w-3">{star}</span>
                      <Star className="w-3 h-3 text-gray-400" />
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-navy/80 rounded-full" 
                           style={{ width: `${(ratingCounts[star] / reviews.length) * 100}%` }}
                         />
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 w-4 text-right">{ratingCounts[star]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews List */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                {reviews.slice(0, reviewsLimit).map(review => (
                  <div key={review.id} className="bg-white p-8 border border-gray-100 rounded-sm shadow-sm flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-bold text-black">{review.reviewer_name}</span>
                        <span className="text-[10px] text-gray-400">{maskEmail(review.reviewer_email)}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex text-amber-400">
                           {[1, 2, 3, 4, 5].map(star => (
                             <Star key={star} className={`w-3 h-3 ${review.rating >= star ? 'fill-current' : 'text-gray-200'}`} />
                           ))}
                        </div>
                        <span className="text-[9px] uppercase tracking-widest text-gray-400 font-medium">
                          {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed font-light">{review.comment}</p>
                  </div>
                ))}
                
                {reviews.length > reviewsLimit && (
                  <button 
                    onClick={() => setReviewsLimit(prev => prev + 5)}
                    className="self-center mt-8 border-b-2 border-navy text-navy text-xs font-bold uppercase tracking-[0.2em] pb-1 hover:border-black hover:text-black transition-colors"
                  >
                    Load More Reviews
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="w-full flex py-20 items-center justify-center bg-white border border-gray-100 mb-20">
               <span className="text-sm text-gray-400 font-medium tracking-widest uppercase">Be the first to review this product</span>
            </div>
          )}

          {/* Review Form */}
          <div ref={formRef} className="max-w-3xl mx-auto bg-white p-10 md:p-14 border border-gray-100 shadow-xl shadow-navy/5 rounded-sm">
             <h3 className="text-2xl font-serif uppercase tracking-widest mb-8 text-center">Write a Review</h3>
             
             {submitSuccess && (
               <div className="w-full bg-green-50 border border-green-200 text-green-800 p-4 rounded-sm text-sm font-medium mb-8 text-center">
                 {submitSuccess}
               </div>
             )}
             
             {submitError && (
               <div className="w-full bg-red-50 border border-red-200 text-red-800 p-4 rounded-sm text-sm font-medium mb-8 text-center">
                 {submitError}
               </div>
             )}

             <form onSubmit={handleReviewSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Your Name *</label>
                    <input 
                      type="text" 
                      required
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      placeholder="Enter your name"
                      className="border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors bg-[#FAF9F7]"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Email Address *</label>
                    <input 
                      type="email" 
                      required
                      value={formEmail}
                      onChange={e => setFormEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors bg-[#FAF9F7]"
                    />
                  </div>
                </div>
                
                <div className="flex flex-col gap-3 py-2">
                   <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Your Rating *</label>
                   <div className="flex gap-1" onMouseLeave={() => setHoverRating(0)}>
                     {[1, 2, 3, 4, 5].map(star => (
                       <Star 
                         key={star} 
                         className={`w-8 h-8 cursor-pointer transition-colors ${(hoverRating || formRating) >= star ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`}
                         onMouseEnter={() => setHoverRating(star)}
                         onClick={() => setFormRating(star)}
                       />
                     ))}
                   </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Your Review *</label>
                  <textarea 
                    required
                    value={formComment}
                    onChange={e => setFormComment(e.target.value)}
                    placeholder="Share your experience with this fragrance..."
                    rows={4}
                    className="border border-gray-200 p-4 text-sm focus:outline-none focus:border-navy transition-colors bg-[#FAF9F7] resize-none"
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="mt-4 bg-navy text-white hover:bg-[#08122a] py-5 text-xs font-bold tracking-[0.2em] uppercase transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
             </form>
          </div>
        </div>
      </section>
    </div>
  );
}
