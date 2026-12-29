import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Button, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../../backend/Api/client';
import { jwtDecode } from 'jwt-decode';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import Backbutton from '../../Components/backbutton';

const Status = () => {
      const [image, setImage] = useState(null);
      const [uploading, setUploading] = useState(false);
    
    const [id, setId] = useState(null);
    const [studentData, setStudentData] = useState(null);
    const [error, setError] = useState("");
 
useEffect(() => {
  const getvoucherid = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        return Alert.alert('Error', 'Please login first');
      }
      const decodedToken = jwtDecode(token);
      const storedRegNo = decodedToken.regNo;

      const response = await client.get(`/api/student/checkAppliedVoucherStatus/${storedRegNo}`);
      setId(response.data.details.id);
    } catch (err) {
      console.error('Failed to fetch voucher ID:', err);
    }
  };

  getvoucherid(); // 🟢 invoke the function here
}, []);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const uploadImage = async () => {
    if (!image) return Alert.alert("No image selected");

    const formData = new FormData();
    formData.append("image", {
      uri: image.uri,
      name: `voucher_${Date.now()}.jpg`,
      type: "image/jpeg",
    });
    
    try {
      setUploading(true);
      const response = await client.put(
        `/api/student/uploadVoucherImage/${id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      
      if (response.data.success) {
        Alert.alert("Success", "Voucher image uploaded successfully!");
        setImage(null);
      } else {
        Alert.alert("Upload Failed", response.data.message || "Try again.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Could not upload image.");
    } finally {
      setUploading(false);
    }
  };
    useEffect(() => {
        const fetchStudentData = async () => {
            try {
                const token = await AsyncStorage.getItem("token");
                if (!token) {
                    console.error("No token found");
                    return;
                }

                const decodedToken = jwtDecode(token);
                const RegNo = decodedToken.regNo;
                if (!RegNo) {
                    setError("RegNo not found in token");
                    return;
                }

                const response = await client.get(`/api/student/checkStatus/${RegNo}`);
                setStudentData(response.data);
            } catch (error) {
                console.error("Error fetching student data:", error);
            }
        };

        fetchStudentData();
    }, []);

    const handleDownload = async () => {
        try {
            const response = await client.post('/api/student/downloadVoucher');

            if (response.data.downloadPath) {
                const token = await AsyncStorage.getItem('token');
                if (!token) {
                    throw new Error('Please log in again to download your voucher.');
                }
                const downloadUrl = `${process.env.EXPO_PUBLIC_API_URL}${response.data.downloadPath}`;
                const fileUri = FileSystem.documentDirectory + `voucher_${studentData.reg_no}.pdf`;

                const downloadedFile = await FileSystem.downloadAsync(downloadUrl, fileUri, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (downloadedFile.status === 200) {
                    console.log("Voucher downloaded:", downloadedFile.uri);

                    if (await Sharing.isAvailableAsync()) {
                        await Sharing.shareAsync(downloadedFile.uri);
                    } else {
                        console.log("Sharing not available on this device.");
                    }
                } else {
                    console.error("Failed to download voucher.");
                }
            } else {
                console.error("Failed to get download link.");
            }
        } catch (error) {
            console.error("Error downloading voucher:", error.message);
        }
    };

    return (
        <View style={styles.container}>
            <Backbutton/>
            <Text style={styles.header}>STATUS</Text>
            <ScrollView horizontal>
                <View>
                    <View style={styles.tableHeader}>
                        <Text style={[styles.headerText, { width: 120 }]}>NAME</Text>
                        <Text style={[styles.headerText, { width: 120 }]}>REG NO</Text>
                        <Text style={[styles.headerText, { width: 100 }]}>SEMESTER</Text>
                        <Text style={[styles.headerText, { width: 150 }]}>DEPARTMENT</Text>
                        <Text style={[styles.headerText, { width: 150 }]}>FATHER NAME</Text>
                        <Text style={[styles.headerText, { width: 100 }]}>FORM NO</Text>
                        <Text style={[styles.headerText, { width: 100, color: 'red' }]}>STATUS</Text>
                        <Text style={[styles.headerText, { width: 120 }]}>ACTION</Text>
                        <Text style={[styles.headerText, { width: 120 }]}>Upload paid Voucher</Text>

                        
                    </View>

                 {studentData ? (
  <View style={styles.tableRow}>
    <Text style={[styles.rowText, { width: 120 }]}>{studentData.student_name}</Text>
    <Text style={[styles.rowText, { width: 120 }]}>{studentData.reg_no}</Text>
    <Text style={[styles.rowText, { width: 100 }]}>{studentData.semester}</Text>
    <Text style={[styles.rowText, { width: 150 }]}>{studentData.department}</Text>
    <Text style={[styles.rowText, { width: 150 }]}>{studentData.father_name}</Text>
    <Text style={[styles.rowText, { width: 100 }]}>{studentData.form_number}</Text>
    <Text style={[styles.rowText, { width: 100, color: studentData.status === 'Pending' ? 'green' : 'blue' }]}>
      {studentData.status}
    </Text>

    {/* Only show Download & Upload buttons if status is 'approved' */}
 
    {/* Actions (Download/Upload) */}
    {studentData.status === 'approved' ? (
      <>
        <TouchableOpacity style={[styles.downloadButton, { width: 120 }]} onPress={handleDownload}>
          <Text style={styles.downloadText}>Download</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.downloadButton, { width: 120 }]} onPress={pickImage}>
          <Text style={styles.downloadText}>Pick Image</Text>
        </TouchableOpacity>
        {image && (
          <TouchableOpacity style={[styles.uploadButton, { width: 120 }]} onPress={uploadImage}>
            <Text style={styles.uploadText}>Upload</Text>
          </TouchableOpacity>
        )}
      </>
    ) : (
      <Text style={{ width: 120 }}>No actions available</Text>
    )}
  </View>
) : (
  <Text style={styles.loadingText}>Loading...</Text>
)}
                  
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: 'white',
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
    },
    image: {
    marginTop: 20,
    width: '100%',
    height: 300,
    resizeMode: 'contain',
  },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#D3D3D3',
        paddingVertical: 10,
        borderRadius: 5,
    },
     uploadButton: {
    backgroundColor: '#007AFF', 
       
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 5,
        marginLeft: 10,
  },
  uploadText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
    headerText: {
        fontWeight: 'bold',
        paddingHorizontal: 5,
    },
    tableRow: {
        flexDirection: 'row',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
        alignItems: 'center',
    },
    rowText: {
        paddingHorizontal: 5,
    },
    loadingText: {
        textAlign: 'center',
        marginTop: 20,
        fontSize: 16,
        color: 'gray',
    },
    downloadButton: {
        backgroundColor: 'blue',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 5,
        marginLeft: 10,
    },
    downloadText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});

export default Status;
