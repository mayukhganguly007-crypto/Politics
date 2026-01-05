
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Label } from 'recharts';

interface CompassChartProps {
  economic: number;
  social: number;
}

const CompassChart: React.FC<CompassChartProps> = ({ economic, social }) => {
  const data = [{ x: economic, y: social }];

  return (
    <div className="w-full h-96 bg-white rounded-xl shadow-lg p-4 relative border border-slate-200">
      {/* Background Labels */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 font-bold text-slate-400 text-xs uppercase tracking-widest">Authoritarian</div>
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 font-bold text-slate-400 text-xs uppercase tracking-widest">Libertarian</div>
      <div className="absolute top-1/2 left-8 -translate-y-1/2 font-bold text-slate-400 text-xs uppercase tracking-widest [writing-mode:vertical-lr] rotate-180">Left Wing</div>
      <div className="absolute top-1/2 right-8 -translate-y-1/2 font-bold text-slate-400 text-xs uppercase tracking-widest [writing-mode:vertical-lr]">Right Wing</div>

      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            type="number" 
            dataKey="x" 
            domain={[-10, 10]} 
            hide
          />
          <YAxis 
            type="number" 
            dataKey="y" 
            domain={[-10, 10]} 
            hide
          />
          <ZAxis type="number" range={[100, 100]} />
          
          <ReferenceLine x={0} stroke="#94a3b8" strokeWidth={2} />
          <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={2} />
          
          <Scatter 
            name="Your Position" 
            data={data} 
            fill="#3b82f6" 
            shape="circle"
          />
          <Tooltip cursor={{ strokeDasharray: '3 3' }} />
        </ScatterChart>
      </ResponsiveContainer>
      
      {/* Quad Labels */}
      <div className="absolute top-12 left-12 text-[10px] text-red-500/40 font-bold uppercase">Authoritarian Left</div>
      <div className="absolute top-12 right-12 text-[10px] text-blue-500/40 font-bold uppercase">Authoritarian Right</div>
      <div className="absolute bottom-16 left-12 text-[10px] text-green-500/40 font-bold uppercase">Libertarian Left</div>
      <div className="absolute bottom-16 right-12 text-[10px] text-yellow-500/40 font-bold uppercase">Libertarian Right</div>
    </div>
  );
};

export default CompassChart;
