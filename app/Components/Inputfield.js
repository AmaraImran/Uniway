import { StyleSheet, Text, View, TextInput, Dimensions, TouchableOpacity } from 'react-native';
import React from 'react';
import { Ionicons } from 'react-native-vector-icons';

const { width } = Dimensions.get('window'); 

const Inputfield = (props) => {
  const { placeholder, title, error, secureTextEntry, iconName, onIconPress } = props;
  
  return (
    <View style={styles.container}>
      <View style={styles.titleContainer}>
        <Text style={styles.text}>{title}</Text>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
      
      <View style={styles.inputContainer}>
        <TextInput 
          placeholder={placeholder} 
          style={styles.input} 
          {...props} 
          secureTextEntry={secureTextEntry}
        />
        {iconName && (
          <TouchableOpacity 
            onPress={onIconPress} 
            style={styles.iconContainer}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}} // Makes the touch area larger
          >
            <Ionicons 
              name={iconName} 
              size={22} 
              color="#000" 
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default Inputfield;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: width * 0.8,
    marginBottom: 5,
  },
  text: {
    fontSize: 14,
    color: '#333',
    alignSelf: 'flex-start',
  },
  errorText: {
    color: 'red',
    fontSize: 10
  },
  inputContainer: {
    width: width * 0.8,
   flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#000',
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  input: {
    // borderWidth: 1,
  
    width: '100%',
    padding: 12,
    paddingRight: 40, // Make space for the icon
    borderRadius: 10,
    backgroundColor: '#fff',
    shadowColor: 'purple',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 3,
    flex: 1, borderRightWidth: 0 
  },
  iconContainer: {
    // position: 'absolute',
    // right: 12,
    // height: '100%',
    // justifyContent: 'center',
     paddingHorizontal: 12,
  }
});