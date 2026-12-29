import { Dimensions, StyleSheet, Text, View ,TouchableOpacity,Alert} from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5'; // Correct Import

import AdminHome from './AdminHome';
import Logout from './Logout';

const Tab = createBottomTabNavigator();

const AdminScreen = ({navigation}) => {
  return (
    <Tab.Navigator style={{height:Dimensions.get('window').height}}
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#9174D1',
          justifyContent: 'center',
          alignItems: 'center',
          height:'8%'
      
        
        },
        tabBarActiveTintColor: '',
        tabBarLabelStyle: {
          fontSize: 14,
          color:'white',
          fontWeight: 'bold',
          paddingBottom:5
        },
        headerShown:false
      }}
    >
      <Tab.Screen
        name="Home"
        component={AdminHome}
        options={{
          tabBarActiveBackgroundColor: '#9174D1',
        
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="home" size={16} color={'white'} />
          ),
        }}
      />
  
     
       <Tab.Screen
        name="LogOut"
        component={View} 
        options={{
          tabBarIcon: ({ color, size }) => (
            <FontAwesome5 name="sign-out-alt" size={16} color={'white'} />
          ),
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => {
                Alert.alert(
                  'Logout',
                  'Are you sure you want to logout?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Yes', onPress: () => Logout(navigation) },
                  ]
                );
              }}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default AdminScreen;

const styles = StyleSheet.create({});
