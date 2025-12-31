
import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactElement;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-6 flex items-center space-x-4">
      <div className={`rounded-full p-3 ${color}`}>
        {React.cloneElement(icon, { className: "h-8 w-8 text-white" })}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
   