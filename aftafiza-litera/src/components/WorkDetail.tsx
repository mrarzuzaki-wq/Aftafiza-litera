import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { ChevronLeft, User, Clock, Calendar, BookOpen, Loader2, Trash2 } from 'lucide-react';
import { doc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { MOCK_WORKS } from '../data/works';
import ShareActions from './ShareActions';
import InteractionSection from './InteractionSection';
import FollowButton from './FollowButton';
import { LiteraryWork } from '../types';

export default function WorkDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [work, setWork] = useState<LiteraryWork | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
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

  const handleDeleteWork = async () => {
    if (!id || !confirm('Apakah Anda yakin ingin menghapus karya ini secara permanen?')) return;
    
    setIsDeleting(true);
    try {
      // Ensure we're targeting the correct document in Firestore
      const docRef = doc(db, 'works', id);
      await deleteDoc(docRef);
      alert('Karya berhasil dihapus.');
      navigate('/literary-works');
    } catch (error: any) {
      console.error("Error deleting work:", error);
      alert(`Gagal menghapus karya: ${error.message || 'Pastikan Anda memiliki akses admin.'}`);
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    async function fetchWork() {
      if (!id) return;
      
      // Try MOCK_WORKS first
      const mock = MOCK_WORKS.find(w => w.id === id) as unknown as LiteraryWork;
      if (mock) {
        setWork(mock);
        setLoading(false);
        return;
      }

      // Try Firestore
      try {
        const docRef = doc(db, 'works', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setWork({ id: docSnap.id, ...docSnap.data() } as LiteraryWork);
        }
      } catch (error) {
        console.error("Error fetching work:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchWork();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-white">
        <Loader2 size={40} className="animate-spin opacity-50" />
      </div>
    );
  }

  if (!work) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-white">
        <h2 className="text-2xl font-bold">Karya tidak ditemukan</h2>
        <button 
          onClick={() => navigate('/literary-works')}
          className="mt-4 text-blue-300 hover:underline"
        >
          Kembali ke koleksi
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-8 md:px-16 lg:px-32 py-12 max-w-5xl mx-auto"
    >
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/literary-works')}
          className="w-fit flex items-center gap-2 text-slate-800 font-bold text-sm uppercase tracking-widest bg-white/10 px-4 py-2 rounded-full border border-white/20 hover:bg-white/20 transition-all shadow-sm"
        >
          <ChevronLeft size={16} />
          Back to collection
        </button>

        {/* Admin Delete Action */}
        {isAdmin && (
           <button 
            onClick={handleDeleteWork}
            disabled={isDeleting}
            className="flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold text-[10px] uppercase tracking-widest px-6 py-2 rounded-full transition-all shadow-xl disabled:opacity-50"
          >
            {isDeleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            Delete (Admin)
          </button>
        )}
      </div>

      <div className="glass-panel rounded-[3rem] p-8 md:p-16 shadow-2xl relative overflow-hidden">
        {/* Decorative corner element */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl" />
        
        <header className="relative z-10 flex flex-col gap-6 mb-12">
          <div className="flex flex-wrap gap-3">
             <span className="bg-blue-600/30 border border-blue-400/30 text-slate-900 text-xs uppercase font-bold tracking-widest px-4 py-1 rounded-full">
              {work.category}
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white logo-shadow-white leading-tight">
            {work.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex flex-wrap items-center gap-6 text-slate-800 font-semibold text-sm">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-900/20 flex items-center justify-center">
                    <User size={14} className="text-blue-900" />
                  </div>
                  <span>{work.author}</span>
                </div>
                <FollowButton followingId={work.authorId} followingName={work.author} />
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="opacity-50" />
                <span>{work.date || (work.createdAt?.toDate ? work.createdAt.toDate().toLocaleDateString() : 'Baru saja')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} className="opacity-50" />
                <span>{work.readTime || '5 min'} read</span>
              </div>
            </div>

            <ShareActions 
              title={work.title} 
              text={`Baca "${work.title}" oleh ${work.author} di Aftafiza Litera.`}
              url={`/literary-works/${work.id}`}
            />
          </div>
        </header>

        {/* Content Body */}
        <article className="relative z-10">
          <div className="prose prose-xl prose-invert max-w-none">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-grow bg-white/20" />
              <BookOpen size={24} className="text-white/30" />
              <div className="h-px flex-grow bg-white/20" />
            </div>
            
            <p className="text-slate-900 text-xl md:text-2xl leading-relaxed italic font-medium whitespace-pre-wrap">
              {work.content}
            </p>
          </div>
        </article>

        {/* Interaction Section */}
        <div className="relative z-10 mt-12 pt-8 border-t border-white/20">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest opacity-60 mb-4">Interaksi Pembaca</h4>
          <InteractionSection 
            targetId={work.id} 
            targetType="works" 
            targetOwnerId={work.authorId}
            targetTitle={work.title}
            currentUser={auth.currentUser ? { uid: auth.currentUser.uid, name: auth.currentUser.displayName || 'User', email: auth.currentUser.email } : null} 
          />
        </div>

        {/* Footer Actions */}
        <footer className="relative z-10 mt-12 pt-8 border-t border-white/20 flex justify-between items-center">
            <div className="flex items-center gap-1 text-slate-800 font-bold text-xs uppercase tracking-widest">
                <span className="opacity-50">Karya oleh</span>
                <span className="text-blue-900 ml-1">{work.author}</span>
            </div>
            
            <ShareActions 
              title={work.title} 
              text={`Karya Sastra: "${work.title}" oleh ${work.author}`}
              url={`/literary-works/${work.id}`}
            />
        </footer>
      </div>
    </motion.div>
  );
}
