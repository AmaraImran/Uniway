import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import AdminHome from './AdminHome'
import { FontAwesome5, Ionicons } from '@expo/vector-icons'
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
import LiveMap from './LiveMap'

const Tab=createBottomTabNavigator()
const StudentScreen = ({ navigation }) => {
    const [regNo, setRegNo] = useState("");
    const [user, setUser] = useState("");
    const [id, setId] = useState(null); 

    useEffect(() => {
        const getUserData = async () => {
            try {
                const token = await AsyncStorage.getItem("token");

                if (token) {
                    const decodedToken = jwtDecode(token);
                    setUser(decodedToken.Name); 
                    setRegNo(decodedToken.regNo);
                    setId(decodedToken.id); 
                }
            } catch (error) {
                console.error("Error retrieving token:", error);
                Alert.alert("Error", "Failed to retrieve user data");
            }
        };
        getUserData();
    }, []);

    console.log("Student ID:", id);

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
         
            <Tab.Screen name="Profile" component={Profile}  initialParams={{ id,role: "student" }} options={{
                tabBarIcon: () => <Icon name='user' color={'white'} size={16} />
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
            <Tab.Screen name="LiveLocation" component={LiveMap} options={{
                tabBarIcon:()=><Ionicons name='location' color={'white'} size={16}/>
            }} />

            <Tab.Screen name="Voucher" component={Voucher} initialParams={{ id }} options={{
                tabBarIcon: () => <FontAwesome5 name="percent" color={'white'} size={16} />
            }} />

            <Tab.Screen name="Route" component={ViewRoutes} options={{
                tabBarIcon:()=><Icon name='truck' color={'white'} size={16}/>
            }}/>
          
        </Tab.Navigator>
    );
}


export default StudentScreen

const styles = StyleSheet.create({})