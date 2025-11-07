import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  Upload, 
  Sprout, 
  Sun, 
  Droplets, 
  Scissors, 
  Package, 
  Truck, 
  CheckCircle,
  AlertCircle 
} from 'lucide-react';

const FarmUpdateForm = ({ crop, onClose, onSuccess }) => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    stage: '',
    description: '',
    images: []
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const stageOptions = [
    { value: 'planted', label: 'Seeds Planted', icon: <Sprout className="w-5 h-5" />, color: 'text-green-600' },
    { value: 'watered', label: 'Watered', icon: <Droplets className="w-5 h-5" />, color: 'text-blue-600' },
    { value: 'growing', label: 'Growing', icon: <Sun className="w-5 h-5" />, color: 'text-yellow-600' },
    { value: 'harvested', label: 'Harvested', icon: <Scissors className="w-5 h-5" />, color: 'text-orange-600' },
    { value: 'packaged', label: 'Packaged', icon: <Package className="w-5 h-5" />, color: 'text-purple-600' },
    { value: 'shipped', label: 'Shipped', icon: <Truck className="w-5 h-5" />, color: 'text-indigo-600' },
    { value: 'delivered', label: 'Delivered', icon: <CheckCircle className="w-5 h-5" />, color: 'text-green-600' }
  ];

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    // In production, upload to Firebase Storage or similar service
    const imageUrls = files.map(file => URL.createObjectURL(file));
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...imageUrls]
    }));
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.stage) {
      setMessage('Please select a stage');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const updateData = {
        cropId: crop.id,
        farmerId: currentUser.uid,
        farmerName: currentUser.displayName || currentUser.email,
        stage: formData.stage,
        description: formData.description,
        images: formData.images,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'farmUpdates'), updateData);
      
      setMessage('Update posted successfully!');
      setFormData({ stage: '', description: '', images: [] });
      
      if (onSuccess) {
        onSuccess();
      }
      
      setTimeout(() => {
        if (onClose) {
          onClose();
        }
      }, 2000);
      
    } catch (error) {
      console.error('Error posting update:', error);
      setMessage('Error posting update. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Post Farm Update</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center"
            >
              ×
            </button>
          </div>

          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-900">{crop.cropType}</h3>
            <p className="text-gray-600">{crop.location}</p>
          </div>

          {message && (
            <div className={`p-4 rounded-lg mb-6 ${
              message.includes('successfully') 
                ? 'bg-green-50 text-green-700 border border-green-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              <div className="flex items-center">
                {message.includes('successfully') ? (
                  <CheckCircle className="w-5 h-5 mr-2" />
                ) : (
                  <AlertCircle className="w-5 h-5 mr-2" />
                )}
                {message}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Stage Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Current Stage *
              </label>
              <div className="grid grid-cols-2 gap-3">
                {stageOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, stage: option.value })}
                    className={`p-3 border-2 rounded-lg text-left transition-all ${
                      formData.stage === option.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className={option.color}>{option.icon}</span>
                      <span className="font-medium">{option.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Share details about this stage, any challenges, or progress made..."
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Photos (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition-colors">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 mb-2">Upload photos of your farm progress</p>
                <label className="bg-green-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-green-700 transition-colors">
                  Choose Files
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple
                    onChange={handleImageUpload} 
                    className="hidden" 
                  />
                </label>
              </div>

              {/* Image Preview */}
              {formData.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !formData.stage}
                className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Posting...' : 'Post Update'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FarmUpdateForm;