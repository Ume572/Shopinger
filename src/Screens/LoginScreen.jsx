// import React, {useState} from 'react';
// import {
//   View,
//   Text,
//   Alert,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Dimensions,
//   ActivityIndicator, // Import ActivityIndicator for loading state
//   // Removed Alert import as it's replaced by state-based messages
// } from 'react-native';
// import Icon from 'react-native-vector-icons/Feather'; // For eye icon
// import AsyncStorage from '@react-native-async-storage/async-storage';
// // Import the axiosInstance from your axiosConfig.js file
// import axiosInstance from '../utils/AxiosInstance'; // Adjust the path as per your project structure
// // Import the storeUserData function from your new tokenStorage.js file
// import {storeUserData} from '../utils/tokenStorage';
// import {useNavigation} from '@react-navigation/native';

// const {width} = Dimensions.get('window');

// const LoginScreen = () => {
//   const navigation = useNavigation();

//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false); // New state for loading indicator
//   const [message, setMessage] = useState(null); // State for displaying messages to the user

//   const handleLogin = async () => {
//     // Clear previous messages
//     setMessage(null);

//     // Basic validation
//     if (!email || !password) {
//       setMessage({
//         type: 'error',
//         text: 'Please enter your valid number.',
//       });
//       return;
//     }

//     setLoading(true); // Start loading

//     try {
//       const requestBody = new URLSearchParams();
//       requestBody.append('email', email);
//       requestBody.append('password', password);

//       const response = await axiosInstance.post(
//         '/public/user-login',
//         requestBody.toString(),
//         {
//           headers: {
//             'Content-Type': 'application/x-www-form-urlencoded',
//           },
//         },
//       );

//       console.log('Login successful:', JSON.stringify(response.data, null, 2));

//       if (response.data.success) {
//         setMessage({type: 'success', text: 'Login successful!'});



//   //            // Remove guest flag
//   // await AsyncStorage.removeItem('isGuest');

//         // Extract data from the response
//         const {token, user} = response.data;
//         const userEmail = user.email;
//         const userId = user.id;
//         const userRole = user.role;
//         const userPhone = user.phone;
//         const userName = user.name;

        
   
        

//         // Store the extracted data using the storeUserData function
//         await storeUserData({
//           name: userName,
//           email: userEmail,
//           token: token,
//           userId: userId,
//           role: userRole,
//           phone: userPhone,
//         });

      
//         navigation.reset({
//           index: 0,
//           routes: [{name: 'GetStarted'}], // Navigate to the 'Home' screen, clearing the stack
//         });
//       } else {
//         // Handle API success: false, but still a 200 OK response
//         setMessage({
//           type: 'error',
//           text: response.data.message || 'Invalid credentials.',
//         });
//       }
//     } catch (error) {
//       console.error('Login error:', error);
//       if (error.response) {
//         // The request was made and the server responded with a status code
//         // that falls out of the range of 2xx
//         console.error('Error response data:', error.response.data);
//         console.error('Error response status:', error.response.status);
//         console.error('Error response headers:', error.response.headers);
//         setMessage({
//           type: 'error',
//           text:
//             error.response.data.message ||
//             'An error occurred during login. Please try again.',
//         });
//       } else if (error.request) {
//         // The request was made but no response was received
//         console.error('Error request:', error.request);
//         setMessage({
//           type: 'error',
//           text: 'Network Error: No response from server. Please check your internet connection.',
//         });
//       } else {
//         // Something happened in setting up the request that triggered an Error
//         console.error('Error message:', error.message);
//         setMessage({
//           type: 'error',
//           text: error.message || 'An unexpected error occurred.',
//         });
//       }
//     } finally {
//       setLoading(false); // End loading
//     }
//   };


//   return (
//     <View style={styles.container}>
//       <TouchableOpacity
//         onPress={() => navigation.navigate('VendorStackNavigator')}
//         style={{
//           position: 'absolute',
//           alignSelf: 'flex-end',
//           top: 50,
//           right: 20,
//           color: '#FF6F00',
//         }}>
//         <Text
//           style={{
//             color: '#FF6F00',
//             textDecorationLine: 'underline',
//           }}>
//           Login As a Vendor
//         </Text>
//       </TouchableOpacity>

