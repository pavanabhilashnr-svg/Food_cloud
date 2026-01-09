import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Plus, Loader2, MapPin, Package, Clock } from "lucide-react";

export default function MyListings() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: listings, isLoading } = trpc.foodListings.myListings.useQuery();
  const updateMutation = trpc.foodListings.update.useMutation();

  const handleStatusChange = async (listingId: number, newStatus: string) => {
    try {
      await updateMutation.mutateAsync({
        id: listingId,
        status: newStatus as any,
      });
      alert("Listing updated successfully!");
    } catch (error) {
      alert("Failed to update listing");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Please sign in to view your listings.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setLocation("/browse")}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold">My Food Listings</h1>
          </div>
          <Link href="/create-listing">
            <Button className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Post New Item
            </Button>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : listings && listings.length > 0 ? (
          <div className="space-y-4">
            {listings.map((listing: any) => (
              <div
                key={listing.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {listing.title}
                    </h3>
                    <p className="text-gray-600 mb-3">{listing.description}</p>

                    <div className="grid md:grid-cols-3 gap-4 mb-4">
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
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold flex-shrink-0 ml-4 ${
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

                <div className="flex gap-2">
                  <Link href={`/listing/${listing.id}`}>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </Link>

                  {listing.status === "available" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(listing.id, "unavailable")}
                      disabled={updateMutation.isPending}
                    >
                      Mark Unavailable
                    </Button>
                  )}

                  {listing.status !== "taken" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange(listing.id, "taken")}
                      disabled={updateMutation.isPending}
                    >
                      Mark as Taken
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600 mb-4">You haven't posted any food items yet.</p>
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
