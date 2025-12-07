import React, { useState } from 'react';
import { Sparkles, Loader2, Send } from 'lucide-react';
import { explainJoinConcept } from '../services/geminiService';
import { JoinType } from '../types';

interface AIExplainerProps {
  currentJoin: JoinType;
  contextSummary: string;
}

const AIExplainer: React.FC<AIExplainerProps> = ({ currentJoin, contextSummary }) => {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [customQuery, setCustomQuery] = useState("");

  const handleAsk = async (query?: string) => {
    setLoading(true);
    const concept = query || `What is a ${currentJoin} and when should I use it?`;
    const result = await explainJoinConcept(concept, contextSummary);
    setResponse(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100 shadow-sm h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4 text-indigo-900">
        <Sparkles className="w-5 h-5 text-indigo-600" />
        <h3 className="font-bold text-lg">AI Tutor</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto mb-4 custom-scrollbar min-h-[120px]">
        {loading ? (
          <div className="flex items-center justify-center h-full text-indigo-400 gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Thinking...</span>
          </div>
        ) : response ? (
          <div className="prose prose-sm text-indigo-900 bg-white/60 p-4 rounded-lg animate-in fade-in slide-in-from-bottom-2">
             <p>{response}</p>
          </div>
        ) : (
          <div className="text-indigo-400 text-sm text-center italic mt-8">
            Select a join type to see an explanation, or ask a specific question below.
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-auto">
        <button 
          onClick={() => handleAsk()}
          className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
          disabled={loading}
        >
          Explain {currentJoin}
        </button>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Ask a custom question..."
            className="w-full pl-3 pr-10 py-2 rounded-lg border border-indigo-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-sm"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk(customQuery)}
          />
          <button 
            className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-600"
            onClick={() => handleAsk(customQuery)}
            disabled={loading || !customQuery.trim()}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIExplainer;
