import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import  client from '../backend/Api/client'
import Backbutton from "../Components/backbutton";
import Button from "../Components/button";
import TopComponent from "../Components/TopComponent";
const AddBuses = ({navigation}) => {
  const[loading,setloading]=useState(false)
  const [busName, setBusName] = useState("");
  const [buses, setBuses] = useState([]);
  const [error, setError] = useState("");

  const validateBusName = (name) => {
    const regex = /^Bus No \d+$/; 
    return regex.test(name);
  };
  useEffect(()=>{
    const getAllbuses=async()=>{

      const res=await client.get('/api/admin/Assignedroute')
      setBuses(res.data)
      console.log(res.data)
      }
      getAllbuses()
  },[])

  const addBus = async () => {
    if (!validateBusName(busName.trim())) {
      setError("Bus name must be in format: 'Bus No X'");
      return;
    }
  
    if (buses.some((bus) => bus.bus_number.toLowerCase() === busName.trim().toLowerCase())) {
      setError("Bus number already exists!");
      return;
    }
  setloading(true)
    try {
      const res = await client.post('/api/admin/Addbus', { bus_number: busName.trim() });
  console.log(res.data)
      // if (res.data.success) {
      //   // Update local state with the newly added bus from API response
        
      //   setBuses([...buses, { id: res.data.id, name: busName.trim(), location: "Not Working", driver: "No Assigned" }]);
      //   setBusName("");
      //   setError("");
      //   // getAllbuses()
      // } 
      if (res.data.success) {
        const newBus = {
          id: res.data.id,
          bus_number: busName.trim(),
          location: "Not Working",
          driver_name: "No Assigned",
        };
        setBuses(prev => [...prev, newBus]);
        setBusName("");
        setError("");
        
        // getAllbuses();
      }
      else {
        setError("Failed to add bus!");
      }
    } catch (error) {
      console.log("Error:", error.message);
      setError("Server error! Please try again.");
    }
   finally{
    setloading(false)
   }
  };
  

  const deleteBus = async (id) => {
    try {
        await client.delete(`/api/admin/DeleteBus/${id}`); 
        setBuses(buses.filter((bus) => bus.id !== id)); 
    } catch (error) {
        console.log("Error:", error.message);
    }
};

  return (
  
    <View style={styles.container}>
     <TopComponent title="Add Bus"/>

      
      <Text style={styles.label}>Add Bus</Text>
      <TextInput
        style={styles.input}
        value={busName}
        onChangeText={setBusName}
        placeholder="Enter bus name (e.g., Bus No 1)"
      />

    
      {error ? <Text style={styles.error}>{error}</Text> : null}
{loading? (<ActivityIndicator size="large" color="#8c52ff" />):(
      <TouchableOpacity style={styles.addButton} onPress={() => { 
addBus();}}>
  <Text style={styles.addButtonText}>ADD</Text>
</TouchableOpacity>
)}
      {/* <Button title="ADD" onpress={()=>addBus()}/> */}
     
     {/* <TouchableOpacity style={styles.addButton} onPress={addBus}>
        <Text style={styles.addButtonText}>ADD</Text>
      </TouchableOpacity> */}
    
      <FlatList
        data={buses}
        keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}

        renderItem={({ item }) => (
          <View style={styles.busItem}>
            <View>
              <Text style={styles.busTitle}>🚍 {item.bus_number}</Text>
              <Text style={styles.busInfo}>
                <Text style={styles.bold}>Live Location: </Text> {item.location}
              </Text>
              <Text style={styles.busInfo}>
                <Text style={styles.bold}>Driver: </Text> {item.driver_name}
              </Text>
            </View>
            <TouchableOpacity onPress={() => deleteBus(item.id)}>
              <Ionicons name="trash-outline" size={22} color="purple" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
  
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#f0f0f0",
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  error: {
    color: "red",
    fontSize: 12,
    marginBottom: 5,
  },
  addButton: {
    backgroundColor: "#8c52ff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  busItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: "center",
  },
  busTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  busInfo: {
    fontSize: 14,
    color: "#555",
  },
  bold: {
    fontWeight: "bold",
  },
});

export default AddBuses;