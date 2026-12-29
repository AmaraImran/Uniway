import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import client from '../../backend/Api/client';
import OsmMap from '../../Components/OsmMap';
import { PIN_COLORS, END_COLOR, ME_COLOR } from '../../Components/OsmMap';
const DriverMapScreen = ({ route }) => {
  const { id: driverId } = route.params;
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationAddress, setLocationAddress] = useState('');
  const [routeDetails, setRouteDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        { headers: { 'User-Agent': 'Uniway-FYP/1.0' } }
      );
      const data = await res.json();
      return data.display_name || 'Unknown location';
    } catch {
      return 'Error fetching location';
    }
  };

  const fetchAssignedBusDetails = async () => {
    try {
      const res = await client.get(`/api/driver/ViewAssignedBusdetails/${driverId}`);
      if (!res.data || res.data.assigned === false || res.data.length === 0) {
        setError('No route assigned yet. Ask the admin to assign you a route.');
        return;
      }
      const routeData = Array.isArray(res.data) ? res.data[0] : res.data;
      let stops = [];
      try {
        stops = typeof routeData.stops === 'string' ? JSON.parse(routeData.stops) : routeData.stops;
      } catch {
        stops = [];
      }
      setRouteDetails({
        busNumber: routeData.bus_number || 'N/A',
        startLocation: routeData.start_location || 'Unknown',
        endLocation: routeData.end_location || 'Unknown',
        endLatitude: Number(routeData.end_latitude),
        endLongitude: Number(routeData.end_longitude),
        hasEnd: routeData.end_latitude != null && routeData.end_longitude != null,
        stops: Array.isArray(stops) ? stops : [],
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateDriverLocation = async (coords) => {
    const { latitude, longitude } = coords;
    setCurrentLocation({ latitude, longitude });
    setLocationAddress(await reverseGeocode(latitude, longitude));
  };

  useEffect(() => {
    let watcher = null;
    let isMounted = true;

    fetchAssignedBusDetails();

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Location permission not granted');
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        if (isMounted) updateDriverLocation(loc.coords);

        const w = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.High, timeInterval: 50000, distanceInterval: 10 },
          (l) => updateDriverLocation(l.coords)
        );
        if (isMounted) watcher = w;
        else w.remove();
      } catch (err) {
        setError(err.message);
      }
    })();

    return () => {
      isMounted = false;
      watcher?.remove();
    };
  }, [driverId]);

  const mapMarkers = useMemo(() => {
    const list = [];
    routeDetails?.stops?.forEach((stop,i) => {
      const latitude = Number(stop.latitude ?? stop.lat);
      const longitude = Number(stop.longitude ?? stop.lng);
      if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
        list.push({ latitude, longitude, title: stop.name, color: PIN_COLORS[i % PIN_COLORS.length] });
      }
    });
    if (routeDetails?.hasEnd && Number.isFinite(routeDetails.endLatitude)) {
      list.push({
        latitude: routeDetails.endLatitude,
        longitude: routeDetails.endLongitude,
        title: `End: ${routeDetails.endLocation}`,
        color: 'red',
      });
    }
    if (currentLocation) {
      list.push({ ...currentLocation, title: 'You', color: 'blue' });
    }
    return list;
  }, [routeDetails, currentLocation]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
        <Text>Loading route details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OsmMap style={styles.map} markers={mapMarkers} />

      <View style={styles.card}>
        <Text style={styles.title}>Driver Dashboard</Text>
        {routeDetails && (
          <>
            <Text style={styles.label}>Bus: <Text style={styles.value}>{routeDetails.busNumber}</Text></Text>
            <Text style={styles.label}>
              Route: <Text style={styles.value}>{routeDetails.startLocation} to {routeDetails.endLocation}</Text>
            </Text>
          </>
        )}
        {currentLocation && (
          <ScrollView>
            <Text style={styles.label}>Current Location:</Text>
            <Text style={styles.value}>{locationAddress || 'Fetching address...'}</Text>
            <Text style={styles.coords}>
              {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
            </Text>
            <Text style={styles.label}>Stops:</Text>
            {routeDetails?.stops?.length > 0 ? (
              routeDetails.stops.map((stop, i) => (
                <Text key={i} style={styles.stopItem}>{`${i + 1}. ${stop.name}`}</Text>
              ))
            ) : (
              <Text style={styles.stopItem}>No stops assigned</Text>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },
  card: {
    position: 'absolute', bottom: 0, width: '100%', backgroundColor: '#fff',
    borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16,
    elevation: 8, maxHeight: 250,
  },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  label: { fontWeight: '600', fontSize: 14, color: '#555', marginTop: 4 },
  value: { fontWeight: 'normal', color: 'blue' },
  coords: { fontSize: 12, color: '#666', marginTop: 2 },
  stopItem: { fontSize: 14, color: '#333', marginTop: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { color: 'red', fontSize: 16, textAlign: 'center' },
});

export default DriverMapScreen;