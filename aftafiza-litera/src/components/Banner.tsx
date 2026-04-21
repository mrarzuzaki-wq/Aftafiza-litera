import { motion } from 'motion/react';

export default function Banner() {
  return (
    <footer className="relative min-h-[6rem] md:h-24 flex items-center mt-auto py-4 md:py-0">
      
      {/* Left Floating 3D Cursor Decoration */}
      <motion.div 
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-6 md:left-24 -top-8 z-30 drop-shadow-2xl scale-75 md:scale-100"
      >
        <svg width="70" height="70" viewBox="0 0 100 100" className="drop-shadow-2xl">
          <path d="M20 20 L80 50 L50 60 L40 90 Z" fill="#6699cc" stroke="white" strokeWidth="2" />
          <path d="M20 20 L50 60 L40 90 Z" fill="rgba(0,0,0,0.2)" />
        </svg>
      </motion.div>

      {/* Banner Background */}
      <div className="w-full bg-gradient-to-r from-blue-700 to-blue-900 border-y border-blue-400/30 py-4 flex justify-center items-center shadow-2xl relative z-20 px-6">
        <span className="text-white font-semibold text-sm md:text-xl tracking-[0.1em] md:tracking-[0.2em] uppercase opacity-90 text-center">
          Selamat datang &bull; Welcome &bull; Ahlan wa Sahlan
        </span>
      </div>

      {/* Right Floating 3D Cube Decoration */}
      <motion.div 
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 6, delay: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-6 md:right-24 -bottom-4 z-30 drop-shadow-2xl scale-75 md:scale-100"
      >
        <svg width="80" height="80" viewBox="0 0 100 100" className="drop-shadow-2xl">
          <path d="M50 20 L85 35 L85 65 L50 80 L15 65 L15 35 Z" fill="#1a5c9e" stroke="white" strokeWidth="1.5" />
          <path d="M50 20 L85 35 L50 50 L15 35 Z" fill="#e0eaf5" opacity="0.9" />
          <path d="M15 35 L50 50 L50 80 L15 65 Z" fill="#6699cc" opacity="0.7" />
          <path d="M50 20 L50 50" stroke="white" strokeWidth="2" />
        </svg>
      </motion.div>
    </footer>
  );
}

