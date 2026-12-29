import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, Text, Dimensions, ScrollView, ActivityIndicator, Alert } from 'react-native';
import * as Location from 'expo-location';
import { ref, onValue } from 'firebase/database';
import { database } from './firebase';
import client from '../backend/Api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import OsmMap, { PIN_COLORS, END_COLOR, BUS_COLOR, ME_COLOR } from '../Components/OsmMap';

const LiveMap = () => {
  const [assignedRoute, setAssignedRoute] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [driverLocation, setDriverLocation] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [driverId, setDriverId] = useState(null);
  const [stopETAs, setStopETAs] = useState([]);
  const [userStopETAs, setUserStopETAs] = useState([]);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationStatus, setLocationStatus] = useState('');

  const AVERAGE_BUS_SPEED_KMH = 30;
  const AVERAGE_WALKING_SPEED_KMH = 5;

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const calculateETAsFromPosition = (position, stops, speed) => {
    if (!position || !stops || stops.length === 0) return [];

    return stops.map(stop => {
      const distance = calculateDistance(
        position.latitude,
        position.longitude,
        stop.coordinate.latitude,
        stop.coordinate.longitude
      );
      const time = (distance / speed) * 60;

      return {
        stopName: stop.title,
        distance: distance.toFixed(1),
        eta: Math.round(time),
        coordinate: stop.coordinate
      };
    });
  };

  const calculateCompleteRouteETAs = (driverPos, allStops) => {
    if (!driverPos || !allStops || allStops.length === 0) return [];

    const stops = [...allStops];
    let etas = [];
    let closestStopIndex = 0;
    let minDistance = Infinity;

    stops.forEach((stop, index) => {
      const distance = calculateDistance(
        driverPos.latitude,
        driverPos.longitude,
        stop.coordinate.latitude,
        stop.coordinate.longitude
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestStopIndex = index;
      }
    });

    setCurrentStopIndex(closestStopIndex);

    for (let i = 0; i < stops.length; i++) {
      let totalDistance = minDistance;

      if (i < closestStopIndex) {
        for (let j = closestStopIndex - 1; j >= i; j--) {
          totalDistance += calculateDistance(
            stops[j + 1].coordinate.latitude,
            stops[j + 1].coordinate.longitude,
            stops[j].coordinate.latitude,
            stops[j].coordinate.longitude
          );
        }
      } else if (i > closestStopIndex) {
        for (let j = closestStopIndex; j < i; j++) {
          totalDistance += calculateDistance(
            stops[j].coordinate.latitude,
            stops[j].coordinate.longitude,
            stops[j + 1].coordinate.latitude,
            stops[j + 1].coordinate.longitude
          );
        }
      }

      const totalTime = (totalDistance / AVERAGE_BUS_SPEED_KMH) * 60;

      etas.push({
        stopName: stops[i].title,
        distance: totalDistance.toFixed(1),
        eta: Math.round(totalTime),
        isNext: i === closestStopIndex,
        isLast: i === stops.length - 1,
        coordinate: stops[i].coordinate
      });
    }

    return etas;
  };

  useEffect(() => {
    const fetchAssignedRoute = async () => {
      try {
        const token = await AsyncStorage.getItem("token");
        if (!token) {
          Alert.alert("Error", "User not authenticated");
          return;
        }

        const decodedToken = jwtDecode(token);
        const storedRegNo = decodedToken.regNo;

        const response = await client.get(`/api/student/checkAppliedVoucherStatus/${storedRegNo}`);
        if (!response.data.applied) {
          alert("Apply for Voucher First");
          setLoading(false);
          return;
        }

        const voucherId = response.data.details.id;
        const res = await client.get(`/api/student/assignedStudentRoute/${voucherId}`);

        if (res.data.assigned === false) {
          setError(res.data.message);
          setLoading(false);
          return;
        }

        if (!res.data || !res.data.stops) {
          throw new Error('Invalid route data');
        }

        setAssignedRoute(res.data);
        setDriverId(res.data.driver_id);

        const stopMarkers = res.data.stops
          .filter(stop =>
            Number.isFinite(Number(stop.latitude)) &&
            Number.isFinite(Number(stop.longitude))
          )
          .map(stop => ({
            id: stop.order,
            title: stop.name,
            coordinate: {
              latitude: Number(stop.latitude),
              longitude: Number(stop.longitude),
            },
            pinColor: 'purple',
            isStop: true
          }));

        const endMarker = {
          id: 'end_location',
          title: `End: ${res.data.end_location}`,
          coordinate: {
            latitude: Number(res.data.end_latitude),
            longitude: Number(res.data.end_longitude),
          },
          pinColor: 'green',
          isStop: false
        };

        // only add the end marker if the route really has end coordinates
        const hasEnd = res.data.end_latitude != null && res.data.end_longitude != null;
        setMarkers(hasEnd ? [...stopMarkers, endMarker] : stopMarkers);
        setLoading(false);
      } catch (err) {
        setError('Failed to load route data');
        setLoading(false);
      }
    };

    fetchAssignedRoute();
  }, []);

  useEffect(() => {
    let interval;
    let driverLocationUnsubscribe;

    const getLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocationStatus('Location permission denied');
          return;
        }

        const loc = await Location.getCurrentPositionAsync({});
        setCurrentLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });

        const stops = markers.filter(m => m.isStop);
        setUserStopETAs(calculateETAsFromPosition(loc.coords, stops, AVERAGE_WALKING_SPEED_KMH));

        interval = setInterval(async () => {
          const newLoc = await Location.getCurrentPositionAsync({});
          setCurrentLocation({
            latitude: newLoc.coords.latitude,
            longitude: newLoc.coords.longitude,
          });
        }, 30000);
      } catch (err) {
        setLocationStatus('Unable to access your current location');
      }
    };

    if (driverId && markers.length > 0) {
      const driverRef = ref(database, `drivers/${driverId}/location`);
      driverLocationUnsubscribe = onValue(driverRef, (snapshot) => {
        const data = snapshot.val();
        if (data?.latitude && data?.longitude) {
          const newDriverLocation = {
            latitude: data.latitude,
            longitude: data.longitude,
          };
          setDriverLocation(newDriverLocation);
          setLocationStatus('');

          const stops = markers.filter(m => m.isStop || m.id === 'end_location');
          setStopETAs(calculateCompleteRouteETAs(newDriverLocation, stops));
        } else {
          setLocationStatus('Waiting for live bus location');
        }
      }, (err) => {
        console.error('Firebase onValue error:', err.code);
        setLocationStatus('Unable to receive live bus location');
      });
    }

    getLocation();

    return () => {
      clearInterval(interval);
      driverLocationUnsubscribe?.();
    };
  }, [driverId, markers]);

  // markers for the map: stops in colors, end in red, bus in yellow, me in blue
  const mapMarkers = useMemo(() => [
    ...markers.map((m, i) => ({
      ...m.coordinate,
      title: m.title,
      color: m.isStop ? PIN_COLORS[i % PIN_COLORS.length] : END_COLOR,
    })),
    ...(driverLocation ? [{ ...driverLocation, title: 'Bus', color: BUS_COLOR, path: false }] : []),
    ...(currentLocation ? [{ ...currentLocation, title: 'Me', color: ME_COLOR, path: false }] : []),
  ], [markers, driverLocation, currentLocation]);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OsmMap style={styles.map} markers={mapMarkers} />
      {locationStatus ? (
        <Text style={styles.locationStatus}>{locationStatus}</Text>
      ) : null}

      {/* ETA Info */}
      <ScrollView style={styles.etaContainer}>
        <Text style={styles.etaTitle}>Upcoming Stops & ETA (in minutes)</Text>
        {stopETAs.sort((a,b)=>a.eta-b.eta).map((stop, index) => (
          <View key={index} style={styles.etaItem}>
            <Text style={styles.etaStop}>{stop.stopName}</Text>
            <Text style={styles.etaText}>{stop.eta} min</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  map: {
    width: '100%',
    height: Dimensions.get('window').height * 0.65,
  },
  etaContainer: {
    backgroundColor: 'white',
    padding: 10,
    flex: 1,
  },
  etaTitle: {
    color: 'purple',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  etaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
    paddingBottom: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#444',
  },
  etaStop: {
    color: 'black',
    fontSize: 15,
  },
  etaText: {
    color: 'purple',
    fontSize: 15,
    fontWeight: '600',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },
  locationStatus: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    color: '#333',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
});

export default LiveMap;