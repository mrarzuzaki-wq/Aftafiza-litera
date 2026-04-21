import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Upload, FileText } from 'lucide-react';
import { ReactNode, FormEvent, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  collection, 
  addDoc, 
  serverTimestamp,
  query,
  where,
  getDocs,
  limit,
  getDoc
} from 'firebase/firestore';
import { auth, db, handleFirestoreError } from '../lib/firebase';
import { UserProfile } from '../types';

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.64 9.20455C17.64 8.56636 17.5827 7.95273 17.4764 7.36364H9V10.845H13.8436C13.635 11.97 13.0009 12.9232 12.0477 13.5614V15.8195H14.9564C16.6582 14.2527 17.64 11.9455 17.64 9.20455Z" fill="#4285F4"/>
    <path d="M9 18C11.43 18 13.4673 17.1941 14.9564 15.8195L12.0477 13.5614C11.2418 14.1014 10.2109 14.4205 9 14.4205C6.65591 14.4205 4.67182 12.8373 3.96409 10.71H0.957273V13.0418C2.43818 15.9832 5.48182 18 9 18Z" fill="#34A853"/>
    <path d="M3.96409 10.71C3.78409 10.17 3.68182 9.59318 3.68182 9C3.68182 8.40682 3.78409 7.83 3.96409 7.29V4.95818H0.957273C0.347727 6.17318 0 7.54773 0 9C0 10.4523 0.347727 11.8268 0.957273 13.0418L3.96409 10.71Z" fill="#FBBC05"/>
    <path d="M9 3.57955C10.3214 3.57955 11.5077 4.03364 12.4405 4.92545L15.0218 2.34409C13.4632 0.891818 11.4259 0 9 0C5.48182 0 2.43818 2.01682 0.957273 4.95818L3.96409 7.29C4.67182 5.16273 6.65591 3.57955 9 3.57955Z" fill="#EA4335"/>
  </svg>
);

const handleGoogleSignIn = async (onClose: () => void, setError: (msg: string | null) => void, setLoading: (l: boolean) => void) => {
  const provider = new GoogleAuthProvider();
  setLoading(true);
  setError(null);
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    
    // Check if user profile exists in Firestore
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: user.displayName || 'User',
        email: user.email,
        bio: 'Mahasiswa Aftafiza yang gemar menulis.',
        photo: user.photoURL || '',
        createdAt: serverTimestamp(),
        followerCount: 0,
        followingCount: 0
      });
    }
    
    onClose();
  } catch (err: any) {
    if (err.code === 'auth/popup-closed-by-user') return;
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

function BaseModal({ isOpen, onClose, children }: BaseModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-md p-4"
          onClick={onClose}
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-panel w-full max-w-md rounded-3xl p-8 shadow-2xl border-white/40 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={onClose} 
              className="absolute top-5 right-5 text-gray-800 hover:text-red-500 font-bold text-xl"
            >
              <X size={24} />
            </button>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 backdrop-blur-sm pt-24 p-4"
          onClick={onClose}
        >
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="glass-panel w-full max-w-2xl rounded-full px-6 py-4 flex items-center shadow-2xl border-white/40"
            onClick={(e) => e.stopPropagation()}
          >
            <Search className="text-gray-800" size={20} />
            <input 
              type="text" 
              placeholder="Cari judul, penulis, atau karya..." 
              className="w-full bg-transparent text-gray-900 placeholder-gray-600 outline-none text-lg ml-4 font-medium"
              autoFocus 
            />
            <button onClick={onClose} className="text-gray-700 hover:text-red-500 font-bold ml-4">
              <X size={20} />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function RegisterModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    setLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      
      // Save profile to Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        uid: userCredential.user.uid,
        name,
        email,
        bio: 'Mahasiswa Aftafiza yang gemar menulis.',
        photo: '',
        createdAt: serverTimestamp(),
        followerCount: 0,
        followingCount: 0
      });

      alert('Registrasi berhasil!');
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-glow-light">Buat Akun Baru</h2>
      {error && <div className="bg-red-500/20 text-red-900 p-3 rounded-lg mb-4 text-xs font-bold">{error}</div>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Nama Lengkap</label>
          <input name="name" type="text" required className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Email</label>
          <input name="email" type="email" required className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Kata Sandi</label>
          <input name="password" type="password" required className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
        </div>
        <button 
          disabled={loading}
          type="submit" 
          className="mt-4 bg-blue-600/40 hover:bg-blue-600/60 border border-blue-500/50 text-gray-900 font-bold py-3 rounded-xl transition-colors shadow-lg disabled:opacity-50"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
        </button>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-300"></span></div>
          <div className="relative flex justify-center text-xs font-bold uppercase"><span className="bg-white/80 backdrop-blur-md px-4 text-gray-500">Atau daftar dengan</span></div>
        </div>

        <button 
          type="button"
          onClick={() => handleGoogleSignIn(onClose, setError, setLoading)}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
        >
          <GoogleIcon />
          Google
        </button>
      </form>
    </BaseModal>
  );
}

