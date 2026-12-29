
import { StyleSheet, Text, View, Image, SafeAreaView } from 'react-native';
import React from 'react';
import Styles from './Style';
import Rolebtn from '../Components/Rolebtn';
import TopHeading from '../Components/TopHeading';
import Button from '../Components/button';
import { ScrollView } from 'react-native-web';

const Roles = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
    
      <Image
        source={require('../assets/Pictures/bus4.png')} 
        style={styles.image}
        resizeMode="contain"
      />
      <TopHeading title="I AM A" />

      
      <Rolebtn role="Driver" onpress={() => navigation.navigate('Login', { role: 'driver' })} />
      <Rolebtn role="Student" onpress={() => navigation.navigate('Login', { role: 'student' })} />
      <Rolebtn role="Admin" onpress={() => navigation.navigate('Login', { role: 'admin' })} />

      <Button title="SIGN UP" style={{ marginTop: '5%' }} onpress={() => navigation.navigate('SignUp')} />
      
    </SafeAreaView>
  );
};

export default Roles;

const styles = StyleSheet.create({
  container: {
    
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  image: {
    width: '70%',
    height: '40%',
  },
});

