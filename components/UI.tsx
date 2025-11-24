import React, { ReactNode } from 'react';

// --- Card ---
export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${className}`}>
    {children}
  </div>
);

// --- Buttons ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  fullWidth?: boolean;
}

export const Button = ({ children, variant = 'primary', fullWidth, className = '', ...props }: ButtonProps) => {
  const baseStyles = "px-6 py-3 rounded-xl font-semibold transition-all duration-200 active:scale-95 flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-primary hover:bg-primaryDark text-white shadow-[0_4px_20px_rgba(225,29,72,0.25)] hover:shadow-[0_6px_24px_rgba(225,29,72,0.35)]",
    secondary: "bg-secondary hover:bg-[#0891b2] text-white shadow-[0_4px_20px_rgba(6,182,212,0.25)]",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-600"
  };
  
  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// --- Input & Select Wrapper ---
export const FormControl = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    <label className="text-sm font-semibold text-slate-700 ml-1">{label}</label>
    {children}
  </div>
);

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm"
    {...props}
  />
);

export const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="relative">
    <select 
      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-sm appearance-none"
      {...props}
    >
      {props.children}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
    </div>
  </div>
);

// --- Badge ---
export const Badge = ({ level }: { level: string }) => {
  const colors: Record<string, string> = {
    remember: 'bg-blue-100 text-blue-800 border-blue-200',
    understand: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    apply: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    analyze: 'bg-amber-100 text-amber-800 border-amber-200',
    evaluate: 'bg-orange-100 text-orange-800 border-orange-200',
    create: 'bg-purple-100 text-purple-800 border-purple-200',
  };
  
  return (
    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md border ${colors[level] || 'bg-slate-100 text-slate-600'}`}>
      {level}
    </span>
  );
};