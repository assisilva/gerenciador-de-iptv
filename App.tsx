
import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ClientManagement from './components/ClientManagement';
import PlanManagement from './components/PlanManagement';
import SubscriptionManagement from './components/SubscriptionManagement';
import { useMockData } from './hooks/useMockData';

export type View = 'dashboard' | 'clients' | 'plans' | 'subscriptions';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const data = useMockData();

  const renderView = () => {
    switch (currentView) {
      case 'clients':
        return <ClientManagement {...data} />;
      case 'plans':
        return <PlanManagement {...data} />;
      case 'subscriptions':
        return <SubscriptionManagement {...data} />;
      case 'dashboard':
      default:
        return <Dashboard {...data} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-grow p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
   