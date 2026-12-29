import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useState,useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { jwtDecode } from 'jwt-decode'

const StudentHome = () => {
  const[regNo,setRegNo]=useState("")
    const[user,setuser]=useState("")
    useEffect(() => {
      const getUserData = async () => {
          try {
              const token = await AsyncStorage.getItem("token");
              const userRole = await AsyncStorage.getItem("role");
  
              if (token) {
                  const decodedToken = jwtDecode(token);
                  setuser(decodedToken.Name); 
                // Extracting fullName from token
                setRegNo(decodedToken.regNo)
                  
              }
          } catch (error) {
              console.error("Error retrieving token:", error);
              Alert.alert("Error", "Failed to retrieve user data");
          }
      };
      getUserData();
    }, []);
  return (
    <View>
      <Text style={{textAlign:'center',textAlignVertical:'center',fontFamily:'bold',color:'purple',fontSize:24}}> Welcome,{user} 👋 </Text>
      <Text style={{fontSize:16,textAlign:'center'}}>{regNo}</Text>
    </View>
  )
}

export default StudentHome

const styles = StyleSheet.create({})