import { Dimensions, StyleSheet, Text, View ,TouchableOpacity} from 'react-native'
import React from 'react'
import Styles from './Style'
import TopHeading from '../Components/TopHeading'
import DriverViewContainer from '../Components/driverViewContainer'
import Backbutton from '../Components/backbutton'
import { Ionicons } from '@expo/vector-icons'
import TopComponent from '../Components/TopComponent'

const ViewDriver = ({navigation}) => {
  return (
    <View style={styles.container}>
      
      <TopComponent title="View Driver"/>
      <DriverViewContainer/>
    </View>
  )
}


export default ViewDriver

const styles = StyleSheet.create({
  container:{
    height:Dimensions.get('window').height,
    backgroundColor:'#FFFFFF',
    alignItems:'center'
  }
})