
import React from 'react';
import { View } from '../App';
import { DashboardIcon, UsersIcon, PackageIcon, CreditCardIcon } from './Icons';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const navItems = [
    { id: 'dashboard', label: 'Painel', icon: DashboardIcon },
    { id: 'clients', label: 'Clientes', icon: UsersIcon },
    { id: 'plans', label: 'Planos', icon: PackageIcon },
    { id: 'subscriptions', label: 'Assinaturas', icon: CreditCardIcon },
  ];

  return (
    <header className="bg-gray-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-white text-xl font-bold">
              Gerenciador IPTV
            </div>
          </div>
          <nav className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id as View)}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    currentView === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <item.icon className="h-5 w-5 mr-2" />
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
       {/* Mobile Menu */}
      <nav className="md:hidden bg-gray-800 border-t border-gray-700">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 flex justify-around">
            {navItems.map((item) => (
            <button
                key={item.id}
                onClick={() => setCurrentView(item.id as View)}
                className={`flex flex-col items-center w-full px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                currentView === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
            >
                <item.icon className="h-6 w-6 mb-1" />
                {item.label}
            </button>
            ))}
        </div>
      </nav>
    </header>
  );
};

export default Header;
