import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import TopHeading from '../Components/TopHeading';
import Button from '../Components/button';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { Dimensions } from 'react-native';
// import Mylocation from './MyLocationn';
const {height,width}=Dimensions.get('window')
console.log(height,width)
export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/Pictures/bus4.png')} 
        style={styles.image}
        resizeMode="contain"
      />

      <TopHeading title="BEGIN YOUR JOURNEY NOW" />

     <Text style={styles.description}>
        Plan and track journeys across all buses. Be on time and never miss your bus again.
      </Text>

      <Button title="GET STARTED" onpress={()=>navigation.navigate('Roles')} />
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff', 
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: '7%',
  },
  image: {
    width: wp('80%'),
    height: hp('50%'),
    top: "51px",
    left: "-224px"
    
  },
  description: {
    color: '#4D5358',
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 20,
  },
});

