import { ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import TopHeading from '../Components/TopHeading'
import Inputfield from '../Components/Inputfield'
import Button from '../Components/button'
import Styles from './Style'
import client from '../backend/Api/client'
import * as yup from 'yup'
import { useState } from 'react'
import formik, { Formik } from 'formik'
import Backbutton from '../Components/backbutton'
import TopComponent from '../Components/TopComponent'
const SignUp = () => {
  const[secureText,setSecuretext]=useState(true)
  const[loading,setloading]=useState(false)
  const validationSchema=yup.object({
    fullName:yup.string().trim().min(3,'Invalid Name').required("Name is Required"),
    email:yup.string().matches(/^\d{4}-[a-zA-Z]{3}-\d{4}@mnsuam\.edu\.pk$/, "Invalid university email format")
    .required("Email is required"),
    password:yup.string().trim().min(8,"must be atleast  8 Charecters").required("Password is  required"),
    confirmpassword: yup
    .string()
    .oneOf([yup.ref('password'), null], 'Passwords do not match!')
    .required('password is required'),
    Department:yup.string().required("Department is Required"),
  })
      const userinfo = {
        fullName: '',
        email: '',
        password: '',
        confirmpassword: '',
        Department: '',
      }; 
     
      const submit = async (values, formikActions) => {
        setloading(true)
        try {
          await client.post('/api/student/createStudent', { ...values });
          formikActions.resetForm();
        } catch (error) {
          console.error('Error signing up:', error.message);
        } finally {
          formikActions.setSubmitting(false);
          setloading(false)
        }
        
      };   
  return (
    <ScrollView>
    <View style={Styles.Maincontainer}>
    
  <TopComponent title="Sign Up"/>
    <StatusBar/>
      <Formik initialValues={userinfo} validationSchema={validationSchema} onSubmit={submit}> 
        {({values,errors,handleChange, touched, handleBlur, handleSubmit,isSubmitting})=>{
    return(<>
    <Inputfield 
    value={values.fullName}
    error={touched.fullName && errors.fullName}
    placeholder="Enter Name"
    title='Full Name'
    onBlur={handleBlur('fullName')}
      onChangeText={handleChange('fullName')}
    
    />
<Inputfield
 placeholder="Enter university email"
  title='Email From University'
  value={values.email}
 
  error={touched.email && errors.email}
  onChangeText={handleChange('email')}
    onBlur={handleBlur('email')}
  />
  <Inputfield placeholder="Department"
  value={values.Department}
  onChangeText={handleChange('Department')}
  error={touched.Department&& errors.Department}
  onBlur={handleBlur('Department')}
  title="Enter Department"/>
<Inputfield placeholder="Password"
value={values.password}
onChangeText={handleChange('password')}
error={touched.password && errors.password}
onBlur={handleBlur('password')}
secureTextEntry={secureText}
iconName={secureText ? 'eye-off' : 'eye'}
onIconPress={()=>setSecuretext(!secureText)}
 title="password"/>
<Inputfield 
value={values.confirmpassword}
onBlur={handleBlur('confirmpassword')}
onChangeText={handleChange('confirmpassword')}
secureTextEntry={secureText}
iconName={secureText ? 'eye-off' : 'eye'}
onIconPress={()=>setSecuretext(!secureText)}
error={touched.confirmpassword && errors.confirmpassword}
placeholder="Confirm Password" title='confirm Password'/>
{loading?(<ActivityIndicator size="large" color="#00ff00"/>):(<Button title="Sign Up" onpress={handleSubmit}/>)}
{/* <Button title="Sign Up" onpress={handleSubmit}/> */}
</>
       ) }}
    </Formik>


    </View>
    </ScrollView>
  )
}

export default SignUp

