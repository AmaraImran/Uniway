import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  Button,
  Modal,
  Pressable,
  Alert
} from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import client from '../backend/Api/client';
import TopComponent from '../Components/TopComponent';

const ManageVouchers = () => {
  const [uploading, setUploading] = useState(false);
  const [studentData, setStudentData] = useState([]);
  const [showReportOptions, setShowReportOptions] = useState(false);

  useEffect(() => {
    const getStudentVouchers = async () => {
      try {
        const res = await client.get('/api/admin/pendingVouchers');
        setStudentData(res.data);
      } catch (error) {
        console.error("Error fetching vouchers:", error);
      }
    };
    
    getStudentVouchers();
  }, []);

  const handleApprove = async (id, index) => {
    try {
      await client.put(`/api/admin/approveRequest/${id}`);
      const res = await client.get('/api/admin/pendingVouchers');
      setStudentData(res.data);
    } catch (error) {
      console.log(error.message);
    }
  };

  const handleReject = async (id, index) => {
    try {
      await client.put(`/api/admin/RejectRequest/${id}`, { id });
      const res = await client.get('/api/admin/pendingVouchers');
      setStudentData(res.data);
    } catch (error) {
      console.log("Error", error);
    }
  };

  const downloadPDF = async () => {
    setShowReportOptions(false);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please log in again to download the report.');
        return;
      }

      const reportUrl = `${process.env.EXPO_PUBLIC_API_URL}/api/admin/generateReport`;
      const reportUri = `${FileSystem.documentDirectory}voucherReport.pdf`;
      const report = await FileSystem.downloadAsync(reportUrl, reportUri, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (report.status !== 200) {
        throw new Error('Report download failed.');
      }
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(report.uri);
      } else {
        Alert.alert('Unavailable', 'Sharing is not available on this device.');
      }
    } catch (error) {
      console.error('Error downloading voucher report:', error.message);
      Alert.alert('Error', 'Could not download the voucher report.');
    }
  };

  return (
    <View style={styles.container}>
      <TopComponent title="Status" />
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
            <Text style={[styles.headerText, { width: 150 }]}>APPROVE/REJECT</Text>
            <Text style={[styles.headerText, { width: 120 }]}>ACTIONS</Text>
          </View>
          
          {studentData.map((student, index) => (
            <View key={index} style={styles.tableRow}>
              {/* Student data cells */}
              <Text style={[styles.rowText, { width: 120 }]}>{student.student_name}</Text>
              <Text style={[styles.rowText, { width: 120 }]}>{student.reg_no}</Text>
              <Text style={[styles.rowText, { width: 100 }]}>{student.semester}</Text>
              <Text style={[styles.rowText, { width: 150 }]}>{student.department}</Text>
              <Text style={[styles.rowText, { width: 150 }]}>{student.father_name}</Text>
              <Text style={[styles.rowText, { width: 100 }]}>{student.form_number}</Text>
              <Text style={[styles.rowText, { width: 100, color: student.status === 'Pending' ? 'green' : 'blue' }]}>
                {student.status}
              </Text>
              
              {/* Approve/Reject buttons */}
              <View style={[styles.rowText, { width: 150, flexDirection: 'row', alignItems: 'center' }]}>
                <TouchableOpacity onPress={() => handleReject(student.id, index)}>
                  <AntDesign name="closecircle" size={24} color="red" style={{ marginRight: 10 }} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleApprove(student.id, index)}>
                  <AntDesign name="checkcircle" size={24} color="green" style={{ marginRight: 10 }} />
                </TouchableOpacity>
                {uploading && <ActivityIndicator size="small" color="blue" />}
              </View>
              
              {/* Single Action Button */}
              <View style={{ width: 120 }}>
                <Button 
                  title="Reports" 
                  onPress={() => setShowReportOptions(true)} 
                />
                
                <Modal
                  visible={showReportOptions}
                  transparent={true}
                  animationType="slide"
                  onRequestClose={() => setShowReportOptions(false)}
                >
                  <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                      <Pressable 
                        style={styles.modalButton} 
                        onPress={downloadPDF}
                      >
                        <Text style={styles.modalButtonText}>Download PDF Report</Text>
                      </Pressable>
                      <Pressable 
                        style={styles.modalButton} 
                        onPress={() => setShowReportOptions(false)}
                      >
                        <Text style={styles.modalButtonText}>Cancel</Text>
                      </Pressable>
                    </View>
                  </View>
                </Modal>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: 'white',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#D3D3D3',
    paddingVertical: 10,
    borderRadius: 5,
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
    alignItems: 'center'
  },
  rowText: {
    paddingHorizontal: 5,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  modalButton: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalButtonText: {
    fontSize: 16,
    textAlign: 'center',
  }
});

export default ManageVouchers;