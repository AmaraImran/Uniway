import { StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import React from 'react';
import TopHeading from '../Components/TopHeading';
import DriverCard from '../Components/DriverCard';

const AdminHome = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TopHeading title="Admin Home" />
        <DriverCard text="add Driver" image={require('../assets/Pictures/Icon.png')} onpress={() => navigation.navigate("RegisterDriver")} />
        <DriverCard text="update Driver" image={require('../assets/Pictures/updatedriver.png')} onpress={() => navigation.navigate("Viewdriver", { isupdating: true })} />
        <DriverCard text="Add Bus" image={require('../assets/Pictures/BusIcon.png')} onpress={() => navigation.navigate("Addbus")} />
        <DriverCard text="Manage Vouchers" image={require('../assets/Pictures/detail.png')} onpress={() => navigation.navigate('ManageVouchers')} />
        <DriverCard text="Manage Routes" image={require('../assets/Pictures/routes.png')} onpress={() => navigation.navigate('ManageRoute')} />
        <DriverCard text="buses Location" image={require('../assets/Pictures/Location.png')} onpress={() => navigation.navigate('AllBusesLocation')} />
        <DriverCard text="places" image={require('../assets/Pictures/Location.png')} onpress={() => navigation.navigate('AddPlaceScreen')} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminHome;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { flex: 1 },
  content: { paddingBottom: 40 },
});