import { Image, StyleSheet, Text, View } from 'react-native'
import { widthPercentageToDP as wp ,heightPercentageToDP as hp} from 'react-native-responsive-screen'
import { TouchableOpacity } from 'react-native'
import React from 'react'

const DriverCard = ({text,onpress,image}) => {
  return (
   <TouchableOpacity style={styles.container} onPress={onpress}>
    
        <Image source={image} style={{height:40,width:40,borderRadius:50}}/>
        <Text>{text}</Text>
    
   </TouchableOpacity>
  )
}

export default DriverCard

const styles = StyleSheet.create({
    container:{
        flexDirection:'row',
        height:hp(10),
        width:wp(90),
        backgroundColor:'#F1F1F2',
        marginVertical:'2%',
        marginHorizontal:'5%',
        gap:10,
        borderRadius:'3%',
        padding:'3%',
        // justifyContent:'center',
        alignItems:'center',
    }
})