import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import client from '../../backend/Api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import SendLocation from './SendLocation';


const AssignedRouteScreen = ({navigation}) => {
    const[data,setdata]=useState([])
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
const [error, setError] = useState('');
const[id,setid]=useState(null)
    useEffect(() => {
        const AssignedBus = async () => {
          try {
            const token=await AsyncStorage.getItem("token")
          
              const  decodedtoken=jwtDecode(token)
                console.log(decodedtoken.id)
                setid(decodedtoken.id)
        const res = await client.get(`/api/driver/seeAssignedBusDuty/${decodedtoken.id}`);
        console.log("data", res.data);
            if (res.data.assigned === false) {
              setMessage(res.data.message);
              setdata(null);
            } else {
              setdata(res.data);
              setMessage('');
            }
          } catch (err) {
            console.log(err);
            setError('Failed to load data');
          } finally {
            setLoading(false);
          }
        };
        AssignedBus();
      }, []);
  return (
    
    <View style={styles.container}>
      <SendLocation driverId={id}/>
      <Text style={styles.title}>ASSIGNED ROUTE</Text>

      <View style={styles.card}>
        {message ? (
          <Text style={styles.label}>{message}</Text>
        ) : (
          <>
        <TouchableOpacity style={styles.busButton}>
          <Icon name="bus" size={16} color="black" />
          <Text style={styles.busText}>{data?.bus?.bus_number}</Text>
        </TouchableOpacity>

        <Text style={styles.label}>
          Live Location: <Text style={styles.link}>MDA</Text>
        </Text>

        <Text style={styles.label}>
          Driver: <Text style={styles.driverName}>{data?.driver?.fullname}</Text>
        </Text>

        <TouchableOpacity onPress={()=>navigation.navigate('AssignedRouteDetails')}>
          <Text style={styles.moreText}>More ➤</Text>
        </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};



export default AssignedRouteScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  busButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eee',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  busText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 5,
  },
  driverName: {
    fontWeight: 'normal',
  },
  link: {
    color: 'purple',
    fontWeight: 'bold',
  },
  moreText: {
    color: 'purple',
    textAlign: 'right',
    marginTop: 10,
  },
  tabBar: {
    backgroundColor: 'purple',
    paddingBottom: 5,
  },
  tabBarLabel: {
    fontSize: 12,
    marginBottom: 5,
  },
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});