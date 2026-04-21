import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, Heart, Eye, EyeOff, Loader2, Calendar, User, Trash2 } from 'lucide-react';
import { useState, FormEvent, useEffect } from 'react';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, deleteDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import ShareActions from './ShareActions';
import InteractionSection from './InteractionSection';
import { FeedbackAspiration } from '../types';

export default function Feedback() {
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [loading, setLoading] = useState(false);
  const [feedbacks, setFeedbacks] = useState<FeedbackAspiration[]>([]);
  const [fetching, setFetching] = useState(true);
  const [successMsg, setSuccessMsg] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = currentUser && (
    ['ridhwanarzu@gmail.com', 'mr.arzuzaki@gmail.com'].includes(currentUser.email || '')
  );

  const handleDeleteFeedback = async (id: string) => {
    if (!confirm('Hapus aspirasi ini?')) return;
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'feedback', id));
    } catch (err: any) {
      console.error("Error deleting feedback:", err);
      alert(`Gagal menghapus aspirasi: ${err.message || 'Pastikan Anda memiliki akses admin.'}`);
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as FeedbackAspiration[];
      setFeedbacks(list);
      setFetching(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const subject = formData.get('subject') as string;
    const name = formData.get('name') as string;
    const message = formData.get('message') as string;

    setLoading(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        subject,
        name: isAnonymous ? 'Anonim' : name,
        userId: auth.currentUser?.uid || 'anonymous',
        isAnonymous,
        message,
        createdAt: serverTimestamp(),
        likesCount: 0,
        commentsCount: 0
      });
      
      setSuccessMsg(true);
      form.reset();
      setTimeout(() => setSuccessMsg(false), 5000);
    } catch (err) {
      handleFirestoreError(err, 'create', 'feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-8 md:px-16 py-12 flex flex-col items-center max-w-5xl mx-auto gap-16">
      <div className="text-center space-y-4">
        <h2 className="text-4xl md:text-6xl font-black text-white logo-shadow-white uppercase tracking-tight">
          Aspirasi Aftafiza
        </h2>
        <p className="text-slate-900 font-bold text-lg md:text-xl max-w-2xl mx-auto opacity-90">
          Ruang diskusi terbuka untuk seluruh angkatan. Suarakan kritik, saran, dan ide-idemu demi kemajuan kita bersama.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 w-full">
        {/* Form Section */}
        <div className="lg:col-span-5">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel sticky top-24 rounded-[2.5rem] p-8 md:p-10 shadow-2xl border-white/30"
          >
            <div className="flex items-center gap-4 mb-8 text-slate-900">
              <div className="w-12 h-12 rounded-2xl bg-blue-900/10 flex items-center justify-center shadow-inner">
                <MessageSquare size={24} className="text-blue-900" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-widest">Kirim Aspirasi</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex p-1 bg-white/10 border border-white/20 rounded-2xl w-full">
                <button
                  type="button"
                  onClick={() => setIsAnonymous(true)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                    isAnonymous ? 'bg-blue-900 text-white shadow-lg' : 'text-slate-800 hover:bg-white/10'
                  }`}
                >
                  <EyeOff size={14} />
                  Anonim
                </button>
                <button
                  type="button"
                  onClick={() => setIsAnonymous(false)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all ${
                    !isAnonymous ? 'bg-blue-900 text-white shadow-lg' : 'text-slate-800 hover:bg-white/10'
                  }`}
                >
                  <Eye size={14} />
                  Publik
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-900 mb-2 uppercase tracking-widest opacity-60">Subjek Aspirasi</label>
                  <input 
                    name="subject" 
                    type="text" 
                    required
                    placeholder="Contoh: Fasilitas Kampus, Event..."
                    className="w-full bg-white/20 border border-white/30 rounded-2xl px-5 py-3 text-slate-900 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-900/40" 
                  />
                </div>

                {!isAnonymous && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                  >
                    <label className="block text-[10px] font-black text-slate-900 mb-2 uppercase tracking-widest opacity-60">Nama Anda</label>
                    <input 
                      name="name"
                      type="text" 
                      required
                      placeholder="Tuliskan namamu..."
                      className="w-full bg-white/20 border border-white/30 rounded-2xl px-5 py-3 text-slate-900 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-900/40" 
                    />
                  </motion.div>
                )}

                <div>
                  <label className="block text-[10px] font-black text-slate-900 mb-2 uppercase tracking-widest opacity-60">Detail Aspirasi</label>
                  <textarea 
                    name="message"
                    required
                    rows={4}
                    placeholder="Apa yang ingin kamu sampaikan?"
                    className="w-full bg-white/20 border border-white/30 rounded-[2rem] px-6 py-4 text-slate-900 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-900/40 resize-none"
                  ></textarea>
                </div>
              </div>

              <AnimatePresence>
                {successMsg && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="bg-green-100/50 border border-green-500/30 text-green-900 p-3 rounded-xl text-xs font-bold text-center"
                  >
                    Aspirasi berhasil dikirim! Silakan tambahkan lagi jika ada.
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-blue-900 text-white font-black py-4 rounded-2xl transition-all shadow-xl hover:bg-blue-950 active:scale-95 disabled:opacity-50 uppercase tracking-widest flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : (
                  <>
                    <Send size={18} />
                    Kirim Sekarang
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>

        {/* List Section */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
              <MessageSquare size={24} />
              Dinding Aspirasi
            </h3>
            <span className="text-[10px] font-black text-white/60 uppercase tracking-widest bg-white/10 px-3 py-1 rounded-full border border-white/10">
              {feedbacks.length} Total
            </span>
          </div>

          {fetching ? (
            <div className="flex justify-center py-20">
              <Loader2 size={40} className="animate-spin text-white opacity-40" />
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="glass-panel rounded-[2rem] p-16 text-center shadow-xl border-dashed border-2 border-white/20">
              <p className="text-slate-800 font-bold italic opacity-60">Belum ada aspirasi yang masuk. Mulailah suaramu!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              <AnimatePresence mode="popLayout">
                {feedbacks.map((fb) => (
                  <motion.div
                    key={fb.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="glass-panel rounded-[2.5rem] p-8 shadow-2xl flex flex-col gap-6 relative group border-white/20 hover:bg-white/15 transition-all"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col gap-2">
                        <span className="w-fit bg-blue-900/10 border border-blue-900/30 text-blue-900 text-[9px] uppercase font-black tracking-widest px-3 py-1 rounded-full shadow-sm">
                          {fb.subject}
                        </span>
                        <div className="flex items-center gap-3 text-xs font-black text-slate-900">
                           <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shadow-inner">
                              <User size={14} className="text-blue-900" />
                           </div>
                           <span>{fb.name}</span>
                           {fb.isAnonymous && <span className="opacity-40 italic font-medium">(Anonim)</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 text-[10px] text-slate-800 font-bold opacity-60">
                          <Calendar size={12} />
                          {fb.createdAt?.toDate ? fb.createdAt.toDate().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : 'Baru saja'}
                        </div>
                        {isAdmin && (
                          <button 
                            onClick={() => handleDeleteFeedback(fb.id)}
                            disabled={deletingId === fb.id}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-600 p-2 rounded-xl transition-all disabled:opacity-50"
                            title="Hapus Aspirasi (Admin)"
                          >
                            {deletingId === fb.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-4 top-0 w-1 h-full bg-blue-900/20 rounded-full" />
                      <p className="text-slate-900 font-medium text-lg leading-relaxed pl-2">
                        "{fb.message}"
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <InteractionSection 
                        targetId={fb.id} 
                        targetType="feedback" 
                        targetOwnerId={fb.userId}
                        targetTitle={fb.subject}
                        currentUser={auth.currentUser ? { uid: auth.currentUser.uid, name: auth.currentUser.displayName || 'User', email: auth.currentUser.email } : null} 
                      />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