//       <Text style={styles.welcomeText}>Welcome!</Text>

//       <View style={styles.inputContainer}>
//         <Icon name="user" size={20} color="#888" style={styles.inputIcon} />
//         <TextInput
//           style={styles.input}
//           placeholder="Enter Your Phone Number"
//           placeholderTextColor="#999"
//           value={email}
//           onChangeText={setEmail}
//           keyboardType="email-address"
//           autoCapitalize="none"
//           editable={!loading} // Disable input when loading
//         />
//       </View>

    


// {/* Skip Button */}
//   <TouchableOpacity
//   onPress={async () => {
//     await AsyncStorage.setItem('isGuest', 'true');
//     navigation.reset({
//       index: 0,
//       routes: [{ name: 'GetStarted' }],
//     });
//   }}
//   style={styles.skipButton}>
//   <Text style={styles.skipButtonText}>Skip</Text>
// </TouchableOpacity>




//       {/* <Text style={styles.orContinueWith}>- OR Continue with -</Text> */}

//       <View style={styles.createAccountContainer}>
//         <Text style={styles.createAccountText}>Create An Account </Text>
//         <TouchableOpacity
//           onPress={() => navigation.navigate('CreateAccountScreen')}>
//           <Text style={styles.signUpText}>Sign Up</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     padding: 20,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   welcomeText: {
//     fontSize: 32,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 40,
//     alignSelf: 'flex-start',
//   },
//   inputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     width: '100%',
//     borderColor: '#ddd',
//     borderWidth: 1,
//     borderRadius: 10,
//     marginBottom: 20,
//     paddingHorizontal: 10,
//   },
//   inputIcon: {
//     marginRight: 10,
//   },
//   input: {
//     flex: 1,
//     height: 50,
//     color: '#333',
//     fontSize: 16,
//   },
//   eyeIcon: {
//     padding: 5,
//   },
//   forgotPasswordButton: {
//     alignSelf: 'flex-end',
//     marginBottom: 30,
//   },
//   forgotPasswordText: {
//     color: '#FF6F00',
//     fontSize: 16,
//     fontWeight: '600',
//   },
//   loginButton: {
//     backgroundColor: '#FF6F00',
//     width: '100%',
//     padding: 15,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginBottom: 30,
//   },
//   loginButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   orContinueWith: {
//     color: '#888',
//     fontSize: 16,
//     marginBottom: 30,
//   },
//   socialButtonsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     width: '70%',
//     marginBottom: 50,
//   },
//   socialButton: {
//     backgroundColor: '#f0f0f0',
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#eee',
//   },
//   createAccountContainer: {
//     flexDirection: 'row',
//     marginTop: 20,
//   },
//   createAccountText: {
//     color: '#666',
//     fontSize: 16,
//   },
//   signUpText: {
//     color: '#FF6F00',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   messageContainer: {
//     padding: 10,
//     borderRadius: 8,
//     marginTop: -20, // Adjust to fit above "OR Continue with"
//     marginBottom: 20,
//     width: '100%',
//     alignItems: 'center',
//   },
//   errorMessage: {
//     backgroundColor: '#ffe0e0',
//     borderColor: 'red',
//     borderWidth: 1,
//   },
//   errorMessageText: {
//     color: 'red',
//     fontSize: 14,
//     textAlign: 'center',
//   },
//   successMessage: {
//     backgroundColor: '#e0ffe0',
//     borderColor: 'green',
//     borderWidth: 1,
//   },
//   successMessageText: {
//     color: 'green',
//     fontSize: 14,
//     textAlign: 'center',
//   },
//   skipButton: {
//   marginTop: -20,
//   marginBottom: 20,
// },
// skipButtonText: {
//   color: '#FF6F00',
//   fontSize: 16,
//   fontWeight: 'bold',
//   textDecorationLine: 'underline',
//   textAlign: 'center',
// },

// });

// export default LoginScreen;





// // import React, { useState } from 'react';
// // import {
// //   View,
// //   Text,
// //   Alert,
// //   TextInput,
// //   TouchableOpacity,
// //   StyleSheet,
// //   Dimensions,
// //   ActivityIndicator,
// // } from 'react-native';
// // import AsyncStorage from '@react-native-async-storage/async-storage';
// // import axios from 'axios';
// // import { useNavigation } from '@react-navigation/native';

