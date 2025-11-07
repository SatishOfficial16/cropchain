import React, { useState } from 'react';
import { Search, Filter, MapPin, Calendar, TrendingUp, ArrowRight } from 'lucide-react';

const FarmsPage = ({ farms, onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredFarms = farms.filter(farm => {
    const matchesSearch = farm.cropType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         farm.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         farm.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'all') return matchesSearch;
    return matchesSearch; // Add more filters as needed
  });

  const getProgressPercentage = (current, goal) => {
    return Math.min((current / goal) * 100, 100);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Support Local Farms
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover amazing farms in your area and help them grow fresh, sustainable produce
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search farms, crops, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-green-500 focus:border-green-500"
            />
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter className="h-5 w-5 text-gray-400" />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="block w-full pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-green-500 focus:border-green-500 appearance-none bg-white"
            >
              <option value="all">All Farms</option>
              <option value="organic">Organic Only</option>
              <option value="local">Local Farms</option>
              <option value="sustainable">Sustainable</option>
            </select>
          </div>
        </div>

        {/* Farm Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredFarms.map((farm) => (
            <div key={farm.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group">
              {/* Farm Image */}
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={farm.image} 
                  alt={farm.cropType}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 right-4">
                  <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                    ₹{farm.tokenPrice}/token
                  </span>
                </div>
              </div>

              {/* Card Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-gray-900">{farm.cropType}</h3>
                  <span className="text-sm text-gray-500">{farm.farmerName}</span>
                </div>

                <p className="text-gray-600 mb-4 line-clamp-2">
                  {farm.description}
                </p>

                {/* Location and Harvest Date */}
                <div className="flex items-center text-sm text-gray-500 mb-4 space-x-4">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{farm.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{formatDate(farm.harvestDate)}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Funding Progress</span>
                    <span className="text-green-600 font-semibold">
                      {getProgressPercentage(farm.currentFunding, farm.fundingGoal).toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${getProgressPercentage(farm.currentFunding, farm.fundingGoal)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-sm mt-2 text-gray-600">
                    <span>{formatCurrency(farm.currentFunding)} raised</span>
                    <span>{formatCurrency(farm.fundingGoal)} goal</span>
                  </div>
                </div>

                {/* Support Button */}
                <button
                  onClick={() => onNavigate('token-purchase', farm)}
                  className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors group flex items-center justify-center"
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Support This Farm
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredFarms.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No farms found</h3>
            <p className="text-gray-600">
              Try adjusting your search terms or filters to find more farms.
            </p>
          </div>
        )}

        {/* CTA Section */}
        <div className="mt-16 bg-green-600 rounded-2xl p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Ready to Start Your Own Farm?</h2>
          <p className="text-green-100 mb-6">
            Join our community of farmers and start raising funds for your crops today.
          </p>
          <button
            onClick={() => onNavigate('login')}
            className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
          >
            Become a Farmer
          </button>
        </div>
      </div>
    </div>
  );
};

export default FarmsPage;