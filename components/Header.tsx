import React from 'react';

const Header: React.FC = () => {
  return (
    <div className="w-full text-center py-12 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-blue-500/20 blur-[100px] rounded-full pointer-events-none"></div>
      
      <h1 className="font-orbitron text-5xl md:text-7xl font-black mb-4 uppercase tracking-wider relative z-10 neon-glow gradient-text">
        SIÊU APP VIP PRO
      </h1>
      
      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="h-[2px] w-12 bg-gradient-to-r from-transparent to-blue-400"></div>
        <span className="text-blue-200 font-bold tracking-[0.3em] text-sm uppercase">AI Refactoring Engine</span>
        <div className="h-[2px] w-12 bg-gradient-to-l from-transparent to-blue-400"></div>
      </div>

      <p className="text-slate-400 max-w-2xl mx-auto mt-4 text-sm md:text-base font-light px-4">
        Hệ thống tái sinh mã nguồn thông minh • Phân tích chuyên sâu • Tối ưu hóa kiến trúc
      </p>
    </div>
  );
};

export default Header;