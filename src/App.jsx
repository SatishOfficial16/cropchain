import React, { useState } from 'react';
import { useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import LoginPage from './components/auth/LoginPage';
import SignupPage from './components/auth/SignupPage';
import ProfilePage from './components/ProfilePage';
import FarmsPage from './components/FarmsPage';
import TokenPurchasePage from './components/TokenPurchasePage';
import Dashboard from './components/Dashboard';
import AddFarmPage from './components/AddFarmPage';
import ContactPage from './components/ContactPage';
import CropMarketplace from './components/crops/CropMarketplace';
import CropDetailsPage from './components/crops/CropDetailsPage';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [selectedFarm, setSelectedFarm] = useState(null);
  const { currentUser, userRole, handleRedirectResult } = useAuth();

  // Handle Google OAuth redirect result
  useEffect(() => {
    const handleGoogleRedirect = async () => {
      try {
        const result = await handleRedirectResult();
        if (result && result.user) {
          // Small delay to ensure state is updated
          setTimeout(() => {
            // Redirect based on role
            if (result.role === 'farmer') {
              navigateTo('dashboard');
            } else {
              navigateTo('farms'); // marketplace
            }
          }, 100);
        }
      } catch (error) {
        console.error('Error handling redirect result:', error);
      }
    };

    handleGoogleRedirect();
  }, [handleRedirectResult]);

  // Sample data - in production this would come from MongoDB
  const [farms] = useState([
    {
      id: '1',
      farmerId: 'farmer1',
      farmerName: 'Green Valley Farms',
      cropType: 'Organic Tomatoes',
      description: 'Premium organic tomatoes grown with sustainable farming practices.',
      fundingGoal: 10000,
      currentFunding: 7500,
      image: 'https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
      harvestDate: '2024-08-15',
      tokenPrice: 25,
      location: 'California, USA'
    },
    {
      id: '2',
      farmerId: 'farmer2',
      farmerName: 'Sunrise Organic Farm',
      cropType: 'Fresh Lettuce',
      description: 'Crisp, fresh lettuce varieties perfect for salads and cooking.',
      fundingGoal: 5000,
      currentFunding: 3200,
      image: 'https://images.pexels.com/photos/1346187/pexels-photo-1346187.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
      harvestDate: '2024-07-20',
      tokenPrice: 15,
      location: 'Oregon, USA'
    },
    {
      id: '3',
      farmerId: 'farmer3',
      farmerName: 'Mountain View Orchards',
      cropType: 'Organic Apples',
      description: 'Sweet, crunchy apples grown in the mountain valleys.',
      fundingGoal: 15000,
      currentFunding: 12000,
      image: 'https://images.pexels.com/photos/209339/pexels-photo-209339.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop',
      harvestDate: '2024-09-30',
      tokenPrice: 30,
      location: 'Washington, USA'
    }
  ]);

  const navigateTo = (page, farm) => {
    setCurrentPage(page);
    if (farm) {
      setSelectedFarm(farm);
    }
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage onNavigate={navigateTo} />;
      case 'login':
        return <LoginPage onNavigate={navigateTo} />;
      case 'signup':
        return <SignupPage onNavigate={navigateTo} />;
      case 'farms':
        return <CropMarketplace onBuyCrop={(crop) => navigateTo('token-purchase', crop)} onNavigate={navigateTo} />;
      case 'token-purchase':
        return <TokenPurchasePage farm={selectedFarm} onNavigate={navigateTo} />;
      case 'dashboard':
        return <Dashboard onNavigate={navigateTo} />;
      case 'add-farm':
        return <AddFarmPage onNavigate={navigateTo} />;
      case 'contact':
        return <ContactPage onNavigate={navigateTo} />;
      case 'crop-details':
        return <CropDetailsPage crop={selectedFarm} onNavigate={navigateTo} />;
      default:
        return <LandingPage onNavigate={navigateTo} />;
    }
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-white">
        <Navbar currentPage={currentPage} onNavigate={navigateTo} />
        <main>
          {renderCurrentPage()}
        </main>
      </div>
    </AuthProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;