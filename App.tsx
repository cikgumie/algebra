import React, { useState, useEffect } from 'react';
import { BloomLevel, Question } from './types';
import { generateQuestions } from './services/mathEngine';
import { FormControl, Input, Select, Button, Card } from './components/UI';
import { QuestionCard } from './components/QuestionCard';
import { RefreshCw, Eye, EyeOff, Sparkles, Settings2, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [level, setLevel] = useState<BloomLevel>(BloomLevel.ALL);
  const [count, setCount] = useState<number>(5);
  const [seed, setSeed] = useState<string>('');
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Initial generation
  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = () => {
    setIsGenerating(true);
    // Small timeout to allow UI to show loading state for better UX feel
    setTimeout(() => {
      const newQuestions = generateQuestions({ 
        level, 
        count: Math.max(1, Math.min(50, count)), // Clamp between 1 and 50
        seed 
      });
      setQuestions(newQuestions);
      setShowAllAnswers(false);
      setIsGenerating(false);
    }, 300);
  };

  return (
    <div className="min-h-screen pb-20 font-sans">
      
      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-rose-400 text-white p-2 rounded-lg shadow-lg shadow-rose-200">
              <Sparkles size={24} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
                AlgebraGen
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">Sistem Latihan Rawak Pintar</p>
            </div>
          </div>
          
          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
             <a href="#" className="text-sm font-medium text-slate-500 hover:text-primary transition-colors">Panduan</a>
             <a href="#" className="text-sm font-medium text-slate-500 hover:text-primary transition-colors">Tentang</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Sidebar - Controls */}
          <aside className="w-full lg:w-80 flex-shrink-0 space-y-6">
            <Card className="p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-6 text-slate-800">
                <Settings2 className="text-primary" />
                <h2 className="text-lg font-bold font-heading">Tetapan</h2>
              </div>

              <div className="space-y-5">
                <FormControl label="Tahap Bloom">
                  <Select 
                    value={level} 
                    onChange={(e) => setLevel(e.target.value as BloomLevel)}
                  >
                    <option value={BloomLevel.ALL}>Semua Tahap (Campuran)</option>
                    <option value={BloomLevel.REMEMBER}>Mengingat (Asas)</option>
                    <option value={BloomLevel.UNDERSTAND}>Memahami (Konsep)</option>
                    <option value={BloomLevel.APPLY}>Mengaplikasi (Penyelesaian)</option>
                    <option value={BloomLevel.ANALYZE}>Menganalisis (Sistem)</option>
                    <option value={BloomLevel.EVALUATE}>Menilai (Perbandingan)</option>
                    <option value={BloomLevel.CREATE}>Mencipta (Bina Soalan)</option>
                  </Select>
                </FormControl>

                <FormControl label="Bilangan Soalan">
                  <Input 
                    type="number" 
                    min={1} 
                    max={50} 
                    value={count} 
                    onChange={(e) => setCount(parseInt(e.target.value) || 0)} 
                  />
                </FormControl>

                <FormControl label="Benih Rawak (Seed)">
                  <div className="relative">
                     <Input 
                      type="text" 
                      placeholder="Contoh: Kelas3A" 
                      value={seed}
                      onChange={(e) => setSeed(e.target.value)}
                    />
                    <div className="absolute right-3 top-3 text-slate-400 pointer-events-none">
                      <span className="text-xs">Opsional</span>
                    </div>
                  </div>
                 
                </FormControl>

                <div className="pt-4 space-y-3">
                  <Button 
                    fullWidth 
                    onClick={handleGenerate} 
                    disabled={isGenerating}
                    className={isGenerating ? 'opacity-75 cursor-wait' : ''}
                  >
                    <RefreshCw className={`mr-2 ${isGenerating ? 'animate-spin' : ''}`} size={20} />
                    {isGenerating ? 'Menjana...' : 'Jana Soalan Baru'}
                  </Button>
                  
                  <Button 
                    fullWidth 
                    variant="secondary" 
                    onClick={() => setShowAllAnswers(!showAllAnswers)}
                  >
                    {showAllAnswers ? <EyeOff className="mr-2" size={20} /> : <Eye className="mr-2" size={20} />}
                    {showAllAnswers ? 'Sembunyi Semua Jawapan' : 'Tunjuk Semua Jawapan'}
                  </Button>
                </div>
              </div>
            </Card>

            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 text-white shadow-xl">
              <div className="flex items-start gap-3 mb-4">
                <BookOpen className="text-yellow-400 mt-1" size={20} />
                <h3 className="font-bold font-heading text-lg">Nota Guru</h3>
              </div>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside">
                <li>Gunakan <strong>Seed</strong> yang sama untuk memberi set soalan yang sama kepada semua pelajar di dalam kelas.</li>
                <li>Tahap <strong>Aplikasi</strong> sesuai untuk latihan harian.</li>
                <li>Gunakan butang <strong>Cetak</strong> pelayar anda untuk menghasilkan lembaran kerja PDF yang bersih.</li>
              </ul>
            </div>
          </aside>

          {/* Main Content - Question List */}
          <section className="flex-1">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold font-heading text-slate-800">
                Hasil Penjanaan
                <span className="ml-3 text-sm font-normal text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
                  {questions.length} Soalan
                </span>
              </h2>
            </div>

            <div className="grid gap-6">
              {questions.map((q, idx) => (
                <div key={q.id} className="animate-fadeIn" style={{ animationDelay: `${idx * 50}ms` }}>
                  <QuestionCard 
                    question={q} 
                    index={idx} 
                    forceShowAnswer={showAllAnswers} 
                  />
                </div>
              ))}
              
              {questions.length === 0 && !isGenerating && (
                <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-slate-300">
                  <p className="text-slate-500 text-lg">Tiada soalan dijana.</p>
                </div>
              )}
            </div>
          </section>

        </div>
      </main>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;