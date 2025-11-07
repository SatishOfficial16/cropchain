import React, { useState } from 'react';
import { Upload, Calendar, DollarSign, MapPin, FileText, AlertCircle } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';

const CropUpload = ({ onSuccess }) => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    cropType: '',
    description: '',
    quantity: '',
    pricePerKg: '',
    location: '',
    harvestDate: '',
    image: null
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.cropType.trim()) {
      newErrors.cropType = 'Crop type is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = 'Valid quantity is required';
    }

    if (!formData.pricePerKg || formData.pricePerKg <= 0) {
      newErrors.pricePerKg = 'Valid price is required';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location is required';
    }

    if (!formData.harvestDate) {
      newErrors.harvestDate = 'Harvest date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // In production, upload to Firebase Storage
      setFormData({ ...formData, image: URL.createObjectURL(file) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Add crop to Firestore
      await addDoc(collection(db, 'crops'), {
        ...formData,
        farmerId: currentUser.uid,
        farmerName: currentUser.displayName,
        createdAt: new Date().toISOString(),
        status: 'available',
        totalQuantity: parseFloat(formData.quantity),
        remainingQuantity: parseFloat(formData.quantity),
        pricePerKg: parseFloat(formData.pricePerKg),
        // Add default image if none provided
        image: formData.image || 'https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=500&h=300&fit=crop'
      });

      // Reset form
      setFormData({
        cropType: '',
        description: '',
        quantity: '',
        pricePerKg: '',
        location: '',
        harvestDate: '',
        image: null
      });

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      setErrors({ submit: 'Failed to upload crop. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Upload New Crop</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Crop Image */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Crop Image
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors">
            {formData.image ? (
              <div className="relative">
                <img 
                  src={formData.image} 
                  alt="Crop preview" 
                  className="w-full h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, image: null })}
                  className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full hover:bg-red-700"
                >
                  ×
                </button>
              </div>
            ) : (
              <div>
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Upload a photo of your crop</p>
                <label className="bg-green-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-green-700 transition-colors">
                  Choose File
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                    className="hidden" 
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Crop Type */}
        <div>
          <label htmlFor="cropType" className="block text-sm font-medium text-gray-700">
            Crop Type
          </label>
          <input
            type="text"
            id="cropType"
            value={formData.cropType}
            onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
            placeholder="e.g., Organic Tomatoes, Fresh Lettuce"
          />
          {errors.cropType && <p className="text-red-600 text-sm mt-1">{errors.cropType}</p>}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <div className="mt-1 relative">
            <div className="absolute top-3 left-3 pointer-events-none">
              <FileText className="h-5 w-5 text-gray-400" />
            </div>
            <textarea
              id="description"
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="Describe your crop quality, farming practices, etc."
            />
          </div>
          {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description}</p>}
        </div>

        {/* Quantity and Price */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
              Quantity (kg)
            </label>
            <input
              type="number"
              id="quantity"
              min="1"
              step="0.1"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="100"
            />
            {errors.quantity && <p className="text-red-600 text-sm mt-1">{errors.quantity}</p>}
          </div>

          <div>
            <label htmlFor="pricePerKg" className="block text-sm font-medium text-gray-700">
              Price per kg (₹)
            </label>
            <div className="mt-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                id="pricePerKg"
                min="1"
                step="0.01"
                value={formData.pricePerKg}
                onChange={(e) => setFormData({ ...formData, pricePerKg: e.target.value })}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="50"
              />
            </div>
            {errors.pricePerKg && <p className="text-red-600 text-sm mt-1">{errors.pricePerKg}</p>}
          </div>
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700">
            Location
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MapPin className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
              placeholder="e.g., Mumbai, Maharashtra"
            />
          </div>
          {errors.location && <p className="text-red-600 text-sm mt-1">{errors.location}</p>}
        </div>

        {/* Harvest Date */}
        <div>
          <label htmlFor="harvestDate" className="block text-sm font-medium text-gray-700">
            Harvest Date
          </label>
          <div className="mt-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="date"
              id="harvestDate"
              value={formData.harvestDate}
              onChange={(e) => setFormData({ ...formData, harvestDate: e.target.value })}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
            />
          </div>
          {errors.harvestDate && <p className="text-red-600 text-sm mt-1">{errors.harvestDate}</p>}
        </div>

        {/* Error Display */}
        {errors.submit && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm flex items-center">
              <AlertCircle className="h-4 w-4 mr-2" />
              {errors.submit}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Uploading...' : 'Upload Crop'}
        </button>
      </form>
    </div>
  );
};

export default CropUpload;