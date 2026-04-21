import { Search, LogIn, MessageSquare, UserCircle, Menu, X as CloseIcon, Bell } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import NotificationCenter from './NotificationCenter';
import { UserProfile } from '../types';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
  isLoggedIn: boolean;
  currentUser: UserProfile | null;
}

export default function Navbar({ onOpenSearch, onOpenRegister, onOpenLogin, isLoggedIn, currentUser }: NavbarProps) {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Home", icon: null },
    { to: "/literary-works", label: "Works", icon: null },
    { to: "/feedback", label: "Aspirasi", icon: <MessageSquare size={14} /> },
  ];

  return (
    <header className="relative z-[100] flex justify-between items-center px-6 md:px-12 py-6 md:py-8">
      {/* Logo */}
      <div 
        className="flex items-center text-2xl tracking-tighter cursor-pointer hover:scale-105 transition-transform"
        onClick={() => {
          navigate('/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span 
          className="font-extrabold text-white logo-shadow-white"
        >
          AFTAFIZA
        </span>
        <span 
          className="font-black text-slate-900 ml-1 logo-shadow-dark"
        >
          LITERA
        </span>
      </div>

      {/* Navigation Links (Desktop) */}
      <nav className="hidden md:flex gap-8 items-center">
        {navLinks.map((link) => (
          <NavLink 
            key={link.to}
            to={link.to} 
            className={({ isActive }) => 
              `font-semibold pb-1 text-sm uppercase tracking-widest transition-all flex items-center gap-2 ${
                isActive 
                  ? 'text-white border-b-2 border-white/60' 
                  : 'text-slate-800 hover:text-white'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* Actions (Desktop) */}
      <div className="hidden md:flex gap-3 items-center">
        <button 
          onClick={onOpenSearch} 
          className="bg-white/10 backdrop-blur-md border border-white/30 rounded-full w-10 h-10 flex items-center justify-center text-slate-800 hover:bg-white/20 transition-colors shadow-sm"
          title="Search"
        >
          <Search size={16} strokeWidth={3} />
        </button>

        {isLoggedIn && <NotificationCenter />}

        {!isLoggedIn ? (
          <div className="flex gap-2">
            <button 
              onClick={onOpenLogin} 
              className="bg-white/10 backdrop-blur-md border border-white/30 text-slate-900 px-5 py-2 rounded-full font-bold text-xs shadow-sm hover:bg-white/20 transition-colors flex items-center gap-2"
            >
              <LogIn size={14} />
              Login
            </button>
            <button 
              onClick={onOpenRegister} 
              className="bg-blue-600/20 backdrop-blur-md border border-blue-400/40 text-slate-900 px-5 py-2 rounded-full font-bold text-xs shadow-lg hover:bg-blue-600/30 transition-colors"
            >
              Register
            </button>
          </div>
        ) : (
          <NavLink 
            to="/profile"
            className="bg-blue-600/20 backdrop-blur-md border border-blue-400/40 text-slate-900 px-5 py-2 rounded-full font-bold text-xs shadow-lg hover:bg-blue-600/30 transition-colors flex items-center gap-2"
          >
            <UserCircle size={16} />
            {currentUser?.name || 'Profile'}
          </NavLink>
        )}
      </div>

      {/* Mobile Menu Trigger & Search */}
      <div className="flex md:hidden gap-3 items-center">
        <button 
          onClick={onOpenSearch} 
          className="bg-white/10 backdrop-blur-md border border-white/30 rounded-full w-10 h-10 flex items-center justify-center text-slate-800"
        >
          <Search size={18} strokeWidth={3} />
        </button>
        {isLoggedIn && <NotificationCenter />}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="bg-white/10 backdrop-blur-md border border-white/30 rounded-full w-10 h-10 flex items-center justify-center text-slate-800"
        >
          {isMobileMenuOpen ? <CloseIcon size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu Sidebar */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90] md:hidden"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-[280px] bg-slate-100/90 backdrop-blur-2xl z-[100] md:hidden shadow-2xl p-8 flex flex-col"
            >
              <div className="flex justify-between items-center mb-12">
                <span className="font-extrabold text-blue-900 tracking-tighter">AFTAFIZA</span>
                <button onClick={() => setIsMobileMenuOpen(false)}>
                  <CloseIcon size={24} className="text-slate-800" />
                </button>
              </div>

              <div className="flex flex-col gap-6">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={({ isActive }) => 
                      `text-xl font-bold flex items-center gap-3 transition-colors ${
                        isActive ? 'text-blue-600' : 'text-slate-800'
                      }`
                    }
                  >
                    {link.icon && <span>{link.icon}</span>}
                    {link.label}
                  </NavLink>
                ))}
              </div>

              <div className="mt-auto pt-8 border-t border-slate-300 gap-4 flex flex-col">
                {!isLoggedIn ? (
                  <>
                    <button 
                      onClick={() => { onOpenLogin(); setIsMobileMenuOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-transform"
                    >
                      <LogIn size={18} />
                      Login
                    </button>
                    <button 
                      onClick={() => { onOpenRegister(); setIsMobileMenuOpen(false); }}
                      className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-transform"
                    >
                      Register
                    </button>
                  </>
                ) : (
                  <NavLink 
                    to="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl"
                  >
                    <UserCircle size={20} />
                    {currentUser?.name || 'Profil Anda'}
                  </NavLink>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}


