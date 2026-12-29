import React, { useState, useEffect } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, Alert, ScrollView 
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import client from "../../backend/Api/client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import Backbutton from "../../Components/backbutton";

const ApplyVoucher = () => {
  const [formNumber, setFormNumber] = useState(1000);
  const [formData, setFormData] = useState({
    name: "",
    regNo: "",
    cnic: "",
    mobile: "",
    department: "",
    semester: "",
    fatherName: "",
  });
  const [stopsFromBackend, setStopsFromBackend] = useState([]);
  const [isApplied, setIsApplied] = useState(false);
  const [originalSemester, setOriginalSemester] = useState(""); // Store original semester

  const departments = [
    "Computer Science", "Software Engineering", "Electrical Engineering",
    "Mechanical Engineering", "Civil Engineering", "Business Administration",
    "Biotechnology", "Physics", "Mathematics",
  ];
  const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];
  const routes = {
    "Route 1": ["Stop A", "Stop B", "Stop C"],
    "Route 2": ["Stop D", "Stop E", "Stop F"],
    "Route 3": ["Stop G", "Stop H", "Stop I"],
    "Route 4": ["Stop J", "Stop K", "Stop L"],
    "Route 5": ["Stop M", "Stop N", "Stop O"],
  };

  const allStops = Object.values(routes).flat();

  const [selectedStop, setSelectedStop] = useState("");
  const [selectedRoute, setSelectedRoute] = useState("");
  const handleStopChange = (value) => {
    const selected = stopsFromBackend.find((stop) => stop.stop_name === value);
    if (selected) {
      setSelectedStop(selected.stop_name);
      setSelectedRoute(selected.route_name);
      Alert.alert("Route Info", `Your selected stop is on ${selected.route_name}`);
    }
  };
  

  useEffect(() => {
    fetchStops();
    checkVoucherStatus();
  }, []);
  
  const fetchStops = async () => {
    try {
      const response = await client.get('/api/student/getallStops');
      if (response.data.success) {
        setStopsFromBackend(response.data.data); // assuming data is an array of objects
      } else {
        Alert.alert("Error", "Failed to load stops");
      }
    } catch (error) {
      console.error("Error fetching stops:", error);
      Alert.alert("Error", "Could not fetch stops");
    }
  };

  const checkVoucherStatus = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        Alert.alert("Error", "User not authenticated");
        return;
      }

      const decodedToken = jwtDecode(token);
      const storedRegNo = decodedToken.regNo;

      const response = await client.get(`/api/student/checkAppliedVoucherStatus/${storedRegNo}`);

      if (response.data.applied) {
        setIsApplied(true);
        setFormData(response.data.details);
        setOriginalSemester(response.data.details.semester); // Store original semester
      }
    } catch (error) {
      console.error("Error fetching voucher status:", error);
      Alert.alert("Error", "Failed to check voucher status");
    }
  };

  const handleChange = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const handleSubmit = async () => {
    if (Object.values(formData).some((field) => field.trim() === "")) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      const response = await client.post("/api/student/voucherRequest", {  ...formData ,
        stop: selectedStop,
        route: selectedRoute,
      });

      if (response.data.success) {
        Alert.alert("Success", `Voucher Applied! Your Form No: ${formNumber}`);
        setIsApplied(true);
      } else {
        Alert.alert("Error", response.data.message || "Something went wrong");
      }
    } catch (error) {
      console.error("Error submitting form:", error.message);
      Alert.alert("Error", "Failed to submit voucher request");
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await client.put(`/api/student/UpdatesemesterForVoucher/${formData.reg_no}`, {
        semester: formData.semester, // Send updated semester
      });

      if (response.data.success) {
        Alert.alert("Success", "Semester updated successfully!");
        setOriginalSemester(formData.semester); // Update stored semester
      } else {
        Alert.alert("Error", response.data.message);
      }
    } catch (error) {
      console.error("Error updating semester:", error.message);
      Alert.alert("Error", "Failed to update semester");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Backbutton/>
      <Text style={styles.header}>APPLY</Text>
      <Text style={styles.label}>Form No: {formNumber}</Text>

      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter Name"
        value={formData.student_name}
        onChangeText={(value) => handleChange("name", value)}
        editable={!isApplied}
      />

      <Text style={styles.label}>Reg No</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter Reg No"
        value={formData.reg_no}
        onChangeText={(value) => handleChange("regNo", value)}
        editable={!isApplied}
      />

      <Text style={styles.label}>CNIC</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter CNIC"
        keyboardType="numeric"
        value={formData.cnic}
        onChangeText={(value) => handleChange("cnic", value)}
        editable={!isApplied}
      />

      <Text style={styles.label}>Mobile</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter Mobile"
        keyboardType="phone-pad"
        value={formData.mobile}
        onChangeText={(value) => handleChange("mobile", value)}
        editable={!isApplied}
      />

      <Text style={styles.label}>Department</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={formData.department}
          onValueChange={(value) => handleChange("department", value)}
          style={styles.picker}
          enabled={!isApplied}
        >
          <Picker.Item label="Select Department" value="" />
          {departments.map((dept, index) => (
            <Picker.Item key={index} label={dept} value={dept} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Semester</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={formData.semester}
          onValueChange={(value) => handleChange("semester", value)}
          style={styles.picker}
        >
          <Picker.Item label="Select Semester" value="" />
          {semesters.map((sem, index) => (
            <Picker.Item key={index} label={sem} value={sem} />
          ))}
        </Picker>
      </View>

      <Text style={styles.label}>Father Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter Father Name"
        value={formData.father_name}
        onChangeText={(value) => handleChange("fatherName", value)}
        editable={!isApplied}
      />
   <Text style={styles.label}>Select Your Nearest Stop</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedStop}
          onValueChange={(value) => handleStopChange(value)}
          style={styles.picker}
          enabled={!isApplied}
        >
          <Picker.Item label="Select Stop" value="" />
          {stopsFromBackend.map((stop, index) => (
  <Picker.Item 
    key={index} 
    label={`${stop.stop_name} - (${stop.end_location})`} 
    value={stop.stop_name} 
    
  />
))}

        </Picker>
      </View>
      {!isApplied ? (
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>ADD</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity 
          style={[styles.button, formData.semester === originalSemester && styles.disabledButton]} 
          onPress={handleUpdate} 
          disabled={formData.semester === originalSemester}
        >
          <Text style={styles.buttonText}>UPDATE</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
  },
  input: {
    backgroundColor: "#F4F4F4",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    width: "100%",
    marginTop: 5,
  },
  pickerContainer: {
    backgroundColor: "#F4F4F4",
    borderRadius: 8,
    marginTop: 5,
  },
  picker: {
    width: "100%",
  },
  button: {
    backgroundColor: "#9C7BEA",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
});

export default ApplyVoucher;
