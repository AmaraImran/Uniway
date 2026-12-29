import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Alert } from 'react-native';
import client from '../backend/Api/client';
import { CommonActions } from '@react-navigation/native';  // ✅ Add this import

const Logout = async (navigation) => {
    try {
       
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('role');

        Alert.alert('Success', 'You have been logged out');

        
        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: 'Roles' }],
            })
        );
    } catch (error) {
        console.error('Logout error:', error);
        Alert.alert('Error', 'Logout failed, please try again.');
    }
};

export default Logout;
