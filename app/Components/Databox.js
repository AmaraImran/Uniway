import { StyleSheet, Text, View } from 'react-native'
import { widthPercentageToDP as wp ,heightPercentageToDP as hp } from 'react-native-responsive-screen'
import React from 'react'
import { Icon } from 'react-native-vector-icons/FontAwesome'
import MaterialIcon from 'react-native-vector-icons/MaterialIcons'
import { useNavigation, useRoute } from '@react-navigation/native'
import {TouchableOpacity} from 'react-native'
import client from '../backend/Api/client'
const Databox = ({name,email,phone,city,bus_number,id}) => {
  const editdriver={name,email,phone,city,bus_number,id}
const route=useRoute()
const isupdating=route.params.isupdating||false
  const navigation=useNavigation()
  console.log(id)
  const handleDelete=async(id)=>{

    try {
      const response = await client.delete(`/api/admin/DeleteDriver/${id}`,{id});
      if (response.data.success) {
        alert("Success", "Driver deleted successfully.");
      } else {
        Alert.alert("Error", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to delete driver.");
    }
  };
  
  return (
    <View style={{width:wp(90),backgroundColor:'#F1F1F2',padding:10,marginBottom:'5%',marginHorizontal:'5%'}}>
     {isupdating && (
  <View style={{ flexDirection: "row", alignItems: "center" ,justifyContent:'space-around',padding:2}}>
    {/* Edit Button */}
    <TouchableOpacity onPress={() => navigation.navigate("Updatedriver", { id: editdriver.id })} style={styles.editIcon}>
      <MaterialIcon name="edit" color={"black"} size={20} />
    </TouchableOpacity>

    {/* Delete Button */}
    <TouchableOpacity onPress={() => handleDelete(editdriver.id)} style={styles.deleteIcon}>
      <MaterialIcon name="delete" color={"purple"} size={20} />
    </TouchableOpacity>
  </View>
)}

      <Text style={styles.text}>Name:{name}</Text>
      <Text style={styles.text}>email:{email}</Text>
        <Text style={styles.text}>Phone:{phone}</Text>
        <Text style={styles.text}>Address:{city}</Text>
      
      <Text style={styles.text}>busnumber:{bus_number}</Text>
    </View>
  )
}

export default Databox

const styles = StyleSheet.create({
    text:{fontWeight:'700'}
})

