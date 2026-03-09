/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Delete, RotateCcw, Equal, Plus, Minus, X, Divide } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isResult, setIsResult] = useState(false);

  // Handle number clicks
  const handleNumber = (num: string) => {
    if (display === '0' || isResult) {
      setDisplay(num);
      if (isResult) setEquation('');
      setIsResult(false);
    } else {
      setDisplay(display + num);
    }
  };

  // Handle operator clicks
  const handleOperator = (op: string) => {
    if (equation && !isResult) {
      // If there's already an operation pending, calculate it first
      const fullEquation = equation + display;
      try {
        const evalString = fullEquation.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
        const result = new Function(`return ${evalString}`)();
        const formattedResult = Number.isInteger(result) 
          ? result.toString() 
          : parseFloat(result.toFixed(8)).toString();
        
        setEquation(formattedResult + ' ' + op + ' ');
        setDisplay(formattedResult);
        setIsResult(true);
      } catch (error) {
        setEquation(display + ' ' + op + ' ');
        setDisplay('0');
      }
    } else {
      setEquation(display + ' ' + op + ' ');
      setDisplay('0');
      setIsResult(false);
    }
  };

  // Handle decimal
  const handleDecimal = () => {
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  // Clear all
  const clear = () => {
    setDisplay('0');
    setEquation('');
    setIsResult(false);
  };

  // Delete last character
  const del = () => {
    if (isResult) {
      clear();
      return;
    }
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  // Calculate result
  const calculate = () => {
    if (!equation) return;

    const fullEquation = equation + display;
    try {
      // Replace symbols for evaluation
      const evalString = fullEquation.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
      
      // Using Function constructor as a safer alternative to eval for simple math
      const result = new Function(`return ${evalString}`)();
      
      // Format result to avoid long decimals
      const formattedResult = Number.isInteger(result) 
        ? result.toString() 
        : parseFloat(result.toFixed(8)).toString();

      setDisplay(formattedResult);
      setEquation(fullEquation + ' =');
      setIsResult(true);
    } catch (error) {
      setDisplay('Error');
      setEquation('');
      setIsResult(true);
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (/[0-9]/.test(e.key)) handleNumber(e.key);
      if (e.key === '.') handleDecimal();
      if (e.key === '+') handleOperator('+');
      if (e.key === '-') handleOperator('−');
      if (e.key === '*') handleOperator('×');
      if (e.key === '/') handleOperator('÷');
      if (e.key === 'Enter' || e.key === '=') calculate();
      if (e.key === 'Backspace') del();
      if (e.key === 'Escape') clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [display, equation]);

  const Button = ({ 
    children, 
    onClick, 
    className = "", 
    variant = "default" 
  }: { 
    children: React.ReactNode, 
    onClick: () => void, 
    className?: string,
    variant?: "default" | "operator" | "action" | "equals"
  }) => {
    const variants = {
      default: "bg-white/5 hover:bg-white/10 text-white",
      operator: "bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 font-bold",
      action: "bg-rose-500/20 hover:bg-rose-500/30 text-rose-400",
      equals: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
    };

    return (
      <motion.button
        whileTap={{ scale: 0.95 }}
        whileHover={{ scale: 1.02 }}
        onClick={onClick}
        className={`h-16 rounded-2xl flex items-center justify-center text-xl transition-colors duration-200 ${variants[variant]} ${className}`}
      >
        {children}
      </motion.button>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 font-sans selection:bg-indigo-500/30">
      <div className="w-full max-w-[360px]">
        {/* Glassmorphism Container */}
        <div className="bg-[#141414] border border-white/5 rounded-[2.5rem] p-6 shadow-2xl overflow-hidden relative">
          {/* Decorative Background Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/10 blur-[100px] rounded-full" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-rose-600/10 blur-[100px] rounded-full" />

          {/* Screen Area */}
          <div className="mb-8 px-2">
            <div className="h-6 text-right text-white/40 text-sm font-mono truncate mb-1">
              {equation}
            </div>
            <div className="text-right text-white text-5xl font-light tracking-tight truncate">
              {display}
            </div>
          </div>

          {/* Buttons Grid */}
          <div className="grid grid-cols-4 gap-3">
            {/* Row 1 */}
            <Button variant="action" onClick={clear} className="col-span-2">
              <RotateCcw className="w-5 h-5 mr-2" />
              <span className="text-sm font-bold uppercase tracking-wider">Clear</span>
            </Button>
            <Button variant="action" onClick={del}>
              <Delete className="w-5 h-5" />
            </Button>
            <Button variant="operator" onClick={() => handleOperator('÷')}>
              <Divide className="w-6 h-6" />
            </Button>

            {/* Row 2 */}
            <Button onClick={() => handleNumber('7')}>7</Button>
            <Button onClick={() => handleNumber('8')}>8</Button>
            <Button onClick={() => handleNumber('9')}>9</Button>
            <Button variant="operator" onClick={() => handleOperator('×')}>
              <X className="w-5 h-5" />
            </Button>

            {/* Row 3 */}
            <Button onClick={() => handleNumber('4')}>4</Button>
            <Button onClick={() => handleNumber('5')}>5</Button>
            <Button onClick={() => handleNumber('6')}>6</Button>
            <Button variant="operator" onClick={() => handleOperator('−')}>
              <Minus className="w-6 h-6" />
            </Button>

            {/* Row 4 */}
            <Button onClick={() => handleNumber('1')}>1</Button>
            <Button onClick={() => handleNumber('2')}>2</Button>
            <Button onClick={() => handleNumber('3')}>3</Button>
            <Button variant="operator" onClick={() => handleOperator('+')}>
              <Plus className="w-6 h-6" />
            </Button>

            {/* Row 5 */}
            <Button onClick={() => handleNumber('0')} className="col-span-2">0</Button>
            <Button onClick={handleDecimal}>.</Button>
            <Button variant="equals" onClick={calculate}>
              <Equal className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center">
          <p className="text-white/20 text-[10px] uppercase tracking-[0.2em] font-medium">
            Precision Instrument • v1.0
          </p>
        </div>
      </div>
    </div>
  );
}
