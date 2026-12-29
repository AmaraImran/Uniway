import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SignUp from './Screens/SignUp';
import { useFonts } from 'expo-font';
import Login from './Screens/Login';
import Landing from './Screens/Landing';
import Roles from './Screens/Roles';
import { useEffect, useState } from 'react';

import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import WelcomeScreen from './Screens/Landing';
import AdminScreen from './Screens/AdminScreen';
import AdminHome from './Screens/AdminHome';
import RegisterDriver from './Screens/RegisterDriver';
import ViewDriver from './Screens/ViewDriver';
import Updatedriver from './Screens/Updatedriver';
// import AddStop from './Screens/ManageStops';
// import ManageShuttles from './Screens/ManageShuttles';
import AddBuses from './Screens/Addbus';
import ManageRoute from './Screens/Manageroutes';
import StudentScreen from './Screens/StudentScreen';
import ApplyVoucher from './Screens/Students/ApplyVoucher';
import Status from './Screens/Students/CheckStatus';
import ManageVouchers from './Screens/ManageVouchers';
import ChangePasswordScreen from './Screens/Students/ChangePassword';
import DriverScreen from './Screens/DriverScreen';
import AssignedRouteDetails from './Screens/Driver/AssignedRouteDetails';
import LiveMap from './Screens/LiveMap';
import AllBusesLocation from './Screens/AllBusesLocation';
import AddPlaceScreen from './Screens/AddPlaceScreen';


const stack=createStackNavigator()
const navigationRef = createNavigationContainerRef();

function App() {
  const [navigationReady, setNavigationReady] = useState(false);

  useEffect(() => {
    if (!navigationReady) return undefined;
    let active = true;
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const role = await AsyncStorage.getItem('role');
        const screenByRole = {
          student: 'StudentScreen',
          admin: 'adminDashboard',
          driver: 'DriverScreen',
        };
        const screen = screenByRole[role];

        if (active && token && screen) {
          navigationRef.navigate(screen);
        }
      } catch (error) {
        console.error('Error checking saved login:', error.message);
      }
    };

    void checkLoginStatus();
    return () => {
      active = false;
    };
  }, [navigationReady]);
  const[loadingFont,error]=useFonts({
 light:require('./assets/fonts/Orbitron Light.otf'),
 bold:require('./assets/fonts/Orbitron Bold.ttf'),
 medium:require('./assets/fonts/Orbitron Medium.otf'),
  })
  if (!loadingFont && !error) {
    return null;
  }

  return (
    
 <NavigationContainer
  ref={navigationRef}
  onReady={() => setNavigationReady(true)}
 >
<stack.Navigator screenOptions={{headerShown:false}} initialRouteName='Landing'>
  <stack.Screen name="Landing" component={WelcomeScreen} />
  <stack.Screen name="Roles" component={Roles} />
  <stack.Screen name="Login" component={Login} />
  <stack.Screen name="SignUp" component={SignUp} />
  <stack.Screen name="AdminHome" component={AdminHome}/>
  <stack.Screen name="RegisterDriver" component={RegisterDriver}/>
  <stack.Screen name="adminDashboard" component={AdminScreen}/>
  <stack.Screen name='Viewdriver' component={ViewDriver}/>
  <stack.Screen name='Updatedriver' component={Updatedriver}/>
  {/* <stack.Screen name="Addstop" component={AddStop}/> */}
  {/* <stack.Screen name='manageshuttle' component={ManageShuttles}/> */}
  <stack.Screen name="Addbus" component={AddBuses}/>
  <stack.Screen name="ManageRoute" component={ManageRoute}/>
  <stack.Screen name="StudentScreen" component={StudentScreen}/>
  <stack.Screen name='ApplyVoucher' component={ApplyVoucher}/>
  <stack.Screen name='ApplicationStatus' component={Status}/>
  <stack.Screen name="changePassword" component={ChangePasswordScreen}/>
  <stack.Screen name='ManageVouchers' component={ManageVouchers}/>
  <stack.Screen name="DriverScreen" component={DriverScreen}/>
  <stack.Screen name="AssignedRouteDetails" component={AssignedRouteDetails}/>
  <stack.Screen name='AllBusesLocation' component={AllBusesLocation}/>
  <stack.Screen name='AddPlaceScreen' component={AddPlaceScreen}/>
  <stack.Screen name="Livemap" component={LiveMap}/>


</stack.Navigator>


</NavigationContainer> 

  
  
  )
}

export default App
