import React, { useState, useEffect, useMemo } from 'react';
import { Database, Info, ArrowRight } from 'lucide-react';
import { JoinType, Customer, Order } from './types';
import { performJoin } from './services/sqlLogic';
import VennDiagram from './components/VennDiagram';
import TableDisplay from './components/TableDisplay';
import AIExplainer from './components/AIExplainer';

// Mock Data
const INITIAL_CUSTOMERS: Customer[] = [
  { id: 1, name: "Acme Corp", segment: "Enterprise" },
  { id: 2, name: "StartUp Inc", segment: "SMB" },
  { id: 3, name: "MomPop Store", segment: "Retail" },
  { id: 4, name: "Tech Giant", segment: "Enterprise" },
];

const INITIAL_ORDERS: Order[] = [
  { id: 101, amount: 5000, customer_id: 1 },
  { id: 102, amount: 250, customer_id: 2 },
  { id: 103, amount: 120, customer_id: 2 },
  { id: 104, amount: 9999, customer_id: 99 }, // Orphan order
];

const App: React.FC = () => {
  const [selectedJoin, setSelectedJoin] = useState<JoinType>(JoinType.INNER);
  
  const result = useMemo(() => {
    return performJoin(INITIAL_CUSTOMERS, INITIAL_ORDERS, selectedJoin);
  }, [selectedJoin]);

  const getSetNotation = (type: JoinType) => {
    switch (type) {
      case JoinType.INNER: return "A ∩ B";
      case JoinType.LEFT: return "A (Include all A, match B)"; // Simplified math notation often represented as just A in SQL context roughly
      case JoinType.RIGHT: return "B (Include all B, match A)";
      case JoinType.FULL: return "A ∪ B";
      case JoinType.LEFT_EXCLUSIVE: return "A - B";
      default: return "";
    }
  };

  const getDescription = (type: JoinType) => {
    switch (type) {
      case JoinType.INNER: return "Returns records that have matching values in both tables.";
      case JoinType.LEFT: return "Returns all records from the left table (Customers), and the matched records from the right table (Orders).";
      case JoinType.RIGHT: return "Returns all records from the right table (Orders), and the matched records from the left table (Customers).";
      case JoinType.FULL: return "Returns all records when there is a match in either left or right table.";
      case JoinType.LEFT_EXCLUSIVE: return "Returns records from the left table that DO NOT have matches in the right table.";
      default: return "";
    }
  };

  const getQuery = (type: JoinType) => {
    const joinClause = type === JoinType.LEFT_EXCLUSIVE ? "LEFT JOIN" : type;
    const whereClause = type === JoinType.LEFT_EXCLUSIVE ? "\nWHERE Orders.id IS NULL" : "";
    return `SELECT *
FROM Customers A
${joinClause} Orders B
ON A.id = B.customer_id${whereClause};`;
  };

  // Prepare context for AI
  const contextSummary = `
    Join Type: ${selectedJoin}
    Customers Table (A): ${INITIAL_CUSTOMERS.length} records. IDs: ${INITIAL_CUSTOMERS.map(c=>c.id).join(', ')}.
    Orders Table (B): ${INITIAL_ORDERS.length} records. Customer_IDs in Orders: ${INITIAL_ORDERS.map(o=>o.customer_id).join(', ')}.
    Result Rows: ${result.length}.
    Example Result Row: ${result.length > 0 ? JSON.stringify(result[0]) : "None"}.
  `;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      {/* Header */}
      <header className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2 text-slate-800">
            <Database className="w-8 h-8 text-indigo-600" />
            SQL Set Theory Visualizer
          </h1>
          <p className="text-slate-500 mt-1">Interactive guide for Business Analysts</p>
        </div>
        <div className="flex gap-2">
            {/* Legend */}
            <span className="flex items-center gap-1 text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full border border-blue-200">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span> Set A: Customers
            </span>
            <span className="flex items-center gap-1 text-sm bg-red-100 text-red-800 px-3 py-1 rounded-full border border-red-200">
              <span className="w-2 h-2 rounded-full bg-red-500"></span> Set B: Orders
            </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Controls & Source Data */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Join Controls */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold mb-4 text-slate-700">Select Join Operation</h2>
            <div className="flex flex-col gap-2">
              {Object.values(JoinType).map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedJoin(type)}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 text-left
                    ${selectedJoin === type 
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-1 ring-indigo-500 shadow-sm' 
                      : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-600'
                    }
                  `}
                >
                  <span className="font-medium">{type}</span>
                  {selectedJoin === type && <ArrowRight className="w-4 h-4 text-indigo-500" />}
                </button>
              ))}
            </div>
          </div>

          {/* Source Tables */}
          <div className="space-y-4">
             <TableDisplay 
                title="Table A: Customers" 
                color="blue" 
                columns={["id", "name", "segment"]} 
                data={INITIAL_CUSTOMERS} 
             />
             <TableDisplay 
                title="Table B: Orders" 
                color="red" 
                columns={["id", "amount", "customer_id"]} 
                data={INITIAL_ORDERS} 
             />
          </div>

        </section>

        {/* Middle Column: Visual & Result */}
        <section className="lg:col-span-5 flex flex-col gap-6">
           
           {/* Venn Diagram Card */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center">
              <div className="w-full flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                 <h2 className="font-semibold text-slate-700">Set Visualization</h2>
                 <span className="font-mono font-bold text-lg text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                   {getSetNotation(selectedJoin)}
                 </span>
              </div>
              <VennDiagram joinType={selectedJoin} />
              <div className="mt-4 text-center">
                <p className="text-slate-600 text-sm leading-relaxed">
                  {getDescription(selectedJoin)}
                </p>
              </div>
           </div>

           {/* Code Snippet */}
           <div className="bg-slate-900 rounded-xl p-4 shadow-sm overflow-x-auto">
             <div className="flex items-center justify-between mb-2">
               <span className="text-slate-400 text-xs font-mono uppercase">SQL Query</span>
               <div className="flex gap-1">
                 <div className="w-2 h-2 rounded-full bg-red-500"></div>
                 <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                 <div className="w-2 h-2 rounded-full bg-green-500"></div>
               </div>
             </div>
             <pre className="font-mono text-sm text-green-400 leading-relaxed whitespace-pre-wrap">
               {getQuery(selectedJoin)}
             </pre>
           </div>

           {/* Result Table */}
           <div className="flex-grow">
             <TableDisplay 
                title="Result Set" 
                color="gray" 
                columns={["c_id", "c_name", "o_id", "o_amount"]} 
                data={result} 
             />
             <div className="mt-2 text-right text-xs text-slate-400">
               {result.length} rows returned
             </div>
           </div>
        </section>

        {/* Right Column: AI Tutor */}
        <section className="lg:col-span-3">
          <AIExplainer currentJoin={selectedJoin} contextSummary={contextSummary} />
        </section>

      </main>
    </div>
  );
};

export default App;
