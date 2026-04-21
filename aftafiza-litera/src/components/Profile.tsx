import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Shield, Book, LogOut, Settings, Edit3, Save, X, Camera, Trash2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { collection, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ProfileProps {
  user: { 
    name: string; 
    email: string; 
    bio?: string; 
    photo?: string;
    followerCount?: number;
    followingCount?: number;
  };
  onLogout: () => void;
  onUpdateUser: (data: { name: string; bio: string; photo: string }) => void;
}

export default function Profile({ user, onLogout, onUpdateUser }: ProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: user.name,
    bio: user.bio || '',
    photo: user.photo || ''
  });

  const [isCleaning, setIsCleaning] = useState<string | null>(null);

  const handleClearCollection = async (collectionName: 'works' | 'feedback', label: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus SEMUA ${label}? Website akan terlihat kosong setelah ini.`)) return;
    
    setIsCleaning(collectionName);
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      alert(`Pembersihan berhasil. Semua ${label} telah dihapus.`);
      window.location.reload();
    } catch (error) {
      console.error(`Error clearing ${collectionName}:`, error);
      alert(`Gagal membersihkan ${label}. Pastikan Anda memiliki akses admin.`);
    } finally {
      setIsCleaning(null);
    }
  };

  const handleSave = () => {
    onUpdateUser(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      name: user.name,
      bio: user.bio || '',
      photo: user.photo || ''
    });
    setIsEditing(false);
  };

  return (
    <div className="px-6 md:px-16 py-6 md:py-12 max-w-5xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left Sidebar: Info Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full lg:w-1/3 glass-panel rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-2xl flex flex-col items-center text-center gap-6"
        >
          <div className="relative group">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center border-4 border-white/40 shadow-xl overflow-hidden relative">
              {user.photo ? (
                <img src={user.photo} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <User size={64} className="text-white opacity-80" />
              )}
            </div>
            {isEditing && (
              <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="text-white" size={24} />
              </div>
            )}
          </div>
          
          <div className="w-full">
            {isEditing ? (
              <div className="space-y-4 text-left">
                <div>
                  <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-widest mb-1 ml-2">Nama</label>
                  <input 
                    type="text" 
                    value={editData.name}
                    onChange={(e) => setEditData({...editData, name: e.target.value})}
                    className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-2 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-widest mb-1 ml-2">URL Foto Profile</label>
                  <input 
                    type="text" 
                    placeholder="https://example.com/photo.jpg"
                    value={editData.photo}
                    onChange={(e) => setEditData({...editData, photo: e.target.value})}
                    className="w-full bg-white/20 border border-white/30 rounded-xl px-4 py-2 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-black text-white logo-shadow-white uppercase tracking-tighter">
                  {user.name}
                </h2>
                <p className="text-slate-800 font-semibold opacity-70 text-sm">{user.email}</p>
              </>
            )}
          </div>

          <div className="w-full h-px bg-white/20 my-2"></div>

          <div className="w-full space-y-4">
             <div className="flex items-center gap-3 text-slate-900 font-bold text-sm">
                <Shield size={16} className="text-blue-900" />
                <span>Angkatan Aftafiza</span>
             </div>
             <div className="flex items-center gap-3 text-slate-900 font-bold text-sm">
                <Book size={16} className="text-blue-900" />
                <span>3 Karya Terbit</span>
             </div>
          </div>

          <div className="w-full pt-4">
            {isEditing ? (
              <div className="flex gap-2">
                <button 
                  onClick={handleSave}
                  className="flex-grow flex items-center justify-center gap-2 bg-blue-600/40 hover:bg-blue-600/60 text-white font-bold py-3 rounded-2xl transition-all shadow-lg"
                >
                  <Save size={18} />
                  Simpan
                </button>
                <button 
                  onClick={handleCancel}
                  className="w-12 flex items-center justify-center bg-white/10 hover:bg-white/20 text-slate-800 rounded-2xl transition-all"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsEditing(true)}
                className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-slate-900 border border-white/30 font-bold py-3 rounded-2xl transition-all mb-3"
              >
                <Edit3 size={18} />
                Edit Profil
              </button>
            )}
            
            {!isEditing && (
              <button 
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-900 border border-red-500/20 font-bold py-3 rounded-2xl transition-all"
              >
                <LogOut size={18} />
                Keluar Akun
              </button>
            )}

            {/* Admin Maintenance */}
            {['ridhwanarzu@gmail.com', 'mr.arzuzaki@gmail.com'].includes(user.email) && !isEditing && (
              <div className="mt-8 pt-6 border-t border-white/20 w-full space-y-3">
                 <p className="text-[10px] font-black text-blue-900/40 uppercase tracking-widest mb-4 text-center">Admin Maintenance</p>
                 
                 <button 
                  onClick={() => handleClearCollection('works', 'Karya Sastra')}
                  disabled={!!isCleaning}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white text-xs font-black py-4 rounded-2xl transition-all shadow-xl disabled:opacity-50 uppercase tracking-widest"
                >
                  {isCleaning === 'works' ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Bersihkan Karya Sastra
                </button>

                <button 
                  onClick={() => handleClearCollection('feedback', 'Aspirasi')}
                  disabled={!!isCleaning}
                  className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-slate-900 text-xs font-black py-4 rounded-2xl transition-all border border-white/20 disabled:opacity-50 uppercase tracking-widest"
                >
                  {isCleaning === 'feedback' ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Bersihkan Aspirasi
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Right Content: Stats and Recent Activity */}
        <div className="w-full lg:w-2/3 space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 uppercase tracking-widest">
                {isEditing ? 'Ubah Biodata' : 'Biodata'}
              </h3>
              {!isEditing && <Settings size={20} className="text-slate-800 cursor-pointer hover:rotate-90 transition-transform duration-500" />}
            </div>
            
            {isEditing ? (
              <textarea 
                className="w-full bg-white/10 border border-white/20 rounded-3xl p-6 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-h-[150px]"
                value={editData.bio}
                onChange={(e) => setEditData({...editData, bio: e.target.value})}
                placeholder="Tuliskan sedikit tentang dirimu..."
              />
            ) : (
              <p className="text-slate-800 font-medium leading-relaxed italic">
                "{user.bio || 'Belum ada biodata.'}"
              </p>
            )}

            {!isEditing && (
              <div className="mt-10 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest opacity-60">Aktivitas Terbaru</h4>
                {/* Activity List... */}
                {[
                  { label: 'Mengunggah Cerpen "Senja di Tepi Batas"', date: '2 jam yang lalu' },
                  { label: 'Memberikan aspirasi di fitur Feedback', date: 'Kemarin' },
                  { label: 'Bergabung dengan Aftafiza Litera', date: '3 hari yang lalu' }
                ].map((act, i) => (
                  <div key={i} className="flex justify-between items-center bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-white/10 transition-colors">
                    <span className="text-slate-900 font-semibold">{act.label}</span>
                    <span className="text-xs text-blue-900 font-bold opacity-60 italic">{act.date}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 gap-6"
          >
            <div className="glass-panel rounded-[2.5rem] p-6 shadow-xl flex flex-col items-center justify-center text-center gap-2">
                <span className="text-3xl font-black text-white logo-shadow-white">{user.followerCount || 0}</span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">Pengikut</span>
            </div>
            <div className="glass-panel rounded-[2.5rem] p-6 shadow-xl flex flex-col items-center justify-center text-center gap-2">
                <span className="text-3xl font-black text-white logo-shadow-white">{user.followingCount || 0}</span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">Mengikuti</span>
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
