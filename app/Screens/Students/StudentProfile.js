
import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Image,
    TouchableOpacity,
    StyleSheet
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import client from '../../backend/Api/client';
import { useRoute } from '@react-navigation/native';

const Profile = ({ navigation }) => {
    const route = useRoute();
    const id = route.params?.id; 
    const role = route.params?.role; 
    const [data, setData] = useState(null);
    const [profileImage, setProfileImage] = useState(null);

   
    const getUserData = async () => {
        try {
            const res = await client.get(`/api/student/get/${id}`);

            setData(res.data);
            if (res.data.profile_url) {
                setProfileImage(res.data.profile_url);
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    };

    useEffect(() => {
        getUserData();
    }, []);

    const handleImagePicker = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
            uploadImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (imageUri) => {
        if (!imageUri) return;

        const formData = new FormData();
        formData.append("image", {
            uri: imageUri,
            type: "image/jpeg",
            name: `profile_${id}.jpg`,
        });

        try {
            const res = await client.put(`/api/student/uploadImage/${id}`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            if (res.data.imageUrl) {
                setProfileImage(res.data.imageUrl);
                console.log("Image uploaded successfully:", res.data.imageUrl);
            }
        } catch (error) {
            console.error("Error uploading image:", error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>PROFILE</Text>

            <TouchableOpacity onPress={handleImagePicker} style={styles.imageContainer}>
                <Image
                
                    // source={{ uri: profileImage }}
                    source={
                        profileImage
                            ? { uri: profileImage }
                            : require('../../assets/Pictures/avatar.jpeg') 
                    }
                    style={styles.profileImage}
                />
            </TouchableOpacity>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput style={styles.input} value={data?.fullName || ''} editable={false} />
            </View>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Username / Email</Text>
                <TextInput style={styles.input} value={data?.email || ''} editable={false} />
            </View>

            {role === 'student' && (
                <>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>ID</Text>
                        <TextInput style={styles.input} value={data?.email?.split('@')[0] || ""} editable={false} />
                    </View>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Department</Text>
                        <TextInput style={styles.input} value={data?.Department || ''} editable={false} />
                    </View>
                </>
            )}
{console.log(role)}
            <TouchableOpacity onPress={() => navigation.navigate("changePassword",{ userType: role })} style={{marginTop:10}}>
                <Text style={{fontSize:14,color: 'black',
            textShadowColor: 'rgba(116, 116, 116, 0.75)',
            
            textShadowRadius: 2,}}>Change Password</Text>
            </TouchableOpacity>

            {/* <TouchableOpacity>
                <Text style={styles.logout}>Log Out</Text>
            </TouchableOpacity> */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: 'center', backgroundColor: 'white', paddingTop: 50 },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
    imageContainer: { justifyContent: 'center', alignItems: 'center', width: 120, height: 120, borderRadius: 60, borderWidth: 1, borderColor: '#ccc', marginBottom: 10 },
    profileImage: { width: 120, height: 120, borderRadius: 60 },
    inputContainer: { width: '90%', marginVertical: 5 },
    label: { fontSize: 14, color: 'gray' },
    input: { backgroundColor: '#eee', padding: 10, borderRadius: 5 },
    logout: { color: 'red', marginVertical: 20 },
});

export default Profile;
