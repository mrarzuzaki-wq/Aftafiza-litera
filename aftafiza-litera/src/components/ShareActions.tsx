import { Share2, MessageCircle, Instagram, Twitter, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface ShareActionsProps {
  title: string;
  text: string;
  url: string;
  variant?: 'minimal' | 'full';
}

export default function ShareActions({ title, text, url, variant = 'full' }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);

  const shareData = {
    title,
    text,
    url: window.location.origin + url
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      handleCopy();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareData.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const socialLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title}\n\n${text}\n\nBaca selengkapnya: ${shareData.url}`)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareData.url)}`,
    // Instagram doesn't support direct link sharing via URL for posts, but we can provide the copy link functionality
  };

  if (variant === 'minimal') {
    return (
      <div className="flex items-center gap-2">
        <button 
          onClick={handleCopy}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-800 transition-all border border-white/20"
          title="Salin Link"
        >
          {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
        </button>
        <a 
          href={socialLinks.whatsapp} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2 rounded-full bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] transition-all border border-[#25D366]/20"
          title="Share ke WhatsApp"
        >
          <MessageCircle size={16} />
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button 
        onClick={handleNativeShare}
        className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-widest bg-blue-600/40 hover:bg-blue-600/60 transition-all px-6 py-3 rounded-full shadow-lg border border-blue-400/30"
      >
        <Share2 size={16} />
        Share Karya
      </button>

      <div className="flex items-center gap-2 p-1 bg-white/5 rounded-full border border-white/10">
        <a 
          href={socialLinks.whatsapp} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2.5 rounded-full hover:bg-[#25D366]/20 text-[#25D366] transition-all"
          title="WhatsApp"
        >
          <MessageCircle size={18} />
        </a>
        <a 
          href={socialLinks.twitter} 
          target="_blank" 
          rel="noopener noreferrer"
          className="p-2.5 rounded-full hover:bg-[#1DA1F2]/20 text-[#1DA1F2] transition-all"
          title="Twitter"
        >
          <Twitter size={18} />
        </a>
        <button 
          onClick={handleCopy}
          className="p-2.5 rounded-full hover:bg-white/10 text-slate-800 transition-all"
          title="Salin Link"
        >
          {copied ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
        </button>
      </div>
    </div>
  );
}
