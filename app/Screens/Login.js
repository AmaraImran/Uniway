import { StatusBar, StyleSheet, Text, View,ActivityIndicator,ScrollView, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import Styles from './Style'
import { Alert } from 'react-native'
import TopHeading from '../Components/TopHeading'
import Inputfield from '../Components/Inputfield'
import Button from '../Components/button'
import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import client from '../backend/Api/client'
import Backbutton from '../Components/backbutton'
import { Ionicons } from '@expo/vector-icons'
import TopComponent from '../Components/TopComponent'
import { useEffect } from 'react'

const Login = ({navigation,route }) => {
  const[secureText,setSecuretext]=useState(true)
const [email,setemail]=useState('')
const[password,setpassword]=useState('')
const[loading,setloading]=useState(false)
const role = route.params?.role;
const submit = async () => { // ✅ Make the function async
  if (!email || !password || !role) {
    Alert.alert('Error', 'Please enter Email and Password');
    return;
  }
  setloading(true);
  try {
    const loginRoute =
      role === 'admin' ? '/api/admin/LoginAdmin'
      : role === 'driver' ? '/api/driver/DriverLogin'
      : '/api/student/loginStudent';
    const response = await client.post(loginRoute, { email, password, role });

    if (response.data.success) {
      Alert.alert('Success', 'Login successful');
      const { token, role } = response.data;
      await AsyncStorage.setItem('email',email);
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('role', role);

      Alert.alert('Success', `Login successful as ${role}`);
      setemail("")
      setpassword("")
    if (role === 'student') {
      navigation.navigate('StudentScreen');
    } else if (role === 'admin') {
      navigation.navigate('adminDashboard');}
    else if (role === 'driver') 
      {
      navigation.navigate('DriverScreen');
    }

  
    } else {
      Alert.alert('Error', response.data.message || 'Invalid credentials');
    }
  } catch (error) {
    console.error('Login error:', error.message);
   
    Alert.alert('Error', 'Login failed. Please try again.');
  }
  finally{
    setloading(false)
  }
};
useEffect(() => {
  const loadUserData = async () => {
    try {
      await AsyncStorage.removeItem('password');
      const savedEmail = await AsyncStorage.getItem('email');
      if (savedEmail) setemail(savedEmail);
    } catch (error) {
      console.error('Error loading saved user data:', error.message);
    }
  };

  loadUserData();
}, []);


  return (
    <ScrollView>
  <View style={Styles.Maincontainer}>
  <TopComponent title="Log In"/>


  <StatusBar />
  


       <Inputfield placeholder="Email" title="Enter Email"  value={email}
        onChangeText={setemail}/>
       <Inputfield placeholder="Password" title="Enter Password" value={password} onChangeText={setpassword} secureTextEntry={secureText} iconName={secureText?'eye':'eye-off'} onIconPress={()=>setSecuretext(!secureText)}/>
      {/* {(loading) ?
        <Text>Failed to login</Text> :
        <Text>Loading...</Text>
      }
       <Button title="Log In" onpress={submit}/> */}

{loading ? (
        <ActivityIndicator size="large" color="#0000ff" style={{ marginVertical: 20}} />
      ) : (
        <Button title="Log In" onpress={submit} />
      )}
    </View>
    </ScrollView>
  )
}

export default Login

const styles = StyleSheet.create({
  headerContainer: {
    width: '100%',
    paddingVertical: 20, 
    alignItems: 'center',
    justifyContent:'center',
    position: 'relative',
    marginBottom: 10, 
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 30, 
    padding: 8,
    borderRadius: 50,
    backgroundColor: '#f2f2f2',
  },
  headerTitle: {
    fontSize: 24,
    // marginTop:'10%',
    // marginBottom:'7%',
    lineHeight:28.13,
     letterSpacing:0,
    // fontWeight: 'bold',

    fontFamily: 'bold', 
  },
});
