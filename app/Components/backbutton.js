import { StyleSheet, Text, View ,TouchableOpacity} from 'react-native'
import React from 'react'
import { useNavigation } from '@react-navigation/native'
import { Ionicons } from "@expo/vector-icons";


const Backbutton = ({style}) => {
    const navigation=useNavigation()
  return (
      <TouchableOpacity style={[styles.optional]} onPress={() => navigation.goBack()}>
           {/* <Text style={styles.backText}>←</Text> */}
           <Ionicons name="arrow-back" size={30} color="black"  />
         </TouchableOpacity>
   
  )
}

export default Backbutton

const styles = StyleSheet.create({
    
      backText: {
        fontSize: 30,
        fontWeight: "bold",
      },
})