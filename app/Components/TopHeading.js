import { StyleSheet, Text, View } from 'react-native'
import React from 'react'

const TopHeading = ({title}) => {
  return (
    <View>
      <Text style={styles.heading}>{title}</Text>
    </View>
  )
}

export default TopHeading

const styles = StyleSheet.create({
    heading:{
        textAlign:'center',
        fontSize:24,
       fontFamily:'bold',
       marginTop:'10%',
       marginBottom:'7%',
       lineHeight:28.13,
        letterSpacing:0,
        // fontWeight:'800',
    
    }
})