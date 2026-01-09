import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { MapPin, Clock, Package, Heart, MessageCircle, Loader2 } from "lucide-react";

export default function Browse() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("available");

  const { data: listings, isLoading } = trpc.foodListings.list.useQuery({
    category: selectedCategory || undefined,
    status: selectedStatus || undefined,
  });

  const claimMutation = trpc.foodListings.claim.useMutation();

  const handleClaim = async (listingId: number) => {
    try {
      await claimMutation.mutateAsync({ id: listingId });
      alert("Food item claimed successfully!");
    } catch (error) {
      alert("Failed to claim food item");
    }
  };

  const categories = [
    "vegetables",
    "fruits",
    "bakery",
    "dairy",
    "meat",
    "prepared_meals",
    "pantry",
    "other",
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg">Food Rescue</span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/my-listings">
              <Button variant="outline">My Listings</Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline" size="sm">
                <MessageCircle className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-bold mb-4">Search & Filter</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replace("_", " ").toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="available">Available</option>
                <option value="taken">Taken</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => {
                  setSelectedCategory("");
                  setSelectedStatus("available");
                }}
                variant="outline"
                className="w-full"
              >
                Reset Filters
              </Button>
            </div>
          </div>
        </div>

        {/* Listings */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing: any) => (
              <div
                key={listing.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
              >
                {listing.imageUrl && (
                  <img
                    src={listing.imageUrl}
                    alt={listing.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-900">{listing.title}</h3>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        listing.status === "available"
                          ? "bg-green-100 text-green-800"
                          : listing.status === "taken"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {listing.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-3">{listing.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Package className="w-4 h-4" />
                      <span>{listing.quantity}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <MapPin className="w-4 h-4" />
                      <span>{listing.pickupLocation}</span>
                    </div>
                    {listing.expiryDate && (
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Clock className="w-4 h-4" />
                        <span>
                          Expires:{" "}
                          {new Date(listing.expiryDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {listing.status === "available" && user?.id !== listing.userId && (
                    <Button
                      onClick={() => handleClaim(listing.id)}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      disabled={claimMutation.isPending}
                    >
                      {claimMutation.isPending ? "Claiming..." : "Claim This Food"}
                    </Button>
                  )}
                  {user?.id === listing.userId && (
                    <Link href={`/listing/${listing.id}`}>
                      <Button variant="outline" className="w-full">
                        Edit Listing
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No food items available at the moment.</p>
            <Link href="/create-listing">
              <Button className="bg-blue-600 hover:bg-blue-700">
                Post Your First Food Item
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