// // const { width } = Dimensions.get('window');

// // const LoginScreen = () => {
// //   const navigation = useNavigation();
// //   const [phone, setPhone] = useState('');
// //   const [otp, setOtp] = useState('');
// //   const [showOtpInput, setShowOtpInput] = useState(false);
// //   const [loading, setLoading] = useState(false);

// //   // Send OTP
// //   const handleSendOtp = async () => {
// //     if (!phone || phone.length !== 10) {
// //       Alert.alert('Error', 'Please enter a valid 10-digit phone number');
// //       return;
// //     }

// //     try {
// //       setLoading(true);
// //       const formData = new URLSearchParams();
// //       formData.append('mobile', phone);

// //       const response = await axios.post(
// //         'https://shopinger.co.in/api/public/user-login-with-otp',
// //         formData.toString(),
// //         { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
// //       );

// //       if (response.data.success) {
// //         Alert.alert('Success', 'OTP Sent Successfully!');
// //         setShowOtpInput(true);
// //       } else {
// //         Alert.alert('Error', response.data.message || 'Failed to send OTP');
// //       }
// //     } catch (error) {
// //       console.error(error);
// //       Alert.alert('Error', 'Something went wrong!');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Verify OTP
// //   const handleVerifyOtp = async () => {
// //     if (!otp || otp.length !== 4) {
// //       Alert.alert('Error', 'Enter valid 4-digit OTP');
// //       return;
// //     }

// //     try {
// //       setLoading(true);
// //       const formData = new URLSearchParams();
// //       formData.append('mobile', phone);
// //       formData.append('otp', otp);

// //       const response = await axios.post(
// //         'https://shopinger.co.in/api/public/user-verify-login-otp',
// //         formData.toString(),
// //         { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
// //       );

// //       if (response.data.success) {
// //         Alert.alert('Success', 'Login Successful!');
// //         await AsyncStorage.setItem('isGuest', 'false');
// //         navigation.reset({
// //           index: 0,
// //           routes: [{ name: 'GetStarted' }],
// //         });
// //       } else {
// //         Alert.alert('Error', response.data.message || 'Invalid OTP');
// //       }
// //     } catch (error) {
// //       console.error(error);
// //       Alert.alert('Error', 'Something went wrong!');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Skip Button → Directly Go to GetStarted
// //   const handleSkip = async () => {
// //     await AsyncStorage.setItem('isGuest', 'true');
// //     navigation.reset({
// //       index: 0,
// //       routes: [{ name: 'GetStarted' }],
// //     });
// //   };

// //   return (
// //     <View style={styles.container}>
// //       <Text style={styles.welcomeText}>Welcome!</Text>

// //       {/* Mobile Number Input */}
// //       {!showOtpInput && (
// //         <View style={styles.inputContainer}>
// //           <TextInput
// //             style={styles.input}
// //             placeholder="Enter Mobile Number"
// //             placeholderTextColor="#999"
// //             value={phone}
// //             maxLength={10}
// //             onChangeText={setPhone}
// //             keyboardType="numeric"
// //           />
// //         </View>
// //       )}

// //       {/* OTP Input */}
// //       {showOtpInput && (
// //         <View style={styles.inputContainer}>
// //           <TextInput
// //             style={styles.input}
// //             placeholder="Enter OTP"
// //             keyboardType="numeric"
// //             value={otp}
// //             onChangeText={setOtp}
// //           />
// //         </View>
// //       )}

// //       {/* Send / Verify OTP Button */}
// //       {!showOtpInput ? (
// //         <TouchableOpacity style={styles.button} onPress={handleSendOtp} disabled={loading}>
// //           {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send OTP</Text>}
// //         </TouchableOpacity>
// //       ) : (
// //         <TouchableOpacity style={styles.button} onPress={handleVerifyOtp} disabled={loading}>
// //           {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
// //         </TouchableOpacity>
// //       )}

// //       {/* Skip Button */}
// //       <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
// //         <Text style={styles.skipButtonText}>Skip</Text>
// //       </TouchableOpacity>
// //     </View>
// //   );
// // };

// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: '#fff',
// //     padding: 20,
// //     alignItems: 'center',
// //     justifyContent: 'center',
// //   },
// //   welcomeText: {
// //     fontSize: 32,
// //     fontWeight: 'bold',
// //     color: '#333',
// //     marginBottom: 40,
// //     alignSelf: 'flex-start',
// //   },
// //   inputContainer: {
// //     width: '100%',
// //     borderColor: '#ddd',
// //     borderWidth: 1,
// //     borderRadius: 10,
// //     marginBottom: 20,
// //     paddingHorizontal: 10,
// //   },
// //   input: {
// //     height: 50,
// //     color: '#333',
// //     fontSize: 16,
// //   },
// //   button: {
// //     backgroundColor: '#FF6F00',
// //     padding: 15,
// //     borderRadius: 10,
// //     width: '100%',
// //     alignItems: 'center',
// //     marginBottom: 10,
// //   },
// //   buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
// //   skipButton: {
// //     marginTop: 20,
// //   },
// //   skipButtonText: {
// //     color: '#FF6F00',
// //     fontSize: 16,
// //     textDecorationLine: 'underline',
// //   },
// // });

// // export default LoginScreen;


import React, { useState,useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
 import axios from 'axios'; 
 import { BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from '../utils/AxiosInstance'; 
import { useNavigation } from '@react-navigation/native';
import { storeUserData } from '../utils/tokenStorage';

const { width } = Dimensions.get('window');

const LoginScreen = () => {
  const navigation = useNavigation();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Send OTP API
  // const handleSendOtp = async () => {
  //   if (!phone || phone.length !== 10) {
  //     setMessage({ type: 'error', text: 'Enter valid 10-digit number' });
  //     return;
  //   }
  //   setLoading(true);
  //   setMessage(null);

  //   try {
  //     const formData = new URLSearchParams();
  //     formData.append('mobile', phone);

  //     const res = await axiosInstance.post(
  //       '/public/user-login-with-otp',
  //       formData.toString(),
  //       { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  //     );

  //     if (res.data.success) {
  //       setMessage({ type: 'success', text: 'OTP sent successfully!' });
  //       setShowOtpInput(true);
  //     } else {
  //       setMessage({ type: 'error', text: res.data.message || 'Failed to send OTP' });
  //     }
  //   } catch (err) {
  //       const backendMsg = err?.response?.data?.message || err.message || 'Something went wrong!';
  //     console.log('Error:', backendMsg, err);
  //     setMessage({ type: 'error', text: backendMsg });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

useEffect(() => {
  const backAction = () => {
    if (showOtpInput) {
      setShowOtpInput(false); // OTP screen se wapas
      setOtp("");             // OTP clear
      return true;            // system ko bol do "main handle kar liya"
    }
    return false; // agar OTP screen nahi hai toh normal back chale
  };

  const backHandler = BackHandler.addEventListener(
    "hardwareBackPress",
    backAction
  );

  return () => backHandler.remove(); // cleanup
}, [showOtpInput]);




      const  handleSendOtp = async () => {
    if (!phone || phone.length !== 10) {
      setMessage({ type: 'error', text: 'Enter valid 10-digit number' });
      return;
    }
    setLoading(true);
    setMessage(null);

    try {
      const formData = new URLSearchParams();
      formData.append('phone', phone);

      const res = await axiosInstance.post(
        'public/user-login-and-register-with-otp',
        formData.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      if (res.data.success) {
        setMessage({ type: 'success', text: 'OTP sent successfully!' });
        setShowOtpInput(true);
      } else {
        setMessage({ type: 'error', text: res.data.message || 'Failed to send OTP' });
      }
    } catch (err) {
        const backendMsg = err?.response?.data?.message || err.message || 'Something went wrong!';
      console.log('Error:', backendMsg, err);
      setMessage({ type: 'error', text: backendMsg });
    } finally {
      setLoading(false);
    }
  };
  // Verify OTP API
  // const handleVerifyOtp = async () => {
  //   if (!otp || otp.length !== 4) {
  //     setMessage({ type: 'error', text: 'Enter valid 4-digit OTP' });
  //     return;
  //   }
  //   setLoading(true);
  //   setMessage(null);

  //   try {
  //     const formData = new URLSearchParams();
  //     formData.append('mobile', phone);
  //     formData.append('otp', otp);

  //     const res = await axiosInstance.post(
  //       '/public/user-verify-login-otp',
  //       formData.toString(),
  //       { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  //     );

  //     if (res.data.success) {
  //       await AsyncStorage.setItem('isGuest', 'false');
  //       console.log("USE url::::::",res.data)

  //        const {token, user} = res.data;
  //       const userEmail = user.email;
  //       const userId = user.id;
  //       const userRole = user.role;
  //       const userPhone = user.phone;
  //       const userName = user.name;

  //       // Store the extracted data using the storeUserData function
  //       await storeUserData({
  //         name: userName,
  //         email: userEmail,
  //         token: token,
  //         userId: userId,
  //         role: userRole,
  //         phone: userPhone,
  //       });
  //       navigation.reset({ index: 0, routes: [{ name: 'GetStarted' }] });
  //     } else {
  //       setMessage({ type: 'error', text: res.data.message || 'Invalid OTP' });
  //     }
  //   } catch (err) {
  //     console.log(err);
  //     setMessage({ type: 'error', text: 'Something went wrong!' });
  //   } finally {
  //     setLoading(false);
  //   }
  // };


     const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 4) {
      setMessage({ type: 'error', text: 'Enter valid 4-digit OTP' });
      return;
    }
    setLoading(true);
    setMessage(null);

    try {
      const formData = new URLSearchParams();
      formData.append('mobile', phone);
      formData.append('otp', otp);

      const res = await axiosInstance.post(
        'public/user-verify-login-otp',
        formData.toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      if (res.data.success) {
        await AsyncStorage.setItem('isGuest', 'false');
        console.log("USE url::::::",res.data)

         const {token, user} = res.data;
        const userEmail = user.email;
        const userId = user.id;
        const userRole = user.role;
        const userPhone = user.phone;
        const userName = user.name;

        // Store the extracted data using the storeUserData function
        await storeUserData({
          name: userName,
          email: userEmail,
          token: token,
          userId: userId,
          role: userRole,
          phone: userPhone,
        });
        navigation.reset({ index: 0, routes: [{ name: 'GetStarted' }] });
      } else {
        setMessage({ type: 'error', text: res.data.message || 'Invalid OTP' });
      }
    } catch (err) {
    const backendMsg = err?.response?.data?.message || err.message || 'Something went wrong!';
    console.log('Verify OTP Error:', backendMsg, err);
    setMessage({ type: 'error', text: backendMsg });
  } finally {
    setLoading(false);
    }
  };
  // // Skip login
  // const handleSkip = async () => {
  //   await AsyncStorage.setItem('isGuest', 'true');
  //   navigation.reset({ index: 0, routes: [{ name: 'GetStarted' }] });
  // };

  const handleSkip = async () => {
  await AsyncStorage.setItem('isGuest', 'true');
  
  // guest के लिए dummy user data डाल दो
  await storeUserData({
    name: "Guest User",
    email: "",
    token: "",
    userId: "",
    role: "guest",
    phone: "",
  });

  navigation.reset({ index: 0, routes: [{ name: 'GetStarted' }] });
};


  return (
    <View style={styles.container}>
      Login as Vendor Button
      <TouchableOpacity
        onPress={() => navigation.navigate('VendorStackNavigator')}
        style={styles.vendorButton}>
        <Text style={styles.vendorButtonText}>Login As a Vendor</Text>
      </TouchableOpacity>

{/* Top Row: Back Button (only on OTP screen) + Vendor Button */}
<View style={styles.topRow}>
  {showOtpInput && (
    <TouchableOpacity
      style={styles.backButton}
      onPress={() => {
        setShowOtpInput(false);
        setOtp("");
      }}
    >
      <Icon name="arrow-left" size={24} color="#333" />
    </TouchableOpacity>
  )}

  {/* <TouchableOpacity
    onPress={() => navigation.navigate('VendorStackNavigator')}
    style={styles.vendorButton}
  >
    <Text style={styles.vendorButtonText}>Login As a Vendor</Text>
  </TouchableOpacity> */}
</View>



      <Text style={styles.welcomeText}>Welcome!</Text>

      {/* Mobile Number Input */}
     
           {!showOtpInput && (
       <View style={styles.inputContainer}>
         <Icon name="phone" size={20} color="#888" style={styles.inputIcon} />
         <TextInput
           style={styles.input}
           placeholder="Enter Mobile Number"
           placeholderTextColor="#999"
           keyboardType="numeric"
           maxLength={10}
           value={phone}
           onChangeText={setPhone}
           editable={!loading}
         />
       </View>
     )}
     

      {/* OTP Input - only after Send OTP */}
      {showOtpInput && (
        <View style={styles.inputContainer}>
          <Icon name="lock" size={20} color="#888" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter OTP"
            placeholderTextColor="#999"
            keyboardType="numeric"
            maxLength={4}
            value={otp}
            onChangeText={setOtp}
            editable={!loading}
          />
        </View>
      )}

      {/* Send OTP / Verify OTP Button */}
      {!showOtpInput ? (
        <TouchableOpacity
          style={styles.button}
          onPress={handleSendOtp}
          disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Send OTP</Text>}
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={handleVerifyOtp}
          disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify OTP</Text>}
        </TouchableOpacity>
      )}
         
      {/* Message Box */}
      {message && (
        <View style={[styles.messageBox, message.type === 'error' ? styles.errorBox : styles.successBox]}>
          <Text style={message.type === 'error' ? styles.errorText : styles.successText}>
            {message.text}
          </Text>
        </View>
      )}



      {showOtpInput && (
  <TouchableOpacity
    style={styles.resendButton}
    onPress={() => {
      setShowOtpInput(false); // OTP hide
      setOtp("");             // OTP clear
      setMessage(null);           // (optional) phone भी clear कर सकते हो)
    }}
  >
    <Text style={styles.resendText}>Re-Send</Text>
  </TouchableOpacity>
)}


      {/* Skip Button */}
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={styles.skipButtonText}>SkipLogin</Text>
      </TouchableOpacity>

      {/* Sign Up Link */}
      {/* <View style={styles.createAccountContainer}>
        <Text style={styles.createAccountText}>Create an account </Text>
        <TouchableOpacity onPress={() => navigation.navigate('CreateAccountScreen')}>
          <Text style={styles.signUpText}>Sign Up</Text>
        </TouchableOpacity>
      </View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20, alignItems: 'center', justifyContent: 'center' },
  vendorButton: { position: 'absolute', top: 50, right: 20 },
  vendorButtonText: { color: '#FF6F00', textDecorationLine: 'underline', fontWeight: 'bold' },
  welcomeText: { fontSize: 32, fontWeight: 'bold', color: '#333', marginBottom: 40, alignSelf: 'flex-start' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderColor: '#ddd', borderWidth: 1, borderRadius: 10, marginBottom: 15, paddingHorizontal: 10, width: '100%' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, fontSize: 16, color: '#333' },
  button: { backgroundColor: '#FF6F00', padding: 15, borderRadius: 10, alignItems: 'center', width: '100%', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  skipButton: { marginTop: 20 },
  skipButtonText: { color: '#FF6F00', fontSize: 16, textDecorationLine: 'underline', fontWeight: 'bold' },
  createAccountContainer: { flexDirection: 'row', marginTop: 20 },
  createAccountText: { color: '#666', fontSize: 16 },
  signUpText: { color: '#FF6F00', fontSize: 16, fontWeight: 'bold' },
  messageBox: { padding: 10, borderRadius: 8, width: '100%', alignItems: 'center', marginTop: 10 },
  errorBox: { backgroundColor: '#ffe0e0', borderColor: 'red', borderWidth: 1 },
  successBox: { backgroundColor: '#e0ffe0', borderColor: 'green', borderWidth: 1 },
  errorText: { color: 'red', fontSize: 14 },
  successText: { color: 'green', fontSize: 14 },
  topRow: {
  position: 'absolute',
  top: 50,
  left: 20,
  right: 20,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},

backButton: {
  padding: 5,
},
resendButton: {
  marginTop: 5,
  alignSelf: 'flex-end', // screen के right में दिखाने के लिए
},
resendText: {
  color: '#FF6F00',
  fontWeight: 'bold',
  fontSize: 16,
  textDecorationLine: 'underline',
},


// vendorButton: {
//   // pehle wala position hata do
// },

// vendorButtonText: {
//   color: '#FF6F00',
//   textDecorationLine: 'underline',
//   fontWeight: 'bold',
// },


});

export default LoginScreen;
