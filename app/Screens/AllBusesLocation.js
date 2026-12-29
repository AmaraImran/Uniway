
import React, { useEffect, useState ,useMemo} from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ActivityIndicator ,Image} from 'react-native';
import { NativeModules } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { onValue, ref } from 'firebase/database';
import busicon from '../assets/Pictures/BusIcon.png'
import { database } from './firebase';
import OsmMap, { BUS_COLOR } from '../Components/OsmMap';
const AdminDriverMapScreen = () => {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [loadingAddress, setLoadingAddress] = useState(false);

  useEffect(() => {
    const driversRef = ref(database, 'drivers');
    const locationUnsubscribers = [];

    const unsubscribeDrivers = onValue(driversRef, (snapshot) => {
      const data = snapshot.val();
      locationUnsubscribers.forEach((unsubscribe) => unsubscribe());
      locationUnsubscribers.length = 0;

      if (!data) {
        setDrivers([]);
        return;
      }

      const driverIds = Object.keys(data);
      setDrivers((currentDrivers) =>
        currentDrivers.filter((driver) => driverIds.includes(driver.id))
      );

      driverIds.forEach((id) => {
        const locationRef = ref(database, `drivers/${id}/location`);
        const unsubscribeLocation = onValue(locationRef, (locationSnapshot) => {
          const location = locationSnapshot.val();

          setDrivers((currentDrivers) => {
            const otherDrivers = currentDrivers.filter((driver) => driver.id !== id);
            if (!location) return otherDrivers;
            return [...otherDrivers, { id, ...location }].sort((a, b) => a.id.localeCompare(b.id));
          });
        }, (err) => {
          console.error('Firebase location onValue error:', err.code);
        });

        locationUnsubscribers.push(unsubscribeLocation);
      });
    }, (err) => {
      console.error('Firebase onValue error:', err.code);
      setLoadingAddress(false);
    });

    return () => {
      unsubscribeDrivers();
      locationUnsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, []);


const fetchAddress = async (lat, lng) => {
  setLoadingAddress(true);
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      {
        headers: {
          'User-Agent': 'MyFinalYearProject/1.0',
        },
      }
    );

    const data = await res.json();
    setSelectedAddress(data.display_name || 'Unknown location');
  } catch (error) {
    console.error('Geocoding error:', error);
    setSelectedAddress('Error fetching address');
  } finally {
    setLoadingAddress(false);
  }
};

  const handleMarkerPress = (driver) => {
    setSelectedDriver(driver);
    fetchAddress(driver.latitude, driver.longitude);
  };
const mapMarkers = useMemo(() =>
  drivers
    .filter(d => Number.isFinite(Number(d.latitude)) && Number.isFinite(Number(d.longitude)))
    .map(d => ({
      id: d.id,
      latitude: Number(d.latitude),
      longitude: Number(d.longitude),
      title: `Driver ${d.id}`,
      color: BUS_COLOR,
      icon: 'bus',
      popup: false,
      path: false,
    })),
  [drivers]);
  return (
    <View style={styles.container}>
     <OsmMap
  style={styles.map}
  markers={mapMarkers}
  fit="once"
  onMarkerPress={(id) => {
    const d = drivers.find(x => String(x.id) === id);
    if (d) handleMarkerPress(d);
  }}
/>

      {selectedDriver && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Driver ID: {selectedDriver.id}</Text>
          {loadingAddress ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.address}>Current Adress:{selectedAddress}</Text>
          )}
          <Text style={styles.coords}>
            Lat: {selectedDriver.latitude.toFixed(6)} | Lng: {selectedDriver.longitude.toFixed(6)}
          </Text>
          <TouchableOpacity
            onPress={() => setSelectedDriver(null)}
            style={styles.closeButton}
          >
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const mapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1d1d1d' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#ffffff' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#000000' }] },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#1a2447' }], // dark purple paths
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#050c19' }],
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#121212' }],
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  card: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#ffffff',
    padding: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: -2 },
    elevation: 10,
  },
  cardTitle: {
    color: '#000000',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 6,
  },
  address: {
    color: '#000',
    fontSize: 14,
    marginBottom: 4,
  },
  coords: {
    color: '#aaa',
    fontSize: 12,
    marginBottom: 10,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 6,
    backgroundColor: '#555',
    borderRadius: 6,
  },
  closeText: {
    color: '#fff',
  },
    markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerImage: {
    width: 40,  // Increase or decrease as needed
    height: 40,
    resizeMode: 'contain',
  },
});

export default AdminDriverMapScreen;

