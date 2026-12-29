
import { StyleSheet, Text, View, ScrollView, StatusBar, ActivityIndicator, Dimensions } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useRoute } from '@react-navigation/native';
import TopHeading from '../Components/TopHeading';
import Inputfield from '../Components/Inputfield';
import client from '../backend/Api/client';
import Styles from './Style';
import Button from '../Components/button';
import { FontAwesome5 } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Backbutton from '../Components/backbutton';
import TopComponent from '../Components/TopComponent';
const UpdateDriver = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { id } = route.params;
  const [driverData, setDriverData] = useState(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDriverData = async () => {
      try {
        const res = await client.get(`/api/admin/getDriversbyId/${id}`);
        console.log(res.data);
        setDriverData(res.data); 
      } catch (error) {
        console.error('Error fetching driver data:', error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDriverData();
  }, [id]);
const updatedriverData=async ()=>{
  try {
    const res=await client.patch(`/api/admin/Updatedriver/${id}`,driverData);
    console.log(res.data)
    setDriverData(res.data)
    alert("Driver data updated successfully!");
  } catch (error) {
    console.log(error)
    alert("Error",error.message)
  }
}

  return (
 
    <View style={Styles.Maincontainer}>
    <TopComponent title="Update Driver"/>
        <StatusBar />
        =
           <ScrollView >
        {loading ? (

          <ActivityIndicator size="large" color="#0000ff" />
        ) : driverData ? (
          <>
            <Inputfield
              title="Driver Name"
              placeholder="Driver Name"
              value={driverData.fullname || ""}
                onChangeText={(text) => setDriverData({ ...driverData, fullname: text })
              } 
            />
            <Inputfield
              title="Driver Email"
              placeholder="Driver Email"
              value={driverData.email || ""}
              onChangeText={(text) => setDriverData({ ...driverData, email: text })}
            />
            <Inputfield
              title="Driver Phone"
              placeholder="Driver Phone"
              value={driverData.phone || ""}
              onChangeText={(text) => setDriverData({ ...driverData, phone: text })}
              
            />
            <Inputfield
              title="City"
              placeholder="City"
              value={driverData.city || ""}
              onChangeText={(text) => setDriverData({ ...driverData, city: text })}
              
            />
            {/* <Inputfield
              title="Bus Number"
              placeholder="Bus Number"
              value={driverData.bus_number || "Not Assigned"} 
              onChangeText={(text) => setDriverData({ ...driverData, bus_number: text })}
             
            /> */}
          </>
        ) : (
          <Text style={{ textAlign: 'center', marginTop: 20 }}>Driver not found.</Text>
        )}
        <Button title="Update" onpress={()=>updatedriverData()}/>
          
    </ScrollView>
      </View>
  );
};

export default UpdateDriver;

const styles = StyleSheet.create({
  container: {
    height: Dimensions.get('window').height,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  }
});