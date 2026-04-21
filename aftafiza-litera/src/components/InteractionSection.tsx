import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageSquare, Send, User, Trash2 } from 'lucide-react';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  getDocs, 
  where,
  serverTimestamp,
  doc,
  updateDoc,
  increment
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Comment, TargetType } from '../types';

interface InteractionSectionProps {
  targetId: string;
  targetType: TargetType;
  currentUser: { uid: string; name: string; email?: string } | null;
  targetOwnerId?: string;
  targetTitle?: string;
}

export default function InteractionSection({ targetId, targetType, currentUser: propUser, targetOwnerId, targetTitle }: InteractionSectionProps) {
  const [likes, setLikes] = useState<string[]>([]); // Array of like IDs
  const [userLikedId, setUserLikedId] = useState<string | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [currentUser, setCurrentUser] = useState(propUser || (auth.currentUser ? { uid: auth.currentUser.uid, name: auth.currentUser.displayName || 'User', email: auth.currentUser.email || undefined } : null));

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        setCurrentUser({ uid: user.uid, name: user.displayName || 'User', email: user.email || undefined });
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);
  
  useEffect(() => {
    if (propUser) setCurrentUser(propUser);
  }, [propUser]);

  useEffect(() => {
    // Listen for likes
    const likesRef = collection(db, targetType, targetId, 'likes');
    const unsubscribeLikes = onSnapshot(likesRef, (snapshot) => {
      const likesList = snapshot.docs.map(doc => ({ id: doc.id, userId: doc.data().userId }));
      setLikes(likesList.map(l => l.id));
      
      const myLike = likesList.find(l => l.userId === (currentUser?.uid || 'anonymous'));
      setUserLikedId(myLike ? myLike.id : null);
    });

    // Listen for comments
    const commentsRef = collection(db, targetType, targetId, 'comments');
    const qComments = query(commentsRef, orderBy('createdAt', 'asc')); // Changed to ASC for chronological discussion
    const unsubscribeComments = onSnapshot(qComments, (snapshot) => {
      const commentsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Comment[];
      setComments(commentsList);
    });

    return () => {
      unsubscribeLikes();
      unsubscribeComments();
    };
  }, [targetId, targetType, currentUser]);

  // Open comments automatically if there are comments to show it's a discussion
  useEffect(() => {
    if (comments.length > 0) {
      setShowComments(true);
    }
  }, [comments.length]);

  const pushNotification = async (type: 'like' | 'comment') => {
    const currentUid = currentUser?.uid || 'anonymous';
    if (!targetOwnerId || targetOwnerId === currentUid || targetOwnerId === 'public' || targetOwnerId === 'anonymous') return;

    try {
      await addDoc(collection(db, 'notifications'), {
        userId: targetOwnerId,
        fromName: currentUser?.name || 'Anonim',
        fromId: currentUid,
        type,
        targetId,
        targetType,
        targetTitle: targetTitle || 'Karya/Aspirasi',
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error pushing notification:", error);
    }
  };

  const handleLike = async () => {
    const likesRef = collection(db, targetType, targetId, 'likes');
    const targetDocRef = doc(db, targetType, targetId);

    if (userLikedId) {
      // Unlike
      await deleteDoc(doc(likesRef, userLikedId));
      await updateDoc(targetDocRef, { likesCount: increment(-1) });
    } else {
      // Like
      await addDoc(likesRef, {
        userId: currentUser?.uid || 'anonymous',
        createdAt: serverTimestamp()
      });
      await updateDoc(targetDocRef, { likesCount: increment(1) });
      pushNotification('like');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const commentText = newComment.trim();
    setNewComment(''); // Clear early for better UX

    try {
      const commentsRef = collection(db, targetType, targetId, 'comments');
      const targetDocRef = doc(db, targetType, targetId);

      await addDoc(commentsRef, {
        name: currentUser?.name || 'Anonim',
        userId: currentUser?.uid || 'anonymous',
        content: commentText,
        createdAt: serverTimestamp()
      });

      await updateDoc(targetDocRef, { commentsCount: increment(1) });
      pushNotification('comment');
    } catch (error) {
      console.error("Error adding comment:", error);
      setNewComment(commentText); // Restore on error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReply = (name: string) => {
    setShowComments(true);
    setNewComment((prev) => `@${name} ${prev}`.trim() + ' ');
    // Small timeout to ensure input is visible or focused if needed
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Hapus komentar ini?')) return;
    try {
      await deleteDoc(doc(db, targetType, targetId, 'comments', commentId));
      await updateDoc(doc(db, targetType, targetId), { commentsCount: increment(-1) });
    } catch (error: any) {
      console.error("Error deleting comment:", error);
      alert(`Gagal menghapus komentar: ${error.message || 'Pastikan Anda memiliki akses admin.'}`);
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="flex items-center gap-6">
        <button 
          onClick={handleLike}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all shadow-sm ${
            userLikedId 
              ? 'bg-red-500/20 text-red-600 border border-red-500/30' 
              : 'bg-white/10 text-slate-800 border border-white/20 hover:bg-red-500/10'
          }`}
        >
          <Heart size={18} fill={userLikedId ? 'currentColor' : 'none'} />
          <span>{likes.length}</span>
        </button>

        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all shadow-sm ${
            showComments
              ? 'bg-blue-600/20 text-blue-800 border border-blue-400/30'
              : 'bg-white/10 text-slate-800 border border-white/20 hover:bg-blue-600/10'
          }`}
        >
          <MessageSquare size={18} />
          <span>{comments.length} Tanggapan</span>
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div 
            initial={{ opacity: 0, scaleY: 0.95 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.95 }}
            className="origin-top"
          >
            <div className="glass-panel rounded-[2rem] p-6 bg-white/10 border border-white/20 flex flex-col gap-6 shadow-xl">
              {/* Comment List */}
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {comments.length === 0 ? (
                  <p className="text-center py-8 text-slate-500 font-medium italic">Belum ada tanggapan. Jadilah yang pertama memberikan respons!</p>
                ) : (
                  <div className="flex flex-col gap-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3 group">
                        <div className="w-8 h-8 rounded-xl bg-blue-900/20 flex items-center justify-center flex-shrink-0 shadow-inner">
                          <User size={14} className="text-blue-900" />
                        </div>
                        <div className="flex-grow bg-white/10 rounded-2xl p-4 border border-white/10 relative">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex flex-col">
                              <span className="text-xs font-black text-blue-900 flex items-center gap-2">
                                {comment.name}
                                {comment.userId === targetOwnerId && (
                                  <span className="bg-blue-900 text-white text-[8px] px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Penulis</span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-500 font-bold opacity-60">
                                {comment.createdAt?.toDate ? comment.createdAt.toDate().toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }) : 'Baru saja'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleReply(comment.name)}
                                className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline px-2 py-1"
                              >
                                Balas
                              </button>
                              {['ridhwanarzu@gmail.com', 'mr.arzuzaki@gmail.com'].includes(currentUser?.email || '') && (
                                <button 
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                  title="Hapus"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-sm text-slate-900 leading-relaxed font-medium">
                            {comment.content.split(' ').map((word, i) => 
                              word.startsWith('@') ? (
                                <span key={i} className="text-blue-600 font-bold mr-1">{word}</span>
                              ) : i === 0 ? word : ` ${word}`
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Comment Input */}
              <form onSubmit={handleAddComment} className="flex gap-3 pt-4 border-t border-white/20">
                <div className="flex-grow relative">
                  <input 
                    type="text" 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Berikan tanggapan anda..."
                    className="w-full bg-white/20 border border-white/30 rounded-2xl px-5 py-4 text-sm text-slate-900 placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-inner"
                  />
                  {newComment.startsWith('@') && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                       <button 
                        type="button" 
                        onClick={() => setNewComment(newComment.replace(/^@[^\s]+\s?/, ''))}
                        className="text-[10px] bg-slate-200 hover:bg-slate-300 px-2 py-1 rounded-md text-slate-600"
                       >
                        Batal Balas
                       </button>
                    </div>
                  )}
                </div>
                <button 
                  type="submit"
                  disabled={!newComment.trim() || isSubmitting}
                  className="bg-blue-900 text-white px-6 rounded-2xl shadow-xl hover:bg-blue-950 disabled:opacity-50 transition-all active:scale-95 flex items-center justify-center group"
                >
                  <Send size={18} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
