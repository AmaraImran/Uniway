import { Alert, FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useState, useEffect } from 'react';
import client from '../backend/Api/client';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';

const DriverViewContainer = () => {
    const [data, setData] = useState([]);
    const navigation = useNavigation();
    const route = useRoute();
    // const isUpdating = route.params?.isUpdating || false;
    
    const getDriverData = async () => {
        try {
            const res = await client.get("/api/admin/getDrivers");
            console.log(res.data);
            setData(res.data);
        } catch (error) {
            Alert.alert("Error", "Failed to fetch drivers");
        }
    };

    useEffect(() => {
        getDriverData();
    }, []);

    const handleDelete = async (id) => {
        try {
            const response = await client.delete(`/api/admin/DeleteDriver/${id}`);
            if (response.data.success) {
                Alert.alert("Success", "Driver deleted successfully.");
                setData(data.filter(driver => driver.id !== id));
            } else {
                Alert.alert("Error", response.data.message);
            }
        } catch (error) {
            Alert.alert("Error", "Failed to delete driver.");
        }
    };

    return (
        <View>
            <FlatList  
                data={data}
                keyExtractor={(item) => item.id.toString()}  
                renderItem={({ item }) => (
                    <View style={styles.container}>
                        {(
                            <View style={styles.actionsContainer}>
                                <TouchableOpacity onPress={() => navigation.navigate("Updatedriver", { id: item.id })} style={styles.editIcon}>
                                    <MaterialIcon name="edit" color={"black"} size={20} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteIcon}>
                                    <MaterialIcon name="delete" color={"purple"} size={20} />
                                </TouchableOpacity>
                            </View>
                        )}
                        <Text style={styles.text}>Name: {item.fullname}</Text>
                        <Text style={styles.text}>Email: {item.email}</Text>
                        <Text style={styles.text}>Phone: {item.phone}</Text>
                        <Text style={styles.text}>Address: {item.city}</Text>
                        
                    </View>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: wp(90),
        backgroundColor: '#F1F1F2',
        padding: 10,
        marginBottom: '5%',
        marginHorizontal: '5%',
    },
    actionsContainer: {
        flexDirection: "row", 
        alignItems: "center", 
        justifyContent: 'space-around', 
        padding: 2,
    },
    text: {
        fontWeight: '700',
    },
    editIcon: {
        padding: 5,
    },
    deleteIcon: {
        padding: 5,
    },
});

export default DriverViewContainer;
