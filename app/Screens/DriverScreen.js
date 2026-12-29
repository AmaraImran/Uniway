import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import AdminHome from './AdminHome'
import { FontAwesome5 } from '@expo/vector-icons'
import { Alert } from 'react-native'
import Logout from './Logout'
import Voucher from './Students/VoucherSystem'
import StudentHome from './Students/StudentHome'
import Profile from './Students/StudentProfile'
import  Icon  from 'react-native-vector-icons/Feather'
import { useEffect,useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { jwtDecode } from 'jwt-decode'
import ViewRoutes from './Students/ViewRoutes'
import AssignedRouteScreen from './Driver/assignedRoute'
import DriverMapScreen from './Driver/DriverMapScreen'
import DriverProfile from './Driver/DriverProfile'
const Tab=createBottomTabNavigator()
const DriverScreen = ({ navigation }) => {
    const [regNo, setRegNo] = useState("");
    const [user, setUser] = useState("");
    const [id, setId] = useState(null); 

    useEffect(() => {
        const getUserData = async () => {
            try {
                const token = await AsyncStorage.getItem("token");

                if (token) {
                    const decodedToken = jwtDecode(token);
                    setUser(decodedToken.fullName); 
                    
                    setId(decodedToken.id); 
                }
            } catch (error) {
                console.error("Error retrieving token:", error);
                Alert.alert("Error", "Failed to retrieve user data");
            }
        };
        getUserData();
    }, []);

    console.log("Driver ID:", id);

    if (id === null) {
        return <View><Text>Loading...</Text></View>;
    }

    return (
        <Tab.Navigator 
            key={id} 
            screenOptions={{
                headerShown: false,
                tabBarStyle: { backgroundColor: '#9174D1', height: '10%', justifyContent: 'center', alignItems: 'center' },
                tabBarLabelStyle: { color: 'white', fontSize: 14, fontWeight: 'bold' }
            }}
        >
         
         <Tab.Screen name="AssignedRoute" component={AssignedRouteScreen} options={{
                tabBarIcon:()=><Icon name='truck' color={'white'} size={16}/>
            }}/>
         <Tab.Screen name="Profile" component={DriverProfile} initialParams={{ id:id }} options={{
                tabBarIcon: () => <Icon name='user' color={'white'} size={16} />
            }} />
             <Tab.Screen name="Location" component={DriverMapScreen} initialParams={{ id:id,role: "driver" }} options={{
                tabBarIcon: () => <Icon name='map' color={'white'} size={16} />
            }} />
            <Tab.Screen name="Logout" component={View} initialParams={{ id }} options={{
                tabBarIcon: () => <FontAwesome5 name='sign-out-alt' size={16} color={'white'} />,
                tabBarButton: (props) => (
                    <TouchableOpacity
                        {...props}
                        onPress={() => {
                            Alert.alert(
                                'Logout',
                                'Are you sure you want to exit?',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'OK', onPress: () => Logout(navigation) }
                                ]
                            );
                        }}
                    />
                )
            }} />

        
           
           
        </Tab.Navigator>
    );
}


export default DriverScreen

const styles = StyleSheet.create({})