import React, { useState } from 'react';
import { ArrowLeft, CreditCard, Wallet, Shield, TrendingUp, Calendar, MapPin } from 'lucide-react';
import { collection, addDoc, doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';

const TokenPurchasePage = ({ farm, onNavigate }) => {
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  if (!farm) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Farm not found</h2>
          <button
            onClick={() => onNavigate('farms')}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            Browse Farms
          </button>
        </div>
      </div>
    );
  }

  const totalAmount = quantity * farm.tokenPrice;
  const estimatedProduce = quantity * 2; // Assume 2 kg per token
  // Ensure tokenPrice is a valid number
  const tokenPrice = Number(farm.tokenPrice) || Number(farm.pricePerKg) || 50;
  const safeQuantity = Math.max(1, Number(quantity) || 1);
  const safeTotalAmount = safeQuantity * tokenPrice;
  const safeEstimatedProduce = safeQuantity * 2;

  // Safe conversions for funding progress
  const fundingGoal = Number(farm.fundingGoal) || 1;
  const currentFunding = Number(farm.currentFunding) || 0;
  const fundingProgress = Math.min((currentFunding / fundingGoal) * 100, 100);

  const handlePurchase = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      alert('Please log in to make a purchase');
      return;
    }
    
    setLoading(true);
    
    try {
      // Create order in Firestore
      const orderData = {
        buyerId: currentUser.uid,
        buyerName: currentUser.displayName || 'Unknown Buyer',
        farmerId: farm.farmerId,
        farmerName: farm.farmerName,
        cropId: farm.id || farm.cropId,
        cropType: farm.cropType,
        quantity: safeQuantity,
        pricePerKg: tokenPrice,
        totalAmount: safeTotalAmount,
        paymentMethod: paymentMethod,
        status: 'completed',
        createdAt: new Date().toISOString()
      };
      
      // Add order to orders collection
      await addDoc(collection(db, 'orders'), orderData);
      
      // Update crop remaining quantity
      const cropRef = doc(db, 'crops', farm.id || farm.cropId);
      await updateDoc(cropRef, {
        remainingQuantity: increment(-safeQuantity)
      });
      
      alert(`Successfully purchased ${safeQuantity}kg of ${farm.cropType} for ${formatCurrency(safeTotalAmount)}!`);
      onNavigate('dashboard');
      
    } catch (error) {
      console.error('Error processing purchase:', error);
      alert('Error processing purchase. Please try again.');
    } finally {
      setLoading(false);
    }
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => onNavigate('farms')}
          className="flex items-center text-green-600 hover:text-green-700 mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Farms
        </button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Farm Details */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="relative h-64">
              <img 
                src={farm.image} 
                alt={farm.cropType}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4">
                <span className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                  ₹{tokenPrice}/token
                </span>
              </div>
            </div>

            <div className="p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{farm.cropType}</h1>
              <p className="text-lg text-gray-600 mb-4">{farm.farmerName}</p>
              
              <p className="text-gray-700 mb-6">{farm.description}</p>

              <div className="space-y-3 mb-6">
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-5 w-5 mr-2" />
                  <span>{farm.location}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-5 w-5 mr-2" />
                  <span>Harvest: {formatDate(farm.harvestDate)}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Funding Progress</span>
                  <span className="text-green-600 font-semibold">
                    {fundingProgress.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: `${fundingProgress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-sm mt-2 text-gray-600">
                  <span>{formatCurrency(currentFunding)} raised</span>
                  <span>{formatCurrency(fundingGoal)} goal</span>
                </div>
              </div>

              {/* Benefits */}
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-2">Your Support Helps:</h3>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Fund seeds and farming equipment</li>
                  <li>• Support sustainable farming practices</li>
                  <li>• Ensure fair wages for farm workers</li>
                  <li>• Deliver fresh produce to your community</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Purchase Form */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Support This Farm</h2>

            <form onSubmit={handlePurchase} className="space-y-6">
              {/* Quantity Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Support Tokens
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, safeQuantity - 1))}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={safeQuantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 text-center py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(safeQuantity + 1)}
                    className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Purchase Summary */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex justify-between">
                  <span>Token Price:</span>
                  <span>{formatCurrency(tokenPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Quantity:</span>
                  <span>{safeQuantity} token(s)</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Produce:</span>
                  <span>~{safeEstimatedProduce} kg</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total:</span>
                  <span>{formatCurrency(safeTotalAmount)}</span>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Payment Method
                </label>
                <div className="space-y-2">
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3"
                    />
                    <CreditCard className="h-5 w-5 mr-2 text-gray-600" />
                    <span>Credit/Debit Card</span>
                  </label>
                  <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="payment"
                      value="wallet"
                      checked={paymentMethod === 'wallet'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3"
                    />
                    <Wallet className="h-5 w-5 mr-2 text-gray-600" />
                    <span>Digital Wallet</span>
                  </label>
                </div>
              </div>

              {/* Security Notice */}
              <div className="flex items-start space-x-2 p-3 bg-blue-50 rounded-lg">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium">Secure Transaction</p>
                  <p>Your payment is protected by bank-level encryption and our money-back guarantee.</p>
                </div>
              </div>

              {/* Purchase Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <TrendingUp className="h-5 w-5 mr-2" />
                {loading ? 'Processing...' : `Support Farm - ${formatCurrency(safeTotalAmount)}`}
              </button>
            </form>

            {/* What Happens Next */}
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">What happens next?</h3>
              <ol className="text-sm text-green-700 space-y-1">
                <li>1. Your tokens are secured in your account</li>
                <li>2. Farmer receives funding to grow crops</li>
                <li>3. You'll get updates on crop progress</li>
                <li>4. Receive fresh produce after harvest</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenPurchasePage;