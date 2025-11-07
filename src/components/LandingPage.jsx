import React from 'react';
import { Sprout, Users, TrendingUp, Star, ChevronRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const LandingPage = ({ onNavigate }) => {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section with Green Wave */}
      <section className="relative bg-gradient-to-br from-green-600 to-green-700 text-white overflow-hidden">
        <div className="absolute inset-0">
          <svg className="absolute bottom-0 left-0 w-full h-20" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,60 C300,120 600,0 900,60 C1050,90 1200,30 1200,60 L1200,120 L0,120 Z" fill="white" />
          </svg>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Grow Together,<br />
              <span className="text-green-200">Eat Together</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-green-100 max-w-3xl mx-auto">
              Connect directly with local farmers, support sustainable agriculture, and receive fresh produce 
              while helping communities thrive.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => onNavigate('farms')}
                className="bg-white text-green-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-green-50 transition-all transform hover:scale-105 shadow-lg"
              >
                Support Farms Now
              </button>
              {!currentUser && (
                <button
                  onClick={() => onNavigate('login')}
                  className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-green-600 transition-all"
                >
                  Join CropChain
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How CropChain Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Supporting sustainable farming has never been easier
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 group-hover:bg-green-200 transition-colors">
                <Sprout className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">1. Discover Farms</h3>
              <p className="text-gray-600">
                Browse local farms and their upcoming crops. Learn about their sustainable practices and farming methods.
              </p>
            </div>

            <div className="text-center group">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 group-hover:bg-green-200 transition-colors">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">2. Support Growth</h3>
              <p className="text-gray-600">
                Purchase support tokens to help farmers fund their crops. Your investment helps them buy seeds, equipment, and resources.
              </p>
            </div>

            <div className="text-center group">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6 group-hover:bg-green-200 transition-colors">
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">3. Reap Rewards</h3>
              <p className="text-gray-600">
                After harvest, receive fresh produce delivered to your door or earn profit shares from successful crops.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our Community Says
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 mb-4">
                "CropChain helped me fund my organic vegetable farm. The community support has been incredible!"
              </p>
              <div className="flex items-center">
                <img 
                  src="https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&fit=crop&crop=face" 
                  alt="Sarah Johnson" 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold">Sarah Johnson</p>
                  <p className="text-sm text-gray-500">Organic Farmer</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 mb-4">
                "I love supporting local farmers and getting fresh produce delivered to my home. It's a win-win!"
              </p>
              <div className="flex items-center">
                <img 
                  src="https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&fit=crop&crop=face" 
                  alt="Mike Chen" 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold">Mike Chen</p>
                  <p className="text-sm text-gray-500">Supporter</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-600 mb-4">
                "The transparency and direct connection with farmers makes me feel good about where my food comes from."
              </p>
              <div className="flex items-center">
                <img 
                  src="https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=64&h=64&fit=crop&crop=face" 
                  alt="Emma Davis" 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <p className="font-semibold">Emma Davis</p>
                  <p className="text-sm text-gray-500">Community Supporter</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">How do support tokens work?</h3>
              <p className="text-gray-600">
                Support tokens represent your investment in a specific crop. When you purchase tokens, you're helping farmers 
                fund their growing season. After harvest, you receive either fresh produce or profit shares based on the farm's success.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">What happens if a crop fails?</h3>
              <p className="text-gray-600">
                While farming always carries some risk, our farmers are experienced and use sustainable practices. 
                In rare cases of crop failure, we work with farmers to provide partial refunds or alternative arrangements.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">How is produce delivered?</h3>
              <p className="text-gray-600">
                Fresh produce is delivered directly from the farm to your door through our network of local delivery partners. 
                You'll receive notifications about harvest timing and delivery schedules.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!currentUser && (
        <section className="py-20 bg-green-600 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Grow Together?
            </h2>
            <p className="text-xl mb-8 text-green-100">
              Join thousands of supporters helping local farmers thrive while enjoying the freshest produce.
            </p>
            <button
              onClick={() => onNavigate('login')}
              className="bg-white text-green-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-green-50 transition-all transform hover:scale-105 shadow-lg inline-flex items-center"
            >
              Get Started Today
              <ChevronRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};

export default LandingPage;