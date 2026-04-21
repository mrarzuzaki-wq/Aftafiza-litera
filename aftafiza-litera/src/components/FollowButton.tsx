import React, { useState, useEffect } from 'react';
import { UserPlus, UserCheck, Loader2 } from 'lucide-react';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  updateDoc,
  increment,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

interface FollowButtonProps {
  followingId: string;
  followingName: string;
}

export default function FollowButton({ followingId }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [followId, setFollowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (!currentUser || !followingId || followingId === 'public' || followingId === currentUser.uid) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'follows'),
      where('followerId', '==', currentUser.uid),
      where('followingId', '==', followingId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setIsFollowing(true);
        setFollowId(snapshot.docs[0].id);
      } else {
        setIsFollowing(false);
        setFollowId(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, followingId]);

  const handleFollowAction = async () => {
    if (!currentUser) {
      alert('Silakan login untuk mengikuti penulis ini.');
      return;
    }

    if (followingId === currentUser.uid) return;

    setActionLoading(true);
    try {
      if (isFollowing && followId) {
        // Unfollow
        await deleteDoc(doc(db, 'follows', followId));
        
        // Update counts
        const followerRef = doc(db, 'users', currentUser.uid);
        const followingRef = doc(db, 'users', followingId);
        
        await updateDoc(followerRef, { followingCount: increment(-1) });
        await updateDoc(followingRef, { followerCount: increment(-1) });
      } else {
        // Follow
        await addDoc(collection(db, 'follows'), {
          followerId: currentUser.uid,
          followingId: followingId,
          createdAt: serverTimestamp()
        });

        // Update counts
        const followerRef = doc(db, 'users', currentUser.uid);
        const followingRef = doc(db, 'users', followingId);
        
        await updateDoc(followerRef, { followingCount: increment(1) });
        await updateDoc(followingRef, { followerCount: increment(1) });
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !currentUser || !followingId || followingId === 'public' || followingId === currentUser.uid) return null;

  return (
    <button
      onClick={handleFollowAction}
      disabled={actionLoading}
      className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
        isFollowing
          ? 'bg-blue-600/20 text-blue-800 border border-blue-400/30'
          : 'bg-blue-600 text-white shadow-lg hover:shadow-blue-500/40'
      }`}
    >
      {actionLoading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : isFollowing ? (
        <>
          <UserCheck size={14} />
          Mengikuti
        </>
      ) : (
        <>
          <UserPlus size={14} />
          Ikuti Penulis
        </>
      )}
    </button>
  );
}
