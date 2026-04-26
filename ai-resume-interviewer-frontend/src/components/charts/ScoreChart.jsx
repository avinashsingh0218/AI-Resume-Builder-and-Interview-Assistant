import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

export function ScoreChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted border border-dashed border-border rounded-xl">
        <p className="text-sm font-medium">No session data available yet.</p>
      </div>
    );
  }

  // Format data for Recharts (reverse to show chronological order)
  const chartData = data
    .map((session, index) => {
      // Calculate avg score for this session
      const score = session.answers?.length > 0
        ? session.answers.reduce((acc, a) => acc + (a.score || 0), 0) / session.answers.length
        : 0;
      
      return {
        name: `Session ${data.length - index}`,
        role: session.job_role,
        score: parseFloat(score.toFixed(1)),
        date: new Date(session.created_at).toLocaleDateString()
      };
    })
    .reverse();

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#ffffff40" 
            fontSize={12} 
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis 
            stroke="#ffffff40" 
            fontSize={12} 
            tickLine={false}
            axisLine={false}
            domain={[0, 10]}
            dx={-10}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#10101a', 
              borderColor: '#ffffff10',
              borderRadius: '12px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
              color: '#fff'
            }}
            itemStyle={{ color: '#6366f1', fontWeight: 'bold' }}
            labelStyle={{ color: '#ffffff80', marginBottom: '4px', fontSize: '12px' }}
          />
          <Area 
            type="monotone" 
            dataKey="score" 
            stroke="#6366f1" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorScore)" 
            activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
