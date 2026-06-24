import React, { useState } from 'react';
import './App.css';

const App: React.FC = () => {
  const [greeting, setGreeting] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleGreet = async () => {
    setLoading(true);
    setError('');
    setGreeting('');
    try {
      const res = await fetch('/api/greet');
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      setGreeting(data.message);
    } catch {
      setError('Failed to reach server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 gap-6">
      <h1 className="text-4xl font-bold text-gray-800">React + Express</h1>
      <button
        onClick={handleGreet}
        disabled={loading}
        className="px-8 py-3 text-base font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Loading...' : 'Greet Me'}
      </button>
      {greeting && (
        <p className="text-xl font-semibold text-green-600">{greeting}</p>
      )}
      {error && (
        <p className="text-base text-red-600">{error}</p>
      )}
    </div>
  );
};

export default App;
