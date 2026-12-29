import React, { useEffect, useState } from "react";
import { Alert, View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import client from "../backend/Api/client";
import TopComponent from "../Components/TopComponent";
import PlacePicker from "../Components/PlacePicker";

const ManageRoute = () => {
    const[drivers,setdrivers]=useState([])
    const [buses, setBuses] = useState([]);
  const [routeName, setRouteName] = useState("");
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [places, setPlaces] = useState([]);
 
const [routeExists, setRouteExists] = useState(false);
  const [stops, setStops] = useState([null]);
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [selectedBus, setSelectedBus] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [error, setError] = useState("");

  const checkRouteExists = (name) => {
    if (!name.trim()) {
      setRouteExists(false);
      return;
    }
    const exists = routes.some(route => route.name.toLowerCase() === name.trim().toLowerCase());
    setRouteExists(exists);
  };
  const handleRouteNameChange = (text) => {
    setRouteName(text);
    checkRouteExists(text);
  };
  const validateRouteName = (name) => /^Route No \d+$/.test(name);

  const addRoute = () => {
    if (!validateRouteName(routeName.trim())) {
      setError("Route name must be in format: 'Route No X'");
      return;
    }
    if (routes.some(route => route.name.toLowerCase() === routeName.trim().toLowerCase())) {
      setError("Route number already exists!");
      return;
    }
    if (!startPoint || !endPoint || stops.some(stop => !stop)) {
      setError("All stop fields must be filled!");
      return;
    }

    const newRoute = {
      id: Date.now().toString(),
      name: routeName.trim(),
      stops: [startPoint.name, ...stops.map(stop => stop.name), endPoint.name],
      bus: selectedBus || "Not Assigned",
      driver: selectedDriver || "Not Assigned"
    };

    setRoutes([...routes, newRoute]);
    resetFields();
  };

  const resetFields = () => {
    setRouteName("");
    setStartPoint(null);
    setEndPoint(null);
    setStops([null]);
    setSelectedBus("");
    setSelectedDriver("");
    setError("");
  };
const submit = async () => {
  if (!routeName.trim() || !startPoint || !endPoint || stops.some(stop => !stop) || !selectedBus || !selectedDriver) {
    setError("All fields are required");
    return;
  }

  try {
    const req = {
      route_name: routeName.trim(),
      start_location: startPoint.name,
      end_location: endPoint.name,
      end_latitude: endPoint.latitude == null ? null : Number(endPoint.latitude),
      end_longitude: endPoint.longitude == null ? null : Number(endPoint.longitude),
      bus_id: selectedBus,
      driver_id: selectedDriver,
      stops: stops.map((stop, index) => ({
        name: stop.name,
        latitude: stop.latitude == null ? null : Number(stop.latitude),
        longitude: stop.longitude == null ? null : Number(stop.longitude),
        order: index + 1
      }))
    };

    if (editingRouteId === null) {
      await client.post("/api/admin/manageRoutes", req);
    } else {
      await client.put(`/api/admin/manageRoutes/${editingRouteId}`, req);
    }

    Alert.alert("Success", editingRouteId === null ? "Route added successfully." : "Route updated successfully.");
    fetchRoutes();
    resetFields();
    setEditingRouteId(null);
    fetchAvailableBuses();
    fetchavailabledrivers();

  } catch (error) {
    console.error("Error submitting route:", error.response?.data || error.message);
    setError(error.response?.data?.message || "Failed to add route.");
  }
};

  const fetchRoutes = async () => {
    try {
      const response = await client.get("/api/admin/showRouteManagementdata"); // Change to your actual backend URL
      
      setRoutes(response.data);
    } catch (error) {
      console.error("Error fetching routes:", error);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);
  
  const fetchAvailableBuses = async (routeId) => {
    try {
      const res = await client.get("/api/admin/availablebuses", { params: routeId ? { routeId } : {} });
      setBuses(res.data.data)
    } catch (error) {
      console.error("Error fetching available buses:", error);
    }
  };
 const fetchavailabledrivers=async(routeId)=>{
    try {
        const res=await client.get('/api/admin/unassignedDrivers', { params: routeId ? { routeId } : {} })
        setdrivers(res.data.data || [])
    } catch (error) {
        console.log("error",error)
    }
 } 
useEffect(()=>{
   fetchAvailableBuses()
   fetchavailabledrivers()
},[])

 const editRoute = (route) => {
   const findPlace = (name, latitude, longitude, suffix) => (
     places.find((place) => place.name === name) || {
       id: `${suffix}-${route.id}`,
       name,
       latitude,
       longitude,
     }
   );

   setEditingRouteId(route.id);
   setRouteName(route.name);
   setStartPoint(findPlace(route.start_location, null, null, "start"));
   setEndPoint(findPlace(route.end_location, route.end_latitude, route.end_longitude, "end"));
   setStops(route.stops.map((stop) => findPlace(stop.name, stop.latitude, stop.longitude, `stop-${stop.order}`)));
   setSelectedBus(route.bus_id || "");
   setSelectedDriver(route.driver_id || "");
   setError("");
   fetchAvailableBuses(route.id);
   fetchavailabledrivers(route.id);
 };
  const fetchPlaces = async () => {
    try {
      const response = await client.get("/api/admin/places");
      setPlaces(response.data.data || []);
    } catch (fetchError) {
      console.error("Error fetching places:", fetchError);
      setError(fetchError.response?.data?.message || "Failed to load places.");
    }
  };

  useEffect(() => {
    fetchPlaces();
  }, []);

  const addStopField = () => {
    setStops([...stops, null]);
  };

  const updateStop = (place, index) => {
    const updatedStops = [...stops];
    updatedStops[index] = place;
    setStops(updatedStops);
  };

  const removeStopField = (index) => {
    const updatedStops = stops.filter((_, i) => i !== index);
    setStops(updatedStops);
  };

  const deleteRoute = async (id) => {
    try {
      await client.delete(`/api/admin/DeleteRoute/${id}`);
      await fetchRoutes();
      fetchAvailableBuses();
      fetchavailabledrivers();
  
    } catch (error) {
      Alert.alert("Could not delete route", error.response?.data?.message || "Please try again.");
      console.error("Error deleting route:", error);
    }
  };

  const confirmDeleteRoute = (route) => {
    Alert.alert("Delete route", `Delete ${route.name}? Voucher records will be kept.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteRoute(route.id) },
    ]);
  };
  

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
       <TopComponent title="Manage Routes"/>

        <Text style={styles.label}>{editingRouteId === null ? "Add Route" : "Edit Route"}</Text>
        <TextInput
          style={styles.input}
          value={routeName}
          onChangeText={handleRouteNameChange}
          placeholder="Enter route name (e.g., Route No 1)"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Text style={styles.label}>Add Stops:</Text>

        <Text style={styles.subLabel}>Start Point:</Text>
        <PlacePicker
          places={places}
          value={startPoint}
          onChange={setStartPoint}
          placeholder="Enter start point"
        />

        {stops.map((stop, index) => (
          <View key={index} style={styles.stopContainer}>
            <View style={styles.stopPicker}>
              <PlacePicker
                places={places}
                value={stop}
                onChange={(place) => updateStop(place, index)}
                placeholder={`Enter stop ${index + 1}`}
              />
            </View>
            <TouchableOpacity onPress={() => removeStopField(index)}>
              <Ionicons name="trash" size={20} color="red" />
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.addStopButton} onPress={addStopField}>
          <Ionicons name="add" size={16} color="purple" />
          <Text style={styles.addStopText}>Add new Stop</Text>
        </TouchableOpacity>

        <Text style={styles.subLabel}>End Point:</Text>
        <PlacePicker
          places={places}
          value={endPoint}
          onChange={setEndPoint}
          placeholder="Enter end point"
        />

        <Text style={styles.label}>Assign Bus:</Text>
        <Picker selectedValue={selectedBus} onValueChange={(itemvalue)=>setSelectedBus(itemvalue)} style={styles.picker}>
          <Picker.Item label="Select Bus no" value="" />
          { buses.map((bus)=>
             <Picker.Item key={bus.id} label={bus.bus_number} value={bus.id} />
          )}
       
        </Picker>

        <Text style={styles.label}>Assign Driver:</Text>
        <Picker selectedValue={selectedDriver} onValueChange={(itemvalue)=>setSelectedDriver(itemvalue)} style={styles.picker}>
            <Picker.Item label="Select Driver" value="" />
          {drivers.map((driver) => (
  <Picker.Item label={driver.fullname} value={driver.id} key={driver.id} />
))}

         
        </Picker>

        <View style={styles.formActions}>
          <TouchableOpacity style={styles.addButton} onPress={submit}>
            <Text style={styles.addButtonText}>{editingRouteId === null ? "ADD" : "SAVE CHANGES"}</Text>
          </TouchableOpacity>
          {editingRouteId !== null && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                resetFields();
                setEditingRouteId(null);
                fetchAvailableBuses();
                fetchavailabledrivers();
              }}
            >
              <Text style={styles.cancelButtonText}>CANCEL EDIT</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={routes}
          keyExtractor={(item,index) => item.id ? item.id.toString() : index.toString()}
          renderItem={({ item }) => (
            <View style={styles.routeCard}>
              <Text style={styles.routeText}>{item.name}</Text>
              
              <Text style={styles.routeDetails}>Stops: {item.start_location} → {item.stops.map((stop) => stop.name).join(" → ")} → {item.end_location}</Text>
              <Text style={styles.routeDetails}>Bus: {item.bus} | Driver: {item.driver}</Text>
              <View style={styles.routeActions}>
                <TouchableOpacity style={styles.iconButton} onPress={() => editRoute(item)} accessibilityLabel={`Edit ${item.name}`}>
                  <Ionicons name="create-outline" size={22} color="#6a35c8" />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton} onPress={() => confirmDeleteRoute(item)} accessibilityLabel={`Delete ${item.name}`}>
                  <Ionicons name="trash" size={20} color="red" />
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
     flex: 1,
     backgroundColor: "#fff" ,
    },
  scrollContainer: { 
    padding: 15, 
    paddingBottom: 50 
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  backText: {
    fontSize: 30,
    fontWeight: "bold",
  },
  title: { 
    fontSize: 18,
     fontWeight: "bold",
      textAlign: "center",
       marginBottom: 20 
      },
  label: {
     fontSize: 14,
      fontWeight: "bold", 
      marginTop: 10 
    },
  subLabel: { 
    fontSize: 12, 
    fontWeight: "bold",
     marginTop: 5 
    },
  input: { 
    backgroundColor: "#f0f0f0", 
    padding: 10, 
    borderRadius: 5, 
    marginBottom: 10, 
    flex: 1
   },
  error: { 
    color: "red", 
    fontSize: 12, 
    marginBottom: 5 
  },
  stopContainer: {
     flexDirection: "row", 
     alignItems: "center", 
     marginBottom: 10
     },
  stopPicker: {
    flex: 1,
    marginRight: 8
  },
  addStopButton: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 10 
  },
  addStopText: { 
    color: "purple", 
    marginLeft: 5, 
    fontSize: 14 
  },
  picker: {
     backgroundColor: "#f0f0f0", 
     borderRadius: 5, 
     marginBottom: 10 
    },
  addButton: { 
    backgroundColor: "#8c52ff", 
    padding: 12, 
    borderRadius: 10,
     alignItems: "center", 
     marginTop: 20 
    },
  addButtonText: { 
    color: "#fff", 
    fontWeight: "bold" 
  },
  formActions: {
    gap: 8,
  },
  cancelButton: {
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  cancelButtonText: {
    color: "#444",
    fontWeight: "bold",
  },
  routeCard: { 
    backgroundColor: "#f9f9f9", 
    padding: 10, 
    borderRadius: 10,
     marginVertical: 5 
    },
  routeText: { 
    fontWeight: "bold", 
    fontSize: 16 
  },
  routeDetails: { 
    fontSize: 14, 
    color: "gray" 
  },
  routeActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 16,
    marginTop: 10,
  },
  iconButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  editText: {
    color: "#6a35c8",
  },
  deleteText: {
    color: "red",
  },
});

export default ManageRoute;
// Enter route name (Route No X)
// Add start, end, and multiple stop locations dynamically
// Assign a bus and driver
// Submit to backend
// See a list of existing routes
// Delete any route

