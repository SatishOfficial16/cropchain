import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../config/firebase';
import { doc, collection, query, where, orderBy, onSnapshot, getDoc } from 'firebase/firestore';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Package, 
  DollarSign, 
  User, 
  ShoppingCart,
  Clock,
  CheckCircle,
  AlertCircle,
  Truck,
  Sprout,
  Sun,
  Droplets,
  Scissors
} from 'lucide-react';

const CropDetailsPage = ({ crop, onNavigate }) => {
  const { currentUser } = useAuth();
  const [farmUpdates, setFarmUpdates] = useState([]);
  const [userOrders, setUserOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!crop) return;

    const unsubscribeFunctions = [];

    // Load farm updates/progress
    const updatesQuery = query(
      collection(db, 'farmUpdates'),
      where('cropId', '==', crop.id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeUpdates = onSnapshot(updatesQuery, (snapshot) => {
      const updates = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setFarmUpdates(updates);
    });

    unsubscribeFunctions.push(unsubscribeUpdates);

    // Load user's orders for this crop (if logged in)
    if (currentUser) {
      const ordersQuery = query(
        collection(db, 'orders'),
        where('cropId', '==', crop.id),
        where('buyerId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
        const orders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setUserOrders(orders);
      });

      unsubscribeFunctions.push(unsubscribeOrders);
    }

    setLoading(false);

    return () => {
      unsubscribeFunctions.forEach(unsubscribe => {
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      });
    };
  }, [crop, currentUser]);

  if (!crop) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Crop not found</h2>
          <button
            onClick={() => onNavigate('farms')}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Browse Crops
          </button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStageIcon = (stage) => {
    const icons = {
      'planted': <Sprout className="w-5 h-5" />,
      'watered': <Droplets className="w-5 h-5" />,
      'growing': <Sun className="w-5 h-5" />,
      'harvested': <Scissors className="w-5 h-5" />,
      'packaged': <Package className="w-5 h-5" />,
      'shipped': <Truck className="w-5 h-5" />,
      'delivered': <CheckCircle className="w-5 h-5" />
    };
    return icons[stage] || <Clock className="w-5 h-5" />;
  };

  const getStageColor = (stage) => {
    const colors = {
      'planted': 'text-green-600 bg-green-100',
      'watered': 'text-blue-600 bg-blue-100',
      'growing': 'text-yellow-600 bg-yellow-100',
      'harvested': 'text-orange-600 bg-orange-100',
      'packaged': 'text-purple-600 bg-purple-100',
      'shipped': 'text-indigo-600 bg-indigo-100',
      'delivered': 'text-green-600 bg-green-100'
    };
    return colors[stage] || 'text-gray-600 bg-gray-100';
  };

  const hasUserInvested = userOrders.length > 0;
  const totalInvested = userOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Crop Image and Basic Info */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="relative h-64">
          <img
            src={crop.image || 'https://images.pexels.com/photos/1300972/pexels-photo-1300972.jpeg'}
            alt={crop.cropType}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4">
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              Available
            </span>
          </div>
        </div>
        
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{crop.cropType}</h1>
          
          <div className="flex items-center text-gray-600 mb-4">
            <User className="w-5 h-5 mr-2" />
            <span className="text-lg">{crop.farmerName}</span>
          </div>
          
          {crop.description && (
            <p className="text-gray-700 mb-6">{crop.description}</p>
          )}
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 mx-auto mb-1 text-gray-600" />
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-semibold">{crop.location}</p>
            </div>
            
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <Package className="w-5 h-5 mx-auto mb-1 text-gray-600" />
              <p className="text-sm text-gray-600">Available</p>
              <p className="font-semibold">{crop.remainingQuantity} kg</p>
            </div>
            
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <DollarSign className="w-5 h-5 mx-auto mb-1 text-gray-600" />
              <p className="text-sm text-gray-600">Price</p>
              <p className="font-semibold">{formatCurrency(crop.pricePerKg)}/kg</p>
            </div>
            
            {crop.harvestDate && (
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <Calendar className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                <p className="text-sm text-gray-600">Harvest</p>
                <p className="font-semibold">{new Date(crop.harvestDate).toLocaleDateString()}</p>
              </div>
            )}
          </div>

          {/* User Investment Status */}
          {hasUserInvested && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <div className="flex items-center mb-2">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                <h3 className="font-semibold text-green-800">You're Supporting This Farm!</h3>
              </div>
              <p className="text-green-700">
                Total Investment: {formatCurrency(totalInvested)} • {userOrders.length} order(s)
              </p>
            </div>
          )}

          {/* Purchase Button */}
          {currentUser && crop.farmerId !== currentUser.uid && crop.remainingQuantity > 0 && (
            <button
              onClick={() => onNavigate('token-purchase', crop)}
              className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {hasUserInvested ? 'Buy More' : 'Support This Farm'}
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="space-y-6">
      {/* Progress Timeline */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Farm Progress Timeline</h3>
        
        {farmUpdates.length > 0 ? (
          <div className="space-y-4">
            {farmUpdates.map((update, index) => (
              <div key={update.id} className="flex items-start space-x-4 relative">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getStageColor(update.stage)}`}>
                  {getStageIcon(update.stage)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-semibold text-gray-900 capitalize">
                      {update.stage.replace('_', ' ')}
                    </h4>
                    <span className="text-sm text-gray-500">
                      {formatDate(update.createdAt)}
                    </span>
                  </div>
                  {update.description && (
                    <p className="text-gray-600 mt-1">{update.description}</p>
                  )}
                  {update.images && update.images.length > 0 && (
                    <div className="flex space-x-2 mt-3">
                      {update.images.map((image, imgIndex) => (
                        <img
                          key={imgIndex}
                          src={image}
                          alt={`Update ${imgIndex + 1}`}
                          className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80"
                          onClick={() => window.open(image, '_blank')}
                        />
                      ))}
                    </div>
                  )}
                </div>
                {index < farmUpdates.length - 1 && (
                  <div className="absolute left-5 top-12 w-0.5 h-16 bg-gray-200"></div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Updates Yet</h4>
            <p className="text-gray-600">
              The farmer hasn't posted any progress updates yet. Check back soon!
            </p>
          </div>
        )}
      </div>

      {/* Expected Timeline */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Expected Timeline</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <Sprout className="w-5 h-5 text-green-600 mr-3" />
              <span>Seeds Planted</span>
            </div>
            <span className="text-sm text-gray-500">Week 1</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <Sun className="w-5 h-5 text-yellow-600 mr-3" />
              <span>Growing Phase</span>
            </div>
            <span className="text-sm text-gray-500">Week 2-8</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <Scissors className="w-5 h-5 text-orange-600 mr-3" />
              <span>Harvest Ready</span>
            </div>
            <span className="text-sm text-gray-500">Week 9-10</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <Truck className="w-5 h-5 text-indigo-600 mr-3" />
              <span>Delivery</span>
            </div>
            <span className="text-sm text-gray-500">Week 11</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderOrders = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Your Orders</h3>
        
        {userOrders.length > 0 ? (
          <div className="space-y-4">
            {userOrders.map((order) => (
              <div key={order.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">
                    Order #{order.id.slice(-6)}
                  </h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    order.status === 'completed' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Quantity:</span>
                    <span className="ml-2 font-medium">{order.quantity} kg</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Amount:</span>
                    <span className="ml-2 font-medium">{formatCurrency(order.totalAmount)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Date:</span>
                    <span className="ml-2 font-medium">{formatDate(order.createdAt)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Payment:</span>
                    <span className="ml-2 font-medium capitalize">{order.paymentMethod}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No Orders Yet</h4>
            <p className="text-gray-600 mb-4">
              You haven't supported this farm yet. Be the first to help them grow!
            </p>
            <button
              onClick={() => onNavigate('token-purchase', crop)}
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Support This Farm
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={() => onNavigate('farms')}
          className="flex items-center text-green-600 hover:text-green-700 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Marketplace
        </button>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'progress'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Farm Progress
            </button>
            {currentUser && (
              <button
                onClick={() => setActiveTab('orders')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'orders'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Your Orders {userOrders.length > 0 && `(${userOrders.length})`}
              </button>
            )}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'progress' && renderProgress()}
        {activeTab === 'orders' && renderOrders()}
      </div>
    </div>
  );
};

export default CropDetailsPage;