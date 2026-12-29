import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Icon from 'react-native-vector-icons/FontAwesome';

const Rolebtn = ({role,onpress}) => {
  return (
    <TouchableOpacity style={styles.btn} onPress={onpress}>
        <Text style={{marginLeft:'20%'}}>
         {role} 
        </Text>
        <View>
            <Icon  name='arrow-right' size={30} style={{marginLeft:50,marginRight:'8%'}}/>
        </View>
    </TouchableOpacity>
  )
}

export default Rolebtn

const styles = StyleSheet.create({
    btn:{
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'center',
        backgroundColor: 'white',
        padding:'3%',
       width:Dimensions.get('window').width*0.6,
        borderRadius: 50,
borderColor:'purple',
borderWidth:1.5,
marginBottom:'5%'
    }
})