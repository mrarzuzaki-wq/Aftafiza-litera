import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Heart, MessageSquare, BookOpen, Trash2, Check, Clock } from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  limit
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { AppNotification } from '../types';

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as AppNotification[];
      setNotifications(list);
      setUnreadCount(list.filter(n => !n.isRead).length);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { isRead: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unread = notifications.filter(n => !n.isRead);
      const promises = unread.map(n => updateDoc(doc(db, 'notifications', n.id), { isRead: true }));
      await Promise.all(promises);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'like': return <Heart size={14} className="text-red-500 fill-red-500/20" />;
      case 'comment': return <MessageSquare size={14} className="text-blue-500" />;
      case 'publish': return <BookOpen size={14} className="text-green-500" />;
      default: return <Bell size={14} />;
    }
  };

  const getMessage = (n: AppNotification) => {
    switch (n.type) {
      case 'like': return `${n.fromName} menyukai karya "${n.targetTitle}"`;
      case 'comment': return `${n.fromName} mengomentari "${n.targetTitle}"`;
      case 'publish': return `${n.fromName} baru saja menerbitkan karya baru: "${n.targetTitle}"`;
      default: return `Aktivitas baru dari ${n.fromName}`;
    }
  };

  if (!currentUser) return null;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-white/10 backdrop-blur-md border border-white/30 rounded-full w-10 h-10 flex items-center justify-center text-slate-800 hover:bg-white/20 transition-colors shadow-sm relative"
        title="Notifikasi"
      >
        <Bell size={16} strokeWidth={3} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white shadow-lg">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-[60]" 
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-4 w-[320px] md:w-[380px] bg-slate-100/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/50 z-[70] overflow-hidden"
            >
              <div className="p-5 border-b border-white/30 flex justify-between items-center bg-white/10">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 uppercase tracking-widest text-xs">
                  <Bell size={14} />
                  Notifikasi
                </h3>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Check size={12} />
                    Baca semua
                  </button>
                )}
              </div>

              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {loading ? (
                  <div className="p-10 text-center opacity-40">
                    <Clock size={24} className="mx-auto mb-2 animate-pulse" />
                    <p className="text-xs font-bold uppercase tracking-widest">Memuat...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-12 text-center opacity-40">
                    <p className="text-xs font-bold uppercase tracking-widest italic">Belum ada notifikasi.</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id}
                      onClick={() => { markAsRead(n.id); setIsOpen(false); }}
                      className={`p-4 border-b border-white/20 flex gap-3 hover:bg-white/20 transition-colors cursor-pointer relative group ${!n.isRead ? 'bg-blue-600/5' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${!n.isRead ? 'bg-blue-600/20' : 'bg-slate-200'}`}>
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-grow">
                        <Link 
                          to={n.targetType === 'works' ? `/literary-works/${n.targetId}` : '/feedback'}
                          className="text-sm font-medium text-slate-800 leading-tight block mb-1"
                        >
                          {getMessage(n)}
                        </Link>
                        <span className="text-[10px] text-slate-500 font-bold opacity-60">
                           {n.createdAt?.toDate ? n.createdAt.toDate().toLocaleString() : 'Baru saja'}
                        </span>
                      </div>
                      <button 
                        onClick={(e) => deleteNotification(n.id, e)}
                        className="opacity-0 group-hover:opacity-60 hover:opacity-100 transition-opacity text-slate-400 self-center"
                      >
                        <Trash2 size={14} />
                      </button>
                      {!n.isRead && (
                        <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 bg-white/10 text-center flex items-center justify-center border-t border-white/20">
                 <Link 
                  to="/profile" 
                  onClick={() => setIsOpen(false)}
                  className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-blue-600 transition-colors"
                >
                  Lihat Semua Aktivitas
                 </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
