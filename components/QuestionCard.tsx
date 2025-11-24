import React, { useState, useEffect } from 'react';
import { Question } from '../types';
import { Card, Badge, Button } from './UI';
import { ChevronDown, ChevronUp, CheckCircle2, HelpCircle } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  index: number;
  forceShowAnswer: boolean;
}

// Enhanced LaTeX renderer for Fractions (\frac{a}{b}) and Superscripts (x^2)
const LatexRenderer: React.FC<{ text: string }> = ({ text }) => {
  // Recursive or iterative parsing strategy:
  // We need to handle `\frac{a}{b}` and `something^2` or `something^{2}`
  
  // Basic tokenization based on our supported features
  // 1. Split by superscripts first? Or Fractions?
  // Let's process segments.
  
  // Helper to render a simple string that might contain ^
  const renderSuperscripts = (str: string, keyPrefix: string) => {
    // Split by carat `^`
    // Case: x^2 -> ["x", "2"]
    // Case: x^{12} -> ["x", "{12}"]
    
    if (!str.includes('^')) return <span key={keyPrefix}>{str.replace(/\\times/g, '×')}</span>;

    const parts = str.split('^');
    const result: React.ReactNode[] = [];
    
    parts.forEach((part, idx) => {
      if (idx === 0) {
        result.push(<span key={`${keyPrefix}-${idx}`}>{part.replace(/\\times/g, '×')}</span>);
        return;
      }
      
      // The part immediately following ^ is the exponent.
      // Check if it starts with {
      let exponent = '';
      let remainder = '';
      
      if (part.startsWith('{')) {
        const closeIndex = part.indexOf('}');
        if (closeIndex !== -1) {
          exponent = part.substring(1, closeIndex);
          remainder = part.substring(closeIndex + 1);
        } else {
          exponent = part; // Malformed? Just show all
        }
      } else {
        // Take first char as exponent
        exponent = part.charAt(0);
        remainder = part.substring(1);
      }
      
      result.push(
        <sup key={`${keyPrefix}-sup-${idx}`} className="text-[0.7em] align-super ml-[1px]">
          {exponent}
        </sup>
      );
      result.push(<span key={`${keyPrefix}-rem-${idx}`}>{remainder.replace(/\\times/g, '×')}</span>);
    });
    
    return result;
  };

  // Main Split: Fraction
  const parts = text.split(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g);
  
  // If no fractions, just process superscripts
  if (parts.length === 1) {
    return <>{renderSuperscripts(text, 'main')}</>;
  }

  const elements: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    // 1. Content before fraction
    if (parts[i]) {
      elements.push(renderSuperscripts(parts[i], `pre-${i}`));
    }
    
    // 2. The Fraction
    if (i + 1 < parts.length) {
      elements.push(
        <span key={`frac-${i}`} className="inline-flex flex-col text-center align-middle mx-1 relative -top-[0.2em] scale-90">
          <span className="border-b border-current px-1 text-[0.9em] leading-none pb-[1px] block">
            {renderSuperscripts(parts[i+1], `num-${i}`)}
          </span>
          <span className="px-1 text-[0.9em] leading-none pt-[1px] block">
            {renderSuperscripts(parts[i+2], `den-${i}`)}
          </span>
        </span>
      );
    }
  }

  return <>{elements}</>;
};

export const QuestionCard: React.FC<QuestionCardProps> = ({ question, index, forceShowAnswer }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(forceShowAnswer);
  }, [forceShowAnswer]);

  const renderMathText = (text: string) => {
    return text.split('\n').map((line, lineIdx) => {
      const segments = line.split(/\\\((.*?)\\\)/g);
      
      return (
        <div key={lineIdx} className={lineIdx > 0 ? 'mt-1' : ''}>
          {segments.map((segment, i) => {
            if (i % 2 === 1) {
              return (
                <span key={i} className="font-serif text-[1.15em] text-slate-800 mx-1 inline-block">
                  <LatexRenderer text={segment} />
                </span>
              );
            }
            return <span key={i}>{segment}</span>;
          })}
        </div>
      );
    });
  };

  return (
    <Card className="overflow-hidden hover:translate-y-[-4px] transition-transform duration-300">
      <div className="h-2 w-full bg-gradient-to-r from-primary to-rose-400"></div>
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold text-sm border border-slate-200">
              {index + 1}
            </span>
            <Badge level={question.bloomLevel} />
          </div>
        </div>

        <div className="text-lg font-medium text-slate-800 mb-6 leading-relaxed">
          {renderMathText(question.q)}
        </div>

        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="bg-emerald-50/80 border border-emerald-100 rounded-xl p-5 mb-4">
            <div className="flex items-center gap-2 text-emerald-700 font-bold mb-2">
              <CheckCircle2 size={18} />
              <span>Jawapan:</span>
            </div>
            <div className="text-emerald-900 font-medium text-lg pl-6">
              {renderMathText(question.a)}
            </div>
            
            <div className="mt-4 pt-4 border-t border-emerald-200/50">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-2">Langkah Penyelesaian</div>
              <ol className="list-decimal list-outside pl-5 space-y-3 text-emerald-800 text-sm">
                {question.steps.map((step, i) => (
                  <li key={i} className="pl-1 leading-relaxed">
                    {renderMathText(step)}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <Button 
          variant="ghost" 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full border border-slate-200 hover:border-primary/30 hover:bg-rose-50 hover:text-primary"
        >
          {isOpen ? (
            <>
              <ChevronUp size={18} /> Sembunyi Jawapan
            </>
          ) : (
            <>
              <HelpCircle size={18} /> Lihat Jawapan
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
