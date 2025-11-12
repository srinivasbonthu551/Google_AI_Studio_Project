
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import SearchForm from './components/SearchForm';
import RestaurantResults from './components/RestaurantResults';
import { findRestaurants } from './services/geminiService';
import type { GroundingChunk, UserCoordinates } from './types';

const App: React.FC = () => {
  const [results, setResults] = useState<string>('');
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userCoordinates, setUserCoordinates] = useState<UserCoordinates | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (geoError) => {
        console.warn("Geolocation permission denied or unavailable.", geoError.message);
      }
    );
  }, []);

  const handleSearch = useCallback(async (location: string, query: string) => {
    setIsLoading(true);
    setError(null);
    setResults('');
    setSources([]);

    try {
      const response = await findRestaurants(location, query, userCoordinates);
      setResults(response.text);
      setSources(response.sources);
    } catch (e) {
      const err = e as Error;
      setError(`Failed to fetch recommendations. ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [userCoordinates]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-center mb-6 text-gray-600 dark:text-gray-400">
            Discover Hyderabad's top dining spots! Enter a location and your food craving to get AI-powered recommendations grounded with the latest Google Maps data.
          </p>
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          
          {error && (
            <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-500 text-red-700 dark:text-red-300 rounded-lg">
              <p className="font-bold">An error occurred:</p>
              <p>{error}</p>
            </div>
          )}
          
          {!isLoading && !error && (
             <RestaurantResults results={results} sources={sources} />
          )}

          {/* Initial Welcome Message */}
          {!isLoading && !error && !results && (
            <div className="mt-6 text-center text-gray-500 dark:text-gray-400">
              <p>Your search results will appear here.</p>
            </div>
          )}

        </div>
      </main>
      <footer className="text-center p-4 text-xs text-gray-500 dark:text-gray-400">
        <p>Powered by Google Gemini</p>
      </footer>
    </div>
  );
};

export default App;
