import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, User, Clock, ExternalLink, Filter, Heart, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { MOCK_WORKS } from '../data/works';
import { LiteraryWork } from '../types';

const DEFAULT_CATEGORIES = ['All', 'Puisi', 'Cerpen', 'Artikel', 'Novel', 'Jurnal', 'Makalah', 'Pantun'];

export default function LiteraryWorkList() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [works, setWorks] = useState<LiteraryWork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'works'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const firestoreWorks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as LiteraryWork[];
      
      setWorks(firestoreWorks);
      setLoading(false);
    }, (error) => {
      console.error("Firestore fetch error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const categories = useMemo(() => {
    const dynamicCats = [...new Set(works.map(work => work.category))];
    // Combine default categories with any new ones from the database
    const combined = [...new Set([...DEFAULT_CATEGORIES, ...dynamicCats])];
    return combined;
  }, [works]);

  const filteredWorks = useMemo(() => {
    if (selectedCategory === 'All') return works;
    return works.filter(work => work.category === selectedCategory);
  }, [selectedCategory, works]);

  return (
    <div className="px-6 md:px-16 py-12 flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl md:text-4xl font-black text-white logo-shadow-white uppercase tracking-tight">
            Literary Collections
          </h2>
          <p className="text-slate-800 font-medium opacity-80 text-sm md:text-base">
            Jelajahi karya-karya terbaik dari penulis komunitas Aftafiza.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-[10px] md:text-xs uppercase tracking-widest bg-white/10 px-4 py-2 rounded-full border border-white/20">
            <Filter size={14} />
            Filter
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all border ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white border-blue-400 shadow-lg'
                    : 'bg-white/5 text-slate-800 border-white/20 hover:bg-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <motion.div 
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        <AnimatePresence mode="popLayout">
          {filteredWorks.length === 0 && !loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-20 text-center"
            >
               <BookOpen size={64} className="mx-auto text-white/20 mb-4" />
               <p className="text-white/60 font-medium italic">Belum ada karya sastra dalam kategori ini.</p>
            </motion.div>
          )}
          {filteredWorks.map((work, index) => (
            <motion.div
              layout
              key={work.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -8 }}
              className="glass-panel rounded-3xl p-6 flex flex-col gap-4 group transition-all duration-300 hover:bg-white/20 hover:border-white/50 shadow-xl"
            >
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="bg-blue-600/30 border border-blue-400/30 text-slate-900 uppercase tracking-widest px-3 py-1 rounded-full">
                  {work.category}
                </span>
                <div className="flex items-center gap-3 text-slate-800 opacity-60">
                   <div className="flex items-center gap-1">
                      <Heart size={12} fill={work.likesCount > 0 ? "currentColor" : "none"} />
                      <span>{work.likesCount || 0}</span>
                   </div>
                   <div className="flex items-center gap-1">
                      <MessageSquare size={12} />
                      <span>{work.commentsCount || 0}</span>
                   </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-white transition-colors duration-300">
                  {work.title}
                </h3>
                <p className="text-slate-800 text-sm italic opacity-80 line-clamp-3">
                  "{work.snippet}"
                </p>
              </div>

              <div className="mt-auto pt-6 border-t border-white/20 flex flex-col gap-3">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-900">
                  <div className="flex items-center gap-1.5 opacity-70">
                    <User size={12} />
                    <span>{work.author}</span>
                  </div>
                  <div className="flex items-center gap-1.5 opacity-70">
                    <Clock size={12} />
                    <span>{work.readTime} read</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-white/60 font-mono italic">
                    {work.date}
                  </span>
                  <Link 
                    to={`/literary-works/${work.id}`}
                    className="flex items-center gap-1 text-[11px] font-bold text-white uppercase tracking-wider group/btn bg-white/5 px-3 py-1.5 rounded-full hover:bg-blue-600/40 transition-all border border-white/10"
                  >
                    Read More
                    <ExternalLink size={12} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}


