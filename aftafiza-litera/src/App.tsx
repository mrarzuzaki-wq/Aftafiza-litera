/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, signOut, updateProfile } from 'firebase/auth'; // Added updateProfile
import { doc, getDoc, setDoc } from 'firebase/firestore'; // Added setDoc
import { auth, db } from './lib/firebase';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Banner from './components/Banner';
import LiteraryWorkList from './components/LiteraryWorkList';
import WorkDetail from './components/WorkDetail';
import Feedback from './components/Feedback';
import Profile from './components/Profile';
import { SearchModal, RegisterModal, UploadModal, LoginModal } from './components/Modals';
import { UserProfile } from './types';

export default function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Auth State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch additional user data from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUser({
              uid: firebaseUser.uid,
              name: userData.name || firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              bio: userData.bio || '',
              photo: userData.photo || firebaseUser.photoURL || ''
            });
          } else {
            // New user or missing profile, use auth display name
            setUser({
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || 'User',
              email: firebaseUser.email || '',
              bio: '',
              photo: firebaseUser.photoURL || ''
            });
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setUser({
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'User',
            email: firebaseUser.email || '',
            bio: '',
            photo: firebaseUser.photoURL || ''
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleUserUpdate = async (updatedData: { name: string; bio: string; photo: string }) => {
    if (user) {
      setUser({ ...user, ...updatedData });
      try {
        await setDoc(doc(db, 'users', user.uid), {
          ...updatedData,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        
        // Also update Firebase Auth profile
        if (auth.currentUser) {
          await updateProfile(auth.currentUser, {
            displayName: updatedData.name,
            photoURL: updatedData.photo
          });
        }
      } catch (error) {
        console.error("Error updating profile in Firestore:", error);
      }
    }
  };

  const handleOpenUpload = () => {
    setIsUploadOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-deep-gradient flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen relative overflow-hidden">
        <Navbar 
          onOpenSearch={() => setIsSearchOpen(true)} 
          onOpenRegister={() => setIsRegisterOpen(true)} 
          onOpenLogin={() => setIsLoginOpen(true)}
          isLoggedIn={!!user}
          currentUser={user}
        />
        
        <Routes>
          <Route path="/" element={<Hero onOpenUpload={handleOpenUpload} />} />
          <Route path="/literary-works" element={<LiteraryWorkList />} />
          <Route path="/literary-works/:id" element={<WorkDetail />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route 
            path="/profile" 
            element={user ? <Profile user={user} onLogout={handleLogout} onUpdateUser={handleUserUpdate} /> : <Navigate to="/" />} 
          />
        </Routes>
        
        <Banner />

        {/* Ambient Glowing Orbs */}
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-blue-400/20 rounded-full blur-[100px] pointer-events-none -z-10" />
        <div className="absolute top-20 -right-20 w-80 h-80 bg-blue-200/20 rounded-full blur-[80px] pointer-events-none -z-10" />

        {/* Modals */}
        <SearchModal 
          isOpen={isSearchOpen} 
          onClose={() => setIsSearchOpen(false)} 
        />
        
        <RegisterModal 
          isOpen={isRegisterOpen} 
          onClose={() => setIsRegisterOpen(false)} 
        />

        <LoginModal 
          isOpen={isLoginOpen} 
          onClose={() => setIsLoginOpen(false)} 
        />
        
        <UploadModal 
          isOpen={isUploadOpen} 
          onClose={() => setIsUploadOpen(false)} 
        />

        {/* Footer minimal as implied by the design layout */}
        <footer className="mt-auto py-8 text-center text-gray-800/60 text-sm">
          <p>&copy; {new Date().getFullYear()} Aftafiza Litera. All rights reserved.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}


