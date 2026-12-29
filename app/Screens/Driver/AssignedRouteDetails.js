
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import client from '../../backend/Api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import * as Location from 'expo-location';
import axios from 'axios';

const AssignedRouteDetails = ({ navigation }) => {
  const [stopDistances, setStopDistances] = useState([]);
  const [routeData, setRouteData] = useState(null);
  const [stopsList, setStopsList] = useState([]);
  const [estimatedTime, setEstimatedTime] = useState(null);
  const [estimatedDistance, setEstimatedDistance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  useEffect(() => {
    let locationSubscription;
    
    const fetchRouteDetails = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        const decode = jwtDecode(token);
        const res = await client.get(`/api/driver/ViewAssignedBusdetails/${decode.id}`);
        if (res.data.assigned === false) {
          setMessage(res.data.message);
          setLoading(false);
          return;
        }
        
        if (res.data && res.data.length > 0) {
          const route = res.data[0];
          setRouteData(route);
          
          // Parse stops from JSON string
          let stops = [];
          try {
            stops = route.stops ? JSON.parse(route.stops) : [];
          } catch (e) {
            console.warn("Error parsing stops:", e);
            stops = [];
          }
          
          setStopsList(stops);
  
          // Get location permission
          let { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert("Permission Denied", "Location access is required.");
            return;
          }
  
          // Get initial location and calculate distances
          const location = await Location.getCurrentPositionAsync({});
          setCurrentLocation(location.coords);
          await calculateDistances(location.coords, stops, {
            name: route.end_location,
            lat: route.end_latitude,
            lng: route.end_longitude
          });
  
          // Set up location updates
          locationSubscription = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.Balanced,
              distanceInterval: 100, // Update every 100 meters
              timeInterval: 60000 // Update every 30 seconds
            },
            async (newLocation) => {
              setCurrentLocation(newLocation.coords);
              await calculateDistances(newLocation.coords, stops, {
                name: route.end_location,
                lat: route.end_latitude,
                lng: route.end_longitude
              });
            }
          );
        }
        setLoading(false);
      } catch (err) {
        console.log("Error:", err);
        setLoading(false);
      }
    };
  
    fetchRouteDetails();
  
    // Clean up subscription on unmount
    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);
  const calculateDistances = async (currentCoords, stops, endLocation) => {
  try {
    if (!stops || stops.length === 0 || !endLocation) return;

    const averageSpeedKmph = 40; // You can adjust this value based on expected traffic

    const calculateHaversine = (lat1, lon1, lat2, lon2) => {
      const toRad = (value) => (value * Math.PI) / 180;
      const R = 6371; // Radius of the Earth in km

      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;
      return distance;
    };

    const results = [];

    for (let i = 0; i < stops.length; i++) {
      const stop = stops[i];
      const distance = calculateHaversine(currentCoords.latitude, currentCoords.longitude, stop.lat, stop.lng);
      const duration = distance / averageSpeedKmph; // hours
      results.push({
        stopName: stop.name,
        distance: `${distance.toFixed(2)} km`,
        duration: `${Math.ceil(duration * 60)} mins`, // in minutes
        isEndLocation: false
      });
    }

    // Add end location
    const endDistance = calculateHaversine(currentCoords.latitude, currentCoords.longitude, endLocation.lat, endLocation.lng);
    const endDuration = endDistance / averageSpeedKmph;

    const endLocationResult = {
      stopName: endLocation.name,
      distance: `${endDistance.toFixed(2)} km`,
      duration: `${Math.ceil(endDuration * 60)} mins`,
      isEndLocation: true
    };

    // Set end location ETA
    setEstimatedTime(endLocationResult.duration);
    setEstimatedDistance(endLocationResult.distance);

    // Set stops (excluding end location)
    setStopDistances(results);
  } catch (error) {
    console.log("Error calculating haversine distances:", error);
  }
};

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Loading route details...</Text>
      </View>
    );
  }

  if (message) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 16, textAlign: 'center' }}>{message}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#fff', padding: 20 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 10 }}>
        <Ionicons name="arrow-back" size={24} color="black" />
      </TouchableOpacity>

      {/* Bus Info */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
        <View style={{ borderWidth: 1, borderRadius: 8, padding: 8, flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="bus-outline" size={16} color="black" />
          <Text style={{ marginLeft: 5, fontSize: 16, fontWeight: 'bold' }}>
            {routeData?.bus_number || 'N/A'}
          </Text>
        </View>
      </View>

      {currentLocation && (
  <View style={{flexDirection: 'row', alignItems: 'center'}}>
    <Text style={{ fontSize: 14, color: 'gray', marginBottom: 10 }}>
      Updating location: {currentLocation.latitude.toFixed(5)}, {currentLocation.longitude.toFixed(5)}
    </Text>
    <ActivityIndicator size="small" style={{marginLeft: 5}} />
  </View>
)}

      {/* Start Location */}
      <Text style={{ fontSize: 16, fontWeight: 'bold', marginVertical: 5 }}>
        Start Location: <Text style={{ color: 'purple' }}>{routeData?.start_location}</Text>
      </Text>

      {/* Route Stops */}
      <FlatList
        data={stopsList}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => {
          const stopInfo = stopDistances[index];
          return (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
              <View style={{ alignItems: 'center', marginRight: 10 }}>
                <View style={{ width: 10, height: 10, backgroundColor: 'purple', borderRadius: 5 }} />
                {index < stopsList.length - 1 && <View style={{ width: 1, height: 30, backgroundColor: 'gray' }} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{item.name}</Text>
                {stopInfo ? (
                  <Text style={{ fontSize: 14, color: 'gray' }}>
                    {stopInfo.distance} • {stopInfo.duration}
                  </Text>
                ) : (
                  <Text style={{ fontSize: 14, color: 'gray' }}>Calculating...</Text>
                )}
              </View>
            </View>
          );
        }}
      />

      {/* End Location */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 10 }}>
        <View style={{ alignItems: 'center', marginRight: 10 }}>
          <View style={{ width: 10, height: 10, backgroundColor: 'red', borderRadius: 5 }} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{routeData?.end_location}</Text>
          {estimatedTime && estimatedDistance && (
            <Text style={{ fontSize: 14, color: 'gray' }}>
              {estimatedDistance} • {estimatedTime}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

export default AssignedRouteDetails;