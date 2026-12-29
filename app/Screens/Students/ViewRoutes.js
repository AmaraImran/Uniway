import { View, Text ,StyleSheet} from 'react-native'
import React, { useEffect, useState } from 'react'
import client from '../../backend/Api/client'
import { FlatList } from 'react-native'
import TopHeading from '../../Components/TopHeading'
const ViewRoutes = () => {
    const[routes,setroutes]=useState([])
    useEffect(()=>{
        const getRouteData=async()=>{
            const res=await client.get("/api/student/getallStops")
            setroutes(res.data.data || [])
        }
        getRouteData()
    },[])
   
  return (
    <View style={{padding:15,backgroundColor:"#fff",flex:1}}>
      
     <TopHeading title="View Routes Info"/>
      <FlatList
          data={routes}
          keyExtractor={(item, index) => `${item.route_id}-${item.stop_name}-${index}`}
          renderItem={({ item }) => (
            <View style={styles.routeCard}>
              <Text style={styles.routeText}>{item.route_name}</Text>
              <Text style={styles.routeDetails}>Stop: {item.stop_name}</Text>
              <Text style={styles.routeDetails}>Destination: {item.end_location}</Text>
             
            </View>
          )}
        />
    </View>
  )
}

export default ViewRoutes
const styles = StyleSheet.create({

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
});