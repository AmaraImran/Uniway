import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import client from '../backend/Api/client';
import OsmMap, { PIN_COLORS, END_COLOR } from '../Components/OsmMap';

const AddPlaceScreen = () => {
  const [places, setPlaces] = useState([]);
  const [picked, setPicked] = useState(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const loadPlaces = () =>
    client.get('/api/admin/places').then(r => setPlaces(r.data.data)).catch(console.log);

  useEffect(() => { loadPlaces(); }, []);

  const onMapPress = async (coords) => {
    setPicked(coords);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&accept-language=en&lat=${coords.latitude}&lon=${coords.longitude}`,
        { headers: { 'User-Agent': 'Uniway-FYP/1.0' } }
      );
      const d = await res.json();
      setName(d.name || d.display_name?.split(',').slice(0, 2).join(',').trim() || '');
    } catch {}
  };

  const save = async () => {
    if (!picked || !name.trim()) {
      Alert.alert('Missing info', 'Tap the map to choose a spot and enter a name.');
      return;
    }
    setSaving(true);
    try {
      await client.post('/api/admin/places', {
        name: name.trim(),
        latitude: picked.latitude,
        longitude: picked.longitude,
      });
      Alert.alert('Saved', `${name.trim()} added`);
      setPicked(null);
      setName('');
      loadPlaces();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };

  const mapMarkers = useMemo(() => [
    ...places.map((p, i) => ({
      id: p.id, latitude: p.latitude, longitude: p.longitude,
      title: p.name, color: PIN_COLORS[i % PIN_COLORS.length], path: false,
    })),
    ...(picked ? [{ ...picked, title: 'New place', color: END_COLOR, path: false }] : []),
  ], [places, picked]);

  return (
    <View style={styles.container}>
      <OsmMap style={styles.map} markers={mapMarkers} fit="once" onMapPress={onMapPress} />
      <View style={styles.form}>
        <Text style={styles.hint}>
          {picked
            ? `Selected: ${picked.latitude.toFixed(5)}, ${picked.longitude.toFixed(5)}`
            : 'Tap the map to choose a new place'}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Place name"
          value={name}
          onChangeText={setName}
        />
        <TouchableOpacity style={styles.button} onPress={save} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save place'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  map: { width: '100%', height: Dimensions.get('window').height * 0.6 },
  form: { flex: 1, padding: 16 },
  hint: { color: '#555', marginBottom: 8 },
  input: { backgroundColor: '#f0f0f0', padding: 12, borderRadius: 5, marginBottom: 10 },
  button: { backgroundColor: '#8c52ff', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});

export default AddPlaceScreen;