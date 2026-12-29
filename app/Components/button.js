import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { widthPercentageToDP as wp } from 'react-native-responsive-screen'
import React from 'react'

const Button = ({title,onpress}) => {
  return (
    <View  >
     <TouchableOpacity style={styles.btn} onPress={onpress}>
        <Text style={{textAlign:'center',fontFamily:'medium'}}>
            {title}
        </Text>
     </TouchableOpacity>
    </View>
  )
}

export default Button

const styles = StyleSheet.create({
    btn:{
       
        marginTop:'5%',
        width:wp('90%'),
        height:52,
        backgroundColor:'#9174D1',
       paddingVertical:15,
        elevation:12,
        shadowOffset:{width:0,height:4},
        shadowOpacity:0.5,
        shadowRadius:12,
        borderRadius:'3%',
        marginBottom:'5%',
       
        

    
    }
})