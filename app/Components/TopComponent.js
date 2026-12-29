import { StyleSheet, Text, View } from 'react-native'
import Backbutton from './backbutton'
import React from 'react'

const TopComponent = ({title}) => {
  return (
    <View style={styles.headerContainer}>
    <View style={styles.backButton}>
      <Backbutton />
    </View>
    <Text style={styles.headerTitle}>{title}</Text>
  </View>

  )
}

export default TopComponent

const styles = StyleSheet.create({
    headerContainer: {
        width: '100%',
        height: 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        position: 'relative',
      },
      backButton: {
        position: 'absolute',
        left: 20,
      },
     
      headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
      },
})