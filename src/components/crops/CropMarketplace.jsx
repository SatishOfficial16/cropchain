import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { MapPin, Calendar, Package, DollarSign, User, ShoppingCart } from 'lucide-react';
import FarmUpdateForm from '../FarmUpdateForm';

const CropMarketplace = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);

  useEffect(() => {
    const cropsRef = collection(db, 'crops');
    let q = query(
      cropsRef,
      where('status', '==', 'available'),
      where('remainingQuantity', '>', 0),
      orderBy('createdAt', 'desc')
    );

    if (filter === 'my-crops' && currentUser) {
      q = query(
        cropsRef,
        where('farmerId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cropsData = [];
      snapshot.forEach((doc) => {
        cropsData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      console.log(`Loaded ${cropsData.length} crops from Firebase`);
      setCrops(cropsData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching crops:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [filter, currentUser]);

  const handleViewDetails = (crop) => {
    onNavigate('crop-details', crop);
  };

  const handlePostUpdate = (crop) => {
    setSelectedCrop(crop);
    setShowUpdateForm(true);
  };

  const handleUpdateSuccess = () => {
    setShowUpdateForm(false);
    setSelectedCrop(null);
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading crops...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {filter === 'my-crops' ? 'My Crops' : 'Crop Marketplace'}
          </h1>
          
          {currentUser && (
            <div className="flex space-x-4 mb-6">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'all'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                All Crops
              </button>
              <button
                onClick={() => setFilter('my-crops')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === 'my-crops'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                My Crops
              </button>
            </div>
          )}
        </div>

        {crops.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {filter === 'my-crops' ? 'No crops added yet' : 'No crops available'}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'my-crops' 
                ? 'Start by adding your first crop to the marketplace'
                : 'Check back later for fresh produce from local farmers'
              }
            </p>
            {filter === 'my-crops' && (
              <button
                onClick={() => window.location.href = '/add-farm'}
                className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Add Your First Crop
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {crops.map((crop) => (
              <div key={crop.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="relative h-48">
                  <img
                    src={crop.image || 'https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg'}
                    alt={crop.cropType}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                      Available
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{crop.cropType}</h3>
                  
                  {crop.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{crop.description}</p>
                  )}
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="w-4 h-4 mr-2" />
                      {crop.farmerName}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      {crop.location}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <Package className="w-4 h-4 mr-2" />
                      {crop.remainingQuantity} kg available
                    </div>
                    
                    {crop.harvestDate && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        Harvested: {new Date(crop.harvestDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <DollarSign className="w-5 h-5 text-green-600 mr-1" />
                      <span className="text-2xl font-bold text-green-600">₹{crop.pricePerKg}</span>
                      <span className="text-gray-500 ml-1">/kg</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <button
                      onClick={() => handleViewDetails(crop)}
                      className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center"
                    >
                      View Details
                    </button>
                    
                    {filter !== 'my-crops' && currentUser && crop.farmerId !== currentUser.uid && crop.remainingQuantity > 0 && (
                      <button
                        onClick={() => onNavigate('token-purchase', crop)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center"
                      >
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Buy Now
                      </button>
                    )}
                    
                    {currentUser && crop.farmerId === currentUser.uid && (
                      <button
                        onClick={() => handlePostUpdate(crop)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center"
                      >
                        Post Update
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Farm Update Modal */}
      {showUpdateForm && selectedCrop && (
        <FarmUpdateForm
          crop={selectedCrop}
          onClose={() => {
            setShowUpdateForm(false);
            setSelectedCrop(null);
          }}
          onSuccess={handleUpdateSuccess}
        />
      )}
    </div>
  );
};

export default CropMarketplace;