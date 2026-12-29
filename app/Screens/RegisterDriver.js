// Date: 03/20/2021
// Description: Register Driver Screen
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useState } from 'react';
import Inputfield from '../Components/Inputfield';
import Button from '../Components/button';
import client from '../backend/Api/client';
import { Formik } from 'formik';
import * as yup from 'yup'
import TopHeading from '../Components/TopHeading';
import Styles from './Style';
import Backbutton from '../Components/backbutton';

const RegisterDriver = () => {

 const validationSchema = yup.object({
    driverName: yup.string().trim().min(3, 'Invalid Name').required("Name is Required"),
    email: yup.string().email().required("Email is required"),
    phone: yup.string().matches(/^\+92\d{10}$/, "Phone must be in +92XXXXXXXXXX format").required("Phone is required"),
    city: yup.string().required("City is Required"),
 })

 const initialValues = {
    driverName: "",
    phone: "",
    email: "",
    city: "",
 }

 const submit = async (values, formikActions) => {
    try {
      const res = await client.post('/api/admin/RegisterDriver', { ...values })
      formikActions.resetForm();
    } catch (error) {
      console.error('Error registering driver:', error.message);
    }
 }

 return (
   <>
     <View style={styles.container}>
       <StatusBar />

     
       <View style={styles.headerContainer}>
         <View style={styles.backButton}>
           <Backbutton />
         </View>
         <Text style={styles.headerTitle}>Add Driver</Text>
       </View>

       
       <ScrollView style={{ flex: 1, width: '100%' }} contentContainerStyle={styles.formContainer}>
         <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={submit}>
           {({ values, errors, handleChange, touched, handleBlur, handleSubmit, isSubmitting }) => {
             return (
               <>
                 <Inputfield title="Driver Name"
                   placeholder="Driver Name"
                   value={values.driverName}
                   error={touched.driverName && errors.driverName}
                   onChangeText={handleChange('driverName')}
                   onBlur={handleBlur('driverName')}
                 />
                 <Inputfield title="Driver Email"
                   placeholder="Driver Email"
                   value={values.email}
                   error={touched.email && errors.email}
                   onChangeText={handleChange('email')}
                   onBlur={handleBlur('email')}
                 />
                 <Inputfield title="Driver Phone"
                   placeholder="Driver Phone"
                   value={values.phone}
                   onChangeText={handleChange("phone")}
                   error={touched.phone && errors.phone}
                   onBlur={handleBlur('phone')}
                 />
                 <Inputfield title="City"
                   placeholder="City"
                   value={values.city}
                   error={touched.city && errors.city}
                   onChangeText={handleChange('city')}
                   onBlur={handleBlur('city')}
                 />

                 <Button title="ADD" onpress={handleSubmit} />
               </>
             )
           }}
         </Formik>
       </ScrollView>
     </View>
   </>
 )
}

export default RegisterDriver

const styles = StyleSheet.create({
 container: {
   flex: 1,
   backgroundColor: '#FFFFFF',
 },

 headerContainer: {
   width: '100%',
   height: 80,
   flexDirection: 'row',
   alignItems: 'center',
   justifyContent: 'center',
   paddingHorizontal: 20,
   position: 'relative',
 },

 backButton: {
   position: 'absolute',
   left: 20,
 },

 headerTitle: {
   fontSize: 22,
   fontWeight: 'bold',
 },

 formContainer: {
   justifyContent: 'center',
   alignItems: 'center',
   paddingBottom: 50,  
   paddingTop: 20,
 },
});
