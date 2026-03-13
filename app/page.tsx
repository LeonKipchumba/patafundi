'use client';

import { useCallback, useMemo, useState, useEffect } from 'react';
import Map from '../components/Map';
import { supabase } from '../lib/supabase';
import { ServiceRequest } from '../lib/types';
// import { RequestAcceptContext } from '../lib/context';

export default function Home() {
  const center = useMemo(() => ({ lat: -1.2864, lng: 36.8172 }), []); // Nairobi coordinates as example
  const [requests, setRequests] = useState<ServiceRequest[]>([
    {
      id: '1',
      user_id: 'user1',
      description: 'Plumbing repair needed',
      category: 'plumbing',
      location: { lat: -1.2864, lng: 36.8172 },
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  const [fundiCategory, setFundiCategory] = useState('all');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          setUserLocation(center); // fallback
        }
      );
    } else {
      setUserLocation(center);
    }
  }, [center]);

  // Fetch requests on mount
  // useEffect(() => {
  //   const fetchRequests = async () => {
  //     const { data, error } = await supabase.from('service_requests').select('*');
  //     if (error) {
  //       console.error('Error fetching requests:', error);
  //     } else {
  //       setRequests(data || []);
  //     }
  //   };
  //   fetchRequests();
  // }, []);

  const filteredRequests = requests.filter(req =>
    req.status === 'pending' && (fundiCategory === 'all' || req.category === fundiCategory)
  );

  const handleRequestAccept = useCallback(async (requestId: string) => {
    const { error } = await supabase
      .from('service_requests')
      .update({ status: 'accepted', fundi_id: 'fundi1' }) // TODO: Get from auth
      .eq('id', requestId);

    if (error) {
      console.error('Error accepting request:', error);
    } else {
      // Update local state
      const updatedRequests = requests.map(req =>
        req.id === requestId ? { ...req, status: 'accepted' as const, fundi_id: 'fundi1' } : req
      );
      setRequests(updatedRequests);
    }
  }, [requests]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const location = userLocation || center;

    const request: Omit<ServiceRequest, 'id' | 'created_at' | 'updated_at'> = {
      user_id: 'user1', // TODO: Get from auth
      description: newRequest.description,
      category: newRequest.category,
      location,
      status: 'pending',
    };

    const { data, error } = await supabase.from('service_requests').insert(request).select().single();
    if (error) {
      console.error('Error inserting request:', error);
    } else {
      setRequests([...requests, data]);
      setNewRequest({ description: '', category: 'plumbing' });
    }
  };

  return (
    <div className="min-h-screen p-8">
        <h1 className="text-2xl font-bold mb-4">Pata Fundi</h1>

        {/* Customer Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Submit a Service Request</h2>
          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Description</label>
              <textarea
                value={newRequest.description}
                onChange={(e) => setNewRequest({ ...newRequest, description: e.target.value })}
                className="w-full p-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Category</label>
              <select
                value={newRequest.category}
                onChange={(e) => setNewRequest({ ...newRequest, category: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="plumbing">Plumbing</option>
                <option value="electrical">Electrical</option>
                <option value="carpentry">Carpentry</option>
                <option value="painting">Painting</option>
              </select>
            </div>
            <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded">
              Submit Request
            </button>
          </form>
        </div>

        {/* Fundi Profile Section */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Fundi Profile</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Upload ID Document</label>
              <input type="file" accept="image/*,.pdf" className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-sm font-medium">Upload Certificate</label>
              <input type="file" accept="image/*,.pdf" className="w-full p-2 border rounded" />
            </div>
            <button className="px-4 py-2 bg-blue-500 text-white rounded">Submit Documents</button>
          </div>
        </div>
          <div className="mb-4">
            <label className="block text-sm font-medium">Filter by Category</label>
            <select
              value={fundiCategory}
              onChange={(e) => setFundiCategory(e.target.value)}
              className="p-2 border rounded"
            >
              <option value="all">All</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="carpentry">Carpentry</option>
              <option value="painting">Painting</option>
            </select>
          </div>
          <div className="space-y-2">
            {filteredRequests.map((request) => (
              <div key={request.id} className="p-4 border rounded flex justify-between items-center">
                <div>
                  <p><strong>{request.category}</strong>: {request.description}</p>
                  <p className="text-sm text-gray-600">Location: {request.location.lat}, {request.location.lng}</p>
                </div>
                <button
                  onClick={() => handleRequestAccept(request.id)}
                  className="px-4 py-2 bg-green-500 text-white rounded"
                >
                  Accept
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Accepted Requests for Fundis */}
        {/* <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">My Accepted Requests</h2>
          <div className="space-y-2">
            {requests.filter(req => req.status === 'accepted' && req.fundi_id === 'fundi1').map((request) => (
              <div key={request.id} className="p-4 border rounded">
                <p><strong>{request.category}</strong>: {request.description}</p>
                <p className="text-sm text-gray-600">Customer Location: {request.location.lat}, {request.location.lng}</p>
                <p className="text-sm text-gray-600">Status: {request.status}</p>
              </div>
            ))}
          </div>
        </div> */}

        {/* Map */}
        <Map center={center} zoom={12} requests={requests.filter(req => req.status === 'pending')} onRequestAccept={handleRequestAccept} />
      </div>
  );
}
