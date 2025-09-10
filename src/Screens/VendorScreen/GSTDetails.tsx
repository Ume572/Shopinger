import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import React, { useState } from 'react';

const GSTDetails = ({ navigation }) => {
  const [gstin, setGstin] = useState('');
  const [eid, setEid] = useState('');
  const [loading, setLoading] = useState(false);

  // Error states
  const [gstinError, setGstinError] = useState('');
  const [eidError, setEidError] = useState('');
  const [generalError, setGeneralError] = useState('');

  const validate = () => {
    let valid = true;

    // Reset errors
    setGstinError('');
    setEidError('');
    setGeneralError('');

    // Check at least one field is entered
    if (!gstin.trim() && !eid.trim()) {
      setGeneralError('Please enter either GSTIN or EID to continue.');
      valid = false;
    }

    // GSTIN validation
    if (gstin.trim()) {
      if (gstin.trim().length !== 15) {
        setGstinError('GSTIN must be 15 characters.');
        valid = false;
      }
    }

    // EID validation
    if (eid.trim()) {
      if (eid.trim().length !== 10) {
        setEidError('EID Number must be 10 digits.');
        valid = false;
      }
    }

    return valid;
  };

  const handleContinue = () => {
    if (validate()) {
      navigation.navigate('PickupAddress', {
        GstDetails: {
          GSTINNumber: gstin,
          EidNumber: eid,
        },
      });
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={styles.container}>
      <Text style={styles.titleText}>GST Details</Text>

      {/* GSTIN Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter GSTIN Number"
          placeholderTextColor="#999"
          value={gstin}
          onChangeText={setGstin}
          editable={!loading}
        />
      </View>
      {gstinError ? <Text style={styles.errorText}>{gstinError}</Text> : null}

      {/* EID Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Enter EID Number"
          placeholderTextColor="#999"
          value={eid}
          onChangeText={setEid}
          editable={!loading}
          maxLength={10}
          keyboardType="numeric"
        />
      </View>
      {eidError ? <Text style={styles.errorText}>{eidError}</Text> : null}

      {generalError ? <Text style={styles.errorText}>{generalError}</Text> : null}

      {/* Continue Button */}
      <TouchableOpacity
        onPress={handleContinue}
        style={styles.createAccountButton}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.createAccountButtonText}>Continue</Text>
        )}
      </TouchableOpacity>

      {/* Extra Info Section */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Get EID in minutes & sell in your registered state</Text>

        <Text style={styles.infoStep}>1. Apply for Enrolment ID</Text>
        <Text style={styles.infoText}>Go to the GST website (only PAN required).</Text>
        <Text
          style={styles.linkText}
          onPress={() => Linking.openURL('https://www.youtube.com/')}
        >
          Watch this video to learn more: YouTube Guide
        </Text>

        <Text style={styles.infoStep}>2. Enter Enrolment ID here to complete account setup</Text>
        <Text style={styles.infoText}>
          Once your ID is created, copy and paste it into the required field to complete your setup.
        </Text>

        <Text style={styles.infoTitle}>Important tips to create Enrolment ID</Text>
        <Text style={styles.infoText}>
          Return to the Shopinger page and paste the EID to verify.
        </Text>

        <Text
          style={styles.linkText}
          onPress={() => Linking.openURL('https://www.gst.gov.in/')}
        >
          Click here to obtain Enrolment ID/UIN: GST Registration Portal
        </Text>
      </View>
    </ScrollView>
  );
};

export default GSTDetails;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'flex-start',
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
    marginBottom: 5,
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    height: 50,
    color: '#333',
    fontSize: 16,
  },
  createAccountButton: {
    backgroundColor: '#FF6F00',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },
  createAccountButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 13,
    marginBottom: 10,
    alignSelf: 'flex-start',
    marginLeft: 5,
  },
  infoBox: {
    marginTop: 40,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    width: '100%',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 10,
  },
  infoStep: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 10,
    color: '#444',
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    marginVertical: 5,
  },
  linkText: {
    fontSize: 14,
    color: '#0066cc',
    marginVertical: 5,
    textDecorationLine: 'underline',
  },
});