export function LoginModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onClose();
    } catch (err: any) {
      setError('Email atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-glow-light">Masuk ke Akun</h2>
      {error && <div className="bg-red-500/20 text-red-900 p-3 rounded-lg mb-4 text-xs font-bold">{error}</div>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Email</label>
          <input name="email" type="email" required className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Kata Sandi</label>
          <input name="password" type="password" required className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
        </div>
        <button 
          disabled={loading}
          type="submit" 
          className="mt-4 bg-blue-600/40 hover:bg-blue-600/60 border border-blue-500/50 text-gray-900 font-bold py-3 rounded-xl transition-colors shadow-lg disabled:opacity-50"
        >
          {loading ? 'Masuk...' : 'Masuk'}
        </button>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-gray-300"></span></div>
          <div className="relative flex justify-center text-xs font-bold uppercase"><span className="bg-white/80 backdrop-blur-md px-4 text-gray-500">Atau masuk dengan</span></div>
        </div>

        <button 
          type="button"
          onClick={() => handleGoogleSignIn(onClose, setError, setLoading)}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold py-3 rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
        >
          <GoogleIcon />
          Google
        </button>
      </form>
    </BaseModal>
  );
}

export function UploadModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    
    setLoading(true);
    try {
      const workRef = await addDoc(collection(db, 'works'), {
        title,
        author: auth.currentUser?.displayName || 'Anonim',
        authorId: auth.currentUser?.uid || 'public',
        category,
        snippet: 'Karya baru yang diunggah oleh mahasiswa...',
        content: 'Isi karya sedang dalam proses moderasi...',
        readTime: '3 min',
        date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
        createdAt: serverTimestamp(),
        likesCount: 0,
        commentsCount: 0
      });

      // Notify followers if user is logged in
      if (auth.currentUser) {
        const followsQ = query(
          collection(db, 'follows'),
          where('followingId', '==', auth.currentUser.uid),
          limit(100) // Notification limit for client-side loop
        );
        const followersSnap = await getDocs(followsQ);
        
        const notificationPromises = followersSnap.docs.map(followerDoc => {
          const followerId = followerDoc.data().followerId;
          return addDoc(collection(db, 'notifications'), {
            userId: followerId,
            fromName: auth.currentUser?.displayName || 'Seorang Penulis',
            fromId: auth.currentUser?.uid,
            type: 'publish',
            targetId: workRef.id,
            targetType: 'works',
            targetTitle: title,
            isRead: false,
            createdAt: serverTimestamp()
          });
        });
        
        await Promise.all(notificationPromises);
      }

      alert('Karya berhasil diunggah!');
      onClose();
    } catch (err) {
      handleFirestoreError(err, 'create', 'works');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-2xl font-bold text-gray-900 mb-2 text-glow-light">Unggah Karyamu</h2>
      <p className="text-gray-700 text-sm mb-6 font-medium">Bagikan ceritamu kepada dunia melalui kanvas digital ini.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Judul Karya</label>
          <input name="title" type="text" required placeholder="Contoh: Senja di Tepi Batas" className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Kategori</label>
          <select name="category" className="w-full bg-white/20 border border-white/30 rounded-lg px-4 py-2 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none">
            <option value="Puisi" className="text-black">Puisi</option>
            <option value="Cerpen" className="text-black">Cerita Pendek</option>
            <option value="Artikel" className="text-black">Artikel Sastra</option>
            <option value="Novel" className="text-black">Penggalan Novel</option>
            <option value="Jurnal" className="text-black">Jurnal</option>
            <option value="Makalah" className="text-black">Makalah</option>
            <option value="Pantun" className="text-black">Pantun</option>
            <option value="Lainnya" className="text-black">Lainnya</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Pilih File (PDF/Word)</label>
          <div className="w-full bg-white/10 border-2 border-dashed border-gray-600/50 rounded-lg px-4 py-6 text-center cursor-pointer hover:bg-white/20 transition-colors relative">
            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" id="fileUpload" />
            <div className="flex flex-col items-center gap-2">
              <Upload className="text-gray-700" size={32} />
              <label htmlFor="fileUpload" className="cursor-pointer text-gray-800 font-medium">Klik untuk mencari file atau seret ke sini</label>
            </div>
          </div>
        </div>
        <button 
          disabled={loading}
          type="submit" 
          className="mt-4 bg-gradient-to-r from-blue-400/50 to-blue-600/50 hover:from-blue-500/60 hover:to-blue-700/60 border border-blue-500/50 text-gray-900 font-black py-3 rounded-xl transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Sedang Mengunggah...' : (
            <>
              <FileText size={20} />
              Mulai Unggah
            </>
          )}
        </button>
      </form>
    </BaseModal>
  );
}

