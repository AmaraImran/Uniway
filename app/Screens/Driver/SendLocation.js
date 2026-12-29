// src/LiveLocation.js
import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, StatusBar } from 'react-native';
import * as Location from 'expo-location';
import { ref, set } from 'firebase/database';
import { database } from '../firebase';

const SendLocation = ({ driverId }) => {
  const [errorMsg, setErrorMsg] = useState(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!driverId) return undefined;

    let intervalId;
    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;

      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        return;
      }

      const sendCurrentLocation = async () => {
        try {
          const loc = await Location.getCurrentPositionAsync({});
          await set(ref(database, `drivers/${driverId}/location`), {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            timestamp: Date.now(),
          });
          setSent(true);
          setErrorMsg(null);
          console.log('Location sent to Firebase');
        } catch (error) {
          setErrorMsg(error.message || 'Unable to send live location');
          console.error('Firebase or location error:', error);
        }
      };

      await sendCurrentLocation();
      if (cancelled) return;

      intervalId = setInterval(() => {
        sendCurrentLocation();
      }, 15000); // 15000 milliseconds = 15 seconds
    })();

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [driverId]);

  return (
    <View>
      <StatusBar barStyle={'light-content'}/>
      {errorMsg ? <Text style={styles.status}>{errorMsg}</Text> : sent ? null : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 20, marginBottom: 20 },
  status: { color: 'red', textAlign: 'center', paddingHorizontal: 12 },
});

export default  SendLocation;
