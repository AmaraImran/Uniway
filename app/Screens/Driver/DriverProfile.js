import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import client from '../../backend/Api/client';

const DriverProfile = ({ route }) => {
  const driverId = route.params?.id;
  const [driver, setDriver] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDriver = async () => {
      try {
        const response = await client.get(`/api/driver/profile/${driverId}`);
        setDriver(response.data);
      } catch (error) {
        console.error('Error fetching driver profile:', error);
      } finally {
        setLoading(false);
      }
    };

    if (driverId) loadDriver();
  }, [driverId]);

  if (loading) return <ActivityIndicator size="large" color="#9174D1" />;
  if (!driver) return <View><Text>Driver profile unavailable</Text></View>;

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{driver.fullname || driver.fullName}</Text>
      <Text>{driver.email}</Text>
    </View>
  );
};

export default DriverProfile;

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  name: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
});
