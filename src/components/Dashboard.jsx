import React, { useState } from 'react';
import { Plus, TrendingUp, Calendar, Package, Settings, LogOut, Sprout, Users, DollarSign, CreditCard as Edit } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import FarmUpdateForm from './FarmUpdateForm';

const Dashboard = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [message, setMessage] = useState('');
  const [userCrops, setUserCrops] = useState([]);
  const [userOrders, setUserOrders] = useState([]);
  const [supportedFarms, setSupportedFarms] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalEarnings: 0,
    totalInvestment: 0,
    supportersCount: 0,
    supportedFarmsCount: 0,
    expectedHarvest: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const { currentUser, userRole, logout } = useAuth();

  // Load user's data from Firestore in real-time
  React.useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const unsubscribeFunctions = [];

    if (userRole === 'farmer') {
      // Set up real-time listener for farmer's crops
      const q = query(
        collection(db, 'crops'),
        where('farmerId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );

      console.log('Setting up real-time listener for farmer crops and orders...');
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const crops = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setUserCrops(crops);
        
        // Calculate farmer stats
        const totalEarnings = crops.reduce((sum, crop) => {
          const soldQuantity = crop.totalQuantity - crop.remainingQuantity;
          return sum + (soldQuantity * crop.pricePerKg);
        }, 0);
        
        setDashboardStats(prev => ({
          ...prev,
          totalEarnings
        }));
      }, (error) => {
        console.error('Error loading farmer crops:', error);
      });

      unsubscribeFunctions.push(unsubscribe);

      // Load orders for farmer's crops to get supporters count
      const loadFarmerOrders = async () => {
        try {
          const ordersQuery = query(
            collection(db, 'orders'),
            where('farmerId', '==', currentUser.uid)
          );
          
          const ordersSnapshot = await getDocs(ordersQuery);
          const orders = ordersSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          setUserOrders(orders);
          
          // Calculate unique supporters
          const uniqueSupporters = new Set(orders.map(order => order.buyerId));
          
          setDashboardStats(prev => ({
            ...prev,
            supportersCount: uniqueSupporters.size
          }));
          
          // Generate recent activity for farmer
          const recentOrders = orders
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 3);
          
          const activities = recentOrders.map(order => ({
            id: order.id,
            message: `New order: ${order.quantity}kg of ${order.cropType}`,
            time: getTimeAgo(order.createdAt),
            type: 'order'
          }));
          
          setRecentActivity(activities);
          
        } catch (error) {
          console.error('Error loading farmer orders:', error);
        }
      };
      
      loadFarmerOrders();
      
    } else {
      // Consumer: Load their orders and supported farms
      const ordersQuery = query(
        collection(db, 'orders'),
        where('buyerId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      const unsubscribeOrders = onSnapshot(ordersQuery, async (querySnapshot) => {
        const orders = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setUserOrders(orders);
        
        // Calculate consumer stats
        const totalInvestment = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const expectedHarvest = orders.reduce((sum, order) => sum + order.quantity, 0);
        
        // Get unique supported farms
        const uniqueFarmIds = [...new Set(orders.map(order => order.farmerId))];
        
        setDashboardStats(prev => ({
          ...prev,
          totalInvestment,
          expectedHarvest,
          supportedFarmsCount: uniqueFarmIds.length
        }));
        
        // Load supported farms details
        if (uniqueFarmIds.length > 0) {
          const cropsQuery = query(
            collection(db, 'crops'),
            where('farmerId', 'in', uniqueFarmIds.slice(0, 10)) // Firestore 'in' limit is 10
          );
          
          const cropsSnapshot = await getDocs(cropsQuery);
          const supportedCrops = cropsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          setSupportedFarms(supportedCrops);
        }
        
        // Generate recent activity for consumer
        const activities = orders.slice(0, 3).map(order => ({
          id: order.id,
          message: `Purchased ${order.quantity}kg of ${order.cropType}`,
          time: getTimeAgo(order.createdAt),
          type: 'purchase'
        }));
        
        setRecentActivity(activities);
        
      }, (error) => {
        console.error('Error loading consumer orders:', error);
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
  }, [currentUser, userRole]);

  // Helper function to calculate time ago
  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  const handleLogout = async () => {
    try {
      await logout();
      onNavigate('landing');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handlePostUpdate = (crop) => {
    console.log('Opening update form for crop:', crop);
    setSelectedCrop(crop);
    setShowUpdateForm(true);
  };

  const handleUpdateSuccess = () => {
    setMessage('Farm update posted successfully!');
    setShowUpdateForm(false);
    setSelectedCrop(null);
    setTimeout(() => setMessage(''), 3000);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in</h2>
          <button
            onClick={() => onNavigate('login')}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Login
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
      year: 'numeric'
    });
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {userRole === 'farmer' ? (
          <>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Farms</p>
                  <p className="text-2xl font-bold text-gray-900">{userCrops.length}</p>
                </div>
                <Sprout className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Earnings</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(dashboardStats.totalEarnings)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Supporters</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.supportersCount}</p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Supported Farms</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.supportedFarmsCount}</p>
                </div>
                <Sprout className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Investment</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(dashboardStats.totalInvestment)}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Expected Harvest</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.expectedHarvest} kg</p>
                </div>
                <Package className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </>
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

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {userRole === 'farmer' ? (
            recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.message}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent activity</p>
            )
          ) : (
            recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.message}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent activity</p>
            )
          )}
        </div>
      </div>
    </div>
  );

  const renderFarms = () => (
    <div className="space-y-6">
      {userRole === 'farmer' ? (
        <>
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900">My Farms</h3>
            <button
              onClick={() => onNavigate('add-farm')}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Crop
            </button>
          </div>
          
          {userCrops.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {userCrops.map((farm) => (
                <div key={farm.id || farm.cropId} className="bg-white rounded-xl shadow-md overflow-hidden">
                  <img src={farm.image} alt={farm.cropType} className="w-full h-32 object-cover" />
                  <div className="p-4">
                    <h4 className="font-semibold text-gray-900">{farm.cropType}</h4>
                    <p className="text-sm text-gray-600 mb-2">{farm.description}</p>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Available: {farm.remainingQuantity} kg</span>
                      <span>Price: {formatCurrency(farm.pricePerKg)}/kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Status: <span className="text-green-600 capitalize">{farm.status}</span></span>
                      <span>Total: {farm.totalQuantity} kg</span>
                    </div>
                    <div className="mt-3 flex space-x-2">
                      <button
                        onClick={() => handlePostUpdate(farm)}
                        className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Post Update
                      </button>
                      <button
                        onClick={() => onNavigate('crop-details', farm)}
                        className="flex-1 bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl shadow-md">
              <Sprout className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No farms yet</h3>
              <p className="text-gray-600 mb-4">Start by adding your first farm to raise funds for your crops.</p>
              <button
                onClick={() => onNavigate('add-farm')}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                Add Your First Farm
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <h3 className="text-lg font-semibold text-gray-900">Supported Farms</h3>
          {supportedFarms.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {supportedFarms.map((farm) => (
                <div key={farm.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                  <img src={farm.image} alt={farm.cropType} className="w-full h-32 object-cover" />
                  <div className="p-4">
                    <h4 className="font-semibold text-gray-900">{farm.cropType}</h4>
                    <p className="text-sm text-gray-600 mb-2">{farm.farmerName}</p>
                    <div className="flex justify-between text-sm">
                      <span>Your orders: {userOrders.filter(order => order.farmerId === farm.farmerId).length}</span>
                      <span>Harvest: {formatDate(farm.harvestDate)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl shadow-md">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No supported farms yet</h3>
              <p className="text-gray-600 mb-4">Start supporting local farmers and receive fresh produce.</p>
              <button
                onClick={() => onNavigate('farms')}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
              >
                Browse Farms
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {currentUser.displayName || 'User'}!
              </h1>
              <p className="text-gray-600">
                {userRole === 'farmer' ? 'Manage your farms and track your progress' : 'Track your investments and upcoming harvests'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-green-600 transition-colors"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {message && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 font-medium">{message}</p>
          </div>
        )}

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

        {/* Navigation Tabs */}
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
              onClick={() => setActiveTab('farms')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'farms'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {userRole === 'farmer' ? 'My Farms' : 'Supported Farms'}
            </button>
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'farms' && renderFarms()}
      </div>
    </div>
  );
};

export default Dashboard;