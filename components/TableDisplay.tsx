import React from 'react';

interface TableDisplayProps {
  title: string;
  color: 'blue' | 'red' | 'gray';
  columns: string[];
  data: any[];
  highlightIds?: number[]; // IDs to highlight based on join logic
}

const TableDisplay: React.FC<TableDisplayProps> = ({ title, color, columns, data, highlightIds }) => {
  const colorStyles = {
    blue: "bg-blue-50 border-blue-200 text-blue-900",
    red: "bg-red-50 border-red-200 text-red-900",
    gray: "bg-gray-50 border-gray-200 text-gray-900"
  };

  const headerStyles = {
    blue: "bg-blue-100 text-blue-800",
    red: "bg-red-100 text-red-800",
    gray: "bg-gray-100 text-gray-800"
  };

  return (
    <div className={`rounded-lg border overflow-hidden ${colorStyles[color]} shadow-sm`}>
      <div className={`px-4 py-2 font-semibold text-sm uppercase tracking-wide border-b ${headerStyles[color]} border-${color}-200`}>
        {title}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase bg-white/50 border-b">
            <tr>
              {columns.map(col => (
                <th key={col} className="px-4 py-2 font-medium">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr 
                key={idx} 
                className={`border-b last:border-0 hover:bg-white/40 transition-colors
                  ${highlightIds && highlightIds.includes(row.id) ? 'bg-yellow-100/50 font-medium' : ''}
                `}
              >
                {columns.map(col => (
                  <td key={col} className="px-4 py-2">
                    {row[col] !== null && row[col] !== undefined ? row[col] : <span className="text-slate-400 italic">NULL</span>}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
               <tr>
                 <td colSpan={columns.length} className="px-4 py-2 text-center text-slate-400 italic">No data</td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableDisplay;
