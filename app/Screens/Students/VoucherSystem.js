import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import client from "../../backend/Api/client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import Backbutton from "../../Components/backbutton";

const Voucher = ({ navigation }) => {

  
    
 
  return (
    <View style={styles.container}>
      
      <Text style={styles.header}>VOUCHER{"\n"}SYSTEM!!</Text>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("ApplyVoucher")}>
        <Text style={styles.buttonText}>New Apply</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("ApplicationStatus")}>
        <Text style={styles.buttonText}>Application Status</Text>
      </TouchableOpacity>

      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 40,
  },
  button: {
    backgroundColor: "#F4F4F4",
    paddingVertical: 15,
    paddingHorizontal: 80,
    borderRadius: 10,
    marginVertical: 10,
    width: "80%",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    height: 60,
    backgroundColor: "#9C7BEA",
    alignItems: "center",
    justifyContent: "center",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  bottomText: {
    color: "#fff",
    fontSize: 16,
  },
});

export default Voucher;