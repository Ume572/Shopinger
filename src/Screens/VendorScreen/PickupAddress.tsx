import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import axios from 'axios';
import { Picker } from '@react-native-picker/picker';

const PickupAddress = ({ navigation, route }) => {
  const { GstDetails } = route.params;
  console.log('GstDetails in PickupAddress:', GstDetails);

  const [pickupLocation, setPickupLocation] = useState('');
  const [plotNumber,setPlotNumber]=useState("")
  const [building,setBulding]=useState("")
  const [street,setStreet]=useState("")
  const [area,setArea]=useState("")
  // const [completeAddress, setCompleteAddress] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [loading, setLoading] = useState(false);

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('https://countriesnow.space/api/v0.1/countries/states');
        const countryData = res.data.data;
        setCountries(countryData);
      } catch (error) {
        Alert.alert('Error', 'Failed to load country data.');
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const selectedCountry = countries.find(c => c.name === country);
    if (selectedCountry) {
      setStates(selectedCountry.states);
      setState('');
    } else {
      setStates([]);
    }
  }, [country]);

  const validateFields = () => {
    if (!pickupLocation.trim()) {
      Alert.alert('Validation', 'Please enter pickup location.');
      return false;
    }

    // if (!completeAddress.trim() || completeAddress.trim().length < 10) {
    //   Alert.alert('Validation', 'Complete address must be at least 10 characters.');
    //   return false;
    // }

      if (!plotNumber) {
      Alert.alert('Validation', 'please Enter Plot Number');
      return false;
    }

      if (!building) {
      Alert.alert('Validation', 'please Enter Plot Number');
      return false;
    }


      if (!street) {
      Alert.alert('Validation', 'please Enter Plot Number');
      return false;
    }
      if (!area) {
      Alert.alert('Validation', 'please Enter Plot Number');
      return false;
    }

    if (!country) {
      Alert.alert('Validation', 'Please select a country.');
      return false;
    }

    if (!state) {
      Alert.alert('Validation', 'Please select a state.');
      return false;
    }

    if (!city.trim()) {
      Alert.alert('Validation', 'Please enter city.');
      return false;
    }

    if (!pinCode.trim() || pinCode.length !== 6) {
      Alert.alert('Validation', 'Please enter a valid 6-digit PIN code.');
      return false;
    }

    return true;
  };

  const handleContinue = () => {
    if (!validateFields()) return;

    navigation.navigate('BankDetails', {
      pickupAddress: {
        pickupLocation,
        plotNumber,
        building,
        street,
        area,
        // completeAddress,
        country,
        state,
        city,
        pinCode,
      },
      GstDetails,
    });
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.container}
      enableOnAndroid
      extraScrollHeight={Platform.OS === 'ios' ? 20 : 100}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titleText}>Pickup Address</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Pickup Location"
          placeholderTextColor="#999"
          value={pickupLocation}
          onChangeText={setPickupLocation}
        />
      </View>
      <Text style={styles.helperText}>
        Example: Plot No. 12, New Palam Vihar, Phase 1, Gurugram
      </Text>

      {/* <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Complete Address"
          placeholderTextColor="#999"
          value={completeAddress}
          onChangeText={setCompleteAddress}
        />
      </View> */}

     <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="plot_no"
          placeholderTextColor="#999"
          value={plotNumber}
          onChangeText={setPlotNumber}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Building"
          placeholderTextColor="#999"
          value={building}
          onChangeText={setBulding}
        />
      </View>

       <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Street"
          placeholderTextColor="#999"
          value={street}
          onChangeText={setStreet}
        />
      </View>

       <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Area"
          placeholderTextColor="#999"
          value={area}
          onChangeText={setArea}
        />
      </View>
      

      <View style={styles.pickerContainer}>
        <Picker selectedValue={country} onValueChange={setCountry} style={styles.picker}>
          <Picker.Item  label="Select Country" value="" />
          {countries.map((item, index) => (
            <Picker.Item  key={index} label={item.name} value={item.name} />
          ))}
        </Picker>
      </View>

      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={state}
          onValueChange={setState}
          style={styles.picker}
          enabled={states.length > 0}
        >
          <Picker.Item  label="Select State" value="" />
          {states.map((s, idx) => (
            <Picker.Item key={idx} label={s.name} value={s.name} />
          ))}
        </Picker>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="City"
          placeholderTextColor="#999"
          value={city}
          onChangeText={setCity}
        />
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="PIN Code"
          placeholderTextColor="#999"
          value={pinCode}
          onChangeText={setPinCode}
          keyboardType="numeric"
          maxLength={6}
        />
      </View>

      <TouchableOpacity onPress={handleContinue} style={styles.createAccountButton}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.createAccountButtonText}>Continue</Text>
        )}
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
};

export default PickupAddress;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 40,
    alignSelf: 'flex-start',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    height: 50,
    color: '#333',
    fontSize: 16,
  },
  pickerContainer: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    marginBottom: 20,
    overflow: 'hidden',
  },
  picker: {
    height: 55,
    width: '100%',
    color: '#333',
  },
  createAccountButton: {
    backgroundColor: '#FF6F00',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  createAccountButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  helperText: {
    alignSelf: 'flex-start',
    marginBottom: 15,
    marginLeft: 5,
    color: 'red',
    fontSize: 13,
  },
});
