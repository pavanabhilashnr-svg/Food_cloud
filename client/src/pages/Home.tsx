import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Heart, MapPin, Users, TrendingUp, ChevronRight } from "lucide-react";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const loginUrl = getLoginUrl();

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">Food Rescue</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 text-sm">
              How It Works
            </a>
            <a href="#features" className="text-gray-600 hover:text-gray-900 text-sm">
              Features
            </a>
            <a href="#impact" className="text-gray-600 hover:text-gray-900 text-sm">
              Impact
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link href="/browse">
                <Button variant="default" className="bg-blue-600 hover:bg-blue-700">
                  Browse Food
                </Button>
              </Link>
            ) : (
              <a href={loginUrl}>
                <Button variant="default" className="bg-blue-600 hover:bg-blue-700">
                  Sign In to Get Started
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Connecting Food Donors with Recipients
          </h1>
          <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
            Reduce food waste and help those in need. Join our platform to share or receive food donations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Link href="/browse">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                    Browse Available Food
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link href="/create-listing">
                  <Button size="lg" variant="outline" className="px-8">
                    Post Food Item
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <a href={loginUrl}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8">
                    Sign In to Get Started
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* For Donors */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-lg border border-blue-200">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">For Donors</h3>
              <p className="text-gray-700">
                Post your available food with details like quantity, type, and pickup time. Help reduce food waste while supporting your community.
              </p>
            </div>

            {/* For Recipients */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-lg border border-green-200">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">For Recipients</h3>
              <p className="text-gray-700">
                Browse available food listings and accept pickups that match your needs. Get food delivered to your location.
              </p>
            </div>

            {/* Track Impact */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-lg border border-purple-200">
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Track Impact</h3>
              <p className="text-gray-700">
                Monitor your donations and see the positive impact you are making. View statistics on food saved and lives helped.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">Powerful Features</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <MapPin className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg mb-2 text-gray-900">Location-Based Search</h3>
                <p className="text-gray-700">Find food items near you using Google Maps integration. Filter by distance and location.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Heart className="w-6 h-6 text-red-500 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg mb-2 text-gray-900">Real-Time Notifications</h3>
                <p className="text-gray-700">Get instant alerts about new food listings and pickup confirmations.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Users className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg mb-2 text-gray-900">AI-Powered Chatbot</h3>
                <p className="text-gray-700">Get instant help from our Google Gemini-powered assistant for food rescue inquiries.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <TrendingUp className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg mb-2 text-gray-900">Advanced Filters</h3>
                <p className="text-gray-700">Search by category, dietary restrictions, quantity, and pickup time.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section id="impact" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-900">Our Impact</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold text-blue-600 mb-2">10K+</div>
              <p className="text-gray-700">Food Items Rescued</p>
            </div>
            <div>
              <div className="text-5xl font-bold text-green-600 mb-2">5K+</div>
              <p className="text-gray-700">Lives Helped</p>
            </div>
            <div>
              <div className="text-5xl font-bold text-purple-600 mb-2">50T+</div>
              <p className="text-gray-700">Food Waste Prevented</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Make a Difference?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of people working together to reduce food waste and support their communities.
          </p>
          {!isAuthenticated && (
            <a href={loginUrl}>
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8">
                Get Started Today
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-white">Food Rescue</span>
              </div>
              <p className="text-sm">Connecting donors with recipients to reduce food waste.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Features</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacy</a></li>
                <li><a href="#" className="hover:text-white">Terms</a></li>
                <li><a href="#" className="hover:text-white">Cookies</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 Food Rescue Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
