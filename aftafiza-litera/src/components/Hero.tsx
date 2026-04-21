import { motion } from 'motion/react';

interface HeroProps {
  onOpenUpload: () => void;
}

export default function Hero({ onOpenUpload }: HeroProps) {
  return (
    <main className="flex-grow flex flex-col md:flex-row items-center justify-between px-6 md:px-16 py-12 md:py-0 relative z-10 gap-12 md:gap-0">
      
      {/* Left Content: Texts */}
      <div className="w-full md:w-1/2 space-y-6 text-center md:text-left">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-6xl font-black text-white leading-[1.1] hero-title-shadow" 
        >
          Mengabadi dalam <br className="hidden md:block" />
          Aksara, Menyatu <br className="hidden md:block" />
          dalam Karya.
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-slate-800 text-base md:text-lg font-medium leading-relaxed max-w-lg mx-auto md:mx-0"
        >
          Selamat datang di ruang abadi Aftafiza. Di sini, setiap kata adalah jejak, dan setiap cerita adalah warisan. Mari goreskan penamu dan biarkan karyamu bersinar.
        </motion.p>
      </div>

      {/* Right Content: 3D Object & Button */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center gap-10">
        
        {/* 3D Abstract CSS Element */}
        <motion.div 
          animate={{ 
            y: [0, -20, 0],
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="w-48 h-48 md:w-80 md:h-80 relative"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-300 to-blue-800 rounded-[60%_40%_30%_70%/60%_30%_70%_40%] shadow-[inset_-20px_-20px_40px_rgba(0,0,0,0.4),inset_20px_20px_40px_rgba(255,255,255,0.5),10px_30px_50px_rgba(0,0,0,0.3)] border-2 border-white/40 animate-morph">
            {/* Shine highlight */}
            <div className="absolute top-[15%] left-[15%] w-1/3 h-1/3 bg-white/30 rounded-full blur-xl"></div>
          </div>
        </motion.div>
        
        {/* Upload Button */}
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onOpenUpload} 
          className="bg-white/10 backdrop-blur-xl border border-white/40 px-8 md:px-10 py-3 md:py-4 rounded-full text-slate-900 font-bold text-base md:text-lg shadow-2xl hover:bg-white/20 transition-all transform z-20"
        >
          Upload your literary work here!!
        </motion.button>
      </div>

    </main>
  );
}

