// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Image,
//   ScrollView,
//   TextInput,
//   ActivityIndicator,
//   Alert, // Keep Alert for other error messages if needed, but remove for logout
//   Modal, // Import Modal for the custom popup
// } from 'react-native';
// import React, {useState, useEffect, useCallback, useRef} from 'react';
// import {removeUserData, getUserData} from '../utils/tokenStorage'; // Adjust the path as necessary
// import {useNavigation, useFocusEffect} from '@react-navigation/native';
// import axiosInstance from '../utils/AxiosInstance'; // Import axiosInstance
// import Feather from 'react-native-vector-icons/Feather';

// export default function Settings() {
//   const navigation = useNavigation();
//   const [userName, setUserName] = useState('New');
//   const [userEmail, setUserEmail] = useState('new@gmail.com');
//   const [userPhone, setUserPhone] = useState('');
//   const [loadingProfile, setLoadingProfile] = useState(true);
//   const [updatingProfile, setUpdatingProfile] = useState(false);
//   const [profileError, setProfileError] = useState(null);
//   const [showProfileEditForm, setShowProfileEditForm] = useState(false);
//   const [showLogoutModal, setShowLogoutModal] = useState(false);

//   const isMounted = useRef(false);

//   useEffect(() => {
//     isMounted.current = true;
//     return () => {
//       isMounted.current = false;
//     };
//   }, []);

//   const fetchUserProfile = useCallback(async () => {
//     setLoadingProfile(true);
//     setProfileError(null);
//     try {
//       const userData = await getUserData();

//       console.log(`User Data:`, JSON.stringify(userData, null, 2));
//       if (userData && userData.token) {
//         // User is logged in, use data from AsyncStorage
//         if (isMounted.current) {
//           // Only update state if component is mounted
//           setUserEmail(userData.email || 'user@example.com');
//           // Since 'name' is not in UserData, initialize userName from email or a default
//           setUserName(userData.email ? userData.email.split('@')[0] : 'User');
//           setUserPhone(''); // Phone is not in UserData, so initialize as empty
//         }
//       } else {
//         // User not logged in
//         if (isMounted.current) {
//           // Only update state if component is mounted
//           setProfileError('User not logged in.');
//           setUserName('Guest');
//           setUserEmail('guest@example.com');
//           setUserPhone('');
//         }
//       }
//     } catch (e) {
//       console.error('Error fetching user profile from AsyncStorage:', e);
//       if (isMounted.current) {
//         // Only update state if component is mounted
//         setProfileError('Could not load profile data from local storage.');
//         setUserName('Guest');
//         setUserEmail('guest@example.com');
//         setUserPhone('');
//       }
//     } finally {
//       if (isMounted.current) {
//         // Only update state if component is mounted
//         setLoadingProfile(false);
//       }
//     }
//   }, []);

//   // Use useFocusEffect to refetch profile data whenever the screen comes into focus
//   useFocusEffect(
//     useCallback(() => {
//       fetchUserProfile();
//       // Reset to main settings view when screen is focused
//       if (isMounted.current) {
//         // Only update state if component is mounted
//         setShowProfileEditForm(false);
//       }
//       return () => {
//         // Optional cleanup if needed when screen loses focus
//       };
//     }, [fetchUserProfile]),
//   );

//   const confirmLogout = () => {
//     if (isMounted.current) {
//       setShowLogoutModal(true); // Show the custom logout modal
//     }
//   };

//   const handleLogout = async () => {
//     setShowLogoutModal(false); // Hide the modal immediately
//     await removeUserData();
//     console.log('User logged out. Navigating to Login.');
//     navigation.reset({
//       index: 0,
//       routes: [{name: 'LoginScreen'}],
//     });
//   };

//   const handleUpdateProfile = async () => {
//     if (!userName.trim() || !userPhone.trim()) {
//       if (isMounted.current) {
//         Alert.alert('Validation Error', 'Name and Phone cannot be empty.');
//       }
//       return;
//     }

//     setUpdatingProfile(true);
//     setProfileError(null);

//     try {
//       // Construct URL-encoded form data
//       const formData = new URLSearchParams();
//       formData.append('name', userName);
//       formData.append('phone', userPhone);

//       const response = await axiosInstance.put(
//         '/web/update-details', // Your API endpoint
//         formData.toString(), // Send as URL-encoded string
//         {
//           headers: {
//             'Content-Type': 'application/x-www-form-urlencoded',
//             // Authorization header is typically handled by axiosInstance if configured
//             // otherwise, you'd add it here: 'Authorization': `Bearer ${userToken}`
//           },
//         },
//       );

//       if (isMounted.current) {
//         if (response.data && response.data.success) {
//           Alert.alert(
//             'Success',
//             response.data.message || 'Profile updated successfully!',
//           );
//           // Refresh profile data after successful update
//           await fetchUserProfile();
//           setShowProfileEditForm(false); // Go back to main settings view
//         } else {
//           Alert.alert(
//             'Error',
//             response.data.message ||
//               'Failed to update profile. Please try again.',
//           );
//           setProfileError(response.data.message || 'Failed to update profile.');
//         }
//       }
//     } catch (e) {
//       console.error('Error updating profile:', e);
//       let errorMessage = 'Failed to update profile. Please try again.';
//       if (e.response) {
//         errorMessage =
//           e.response.data?.message || `Server Error: ${e.response.status}`;
//       } else if (e.request) {
//         errorMessage =
//           'Network Error: No response from server. Check your internet connection.';
//       } else {
//         errorMessage = `Error: ${e.message}`;
//       }
//       if (isMounted.current) {
//         Alert.alert('Update Failed', errorMessage);
//         setProfileError(errorMessage);
//       }
//     } finally {
//       if (isMounted.current) {
//         setUpdatingProfile(false);
//       }
//     }
//   };

//   // Function for navigation to other sections
//   const navigateTo = screenName => {
//     console.log(`Navigating to ${screenName}`);
//     if (screenName === 'Profile') {
//       setShowProfileEditForm(true); // Show the profile edit form
//     } else if (screenName === 'MyOrders') {
//       navigation.navigate('ShoppingBag'); // Assuming ShoppingBag is for orders
//     } else if (screenName === 'Addresses') {
//       navigation.navigate('AllAddresses');
//     } else if (screenName === 'Wishlist') {
//       navigation.navigate('Wishlist');
//     } else {
//       if (isMounted.current) {
//         Alert.alert(
//           'Navigation',
//           `Navigate to ${screenName} is not yet implemented.`,
//         );
//       }
//     }
//   };

//   if (loadingProfile) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#FF6F00" />
//         <Text style={styles.loadingText}>Loading profile...</Text>
//       </View>
//     );
//   }

//   // Conditional rendering based on showProfileEditForm state
//   if (showProfileEditForm) {
//     return (
//       <View style={styles.container}>
//         <ScrollView contentContainerStyle={styles.scrollViewContent}>
//           <View
//             style={{
//               flexDirection: 'row',
//               // top:20,
//               alignItems: 'center',
//               marginBottom: 30,
//               gap: 50,
//             }}>
//             <TouchableOpacity
//               onPress={() => {
//                 setShowProfileEditForm(false);
//               }}
//               style={{
//                 height: 20,
//                 width: 20,
//                 alignItems: 'center',
//                 // backgroundColor:"red"
//               }}>
//               <Image
//                 source={require('../../assets/images/backIcon.png')}
//                 style={{
//                   height: 15,
//                   width: 20,
//                   tintColor: 'black',
//                   resizeMode: 'contain',
//                 }}
//               />
//             </TouchableOpacity>
//             <Text style={[styles.headerTitle, {marginBottom: 0}]}>
//               Edit Profile
//             </Text>
//           </View>

//           {profileError && <Text style={styles.errorText}>{profileError}</Text>}

//           <View style={styles.formGroup}>
//             <Text style={styles.label}>Name</Text>
//             <TextInput
//               style={styles.input}
//               value={userName}
//               onChangeText={setUserName}
//               placeholder="Enter your name"
//               placeholderTextColor="#999"
//             />
//           </View>

//           <View style={styles.formGroup}>
//             <Text style={styles.label}>Phone</Text>
//             <TextInput
//               style={styles.input}
//               value={userPhone}
//               onChangeText={setUserPhone}
//               placeholder="Enter your phone number"
//               placeholderTextColor="#999"
//               keyboardType="phone-pad"
//             />
//           </View>

//           <TouchableOpacity
//             style={styles.updateButton}
//             onPress={handleUpdateProfile}
//             disabled={updatingProfile}>
//             {updatingProfile ? (
//               <ActivityIndicator color="#fff" size="small" />
//             ) : (
//               <Text style={styles.updateButtonText}>Update Profile</Text>
//             )}
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={styles.cancelButton}
//             onPress={() => setShowProfileEditForm(false)}
//             disabled={updatingProfile}>
//             <Text style={styles.cancelButtonText}>Cancel</Text>
//           </TouchableOpacity>
//         </ScrollView>
//       </View>
//     );
//   }

//   // Default Settings Menu View
//   return (
//     <View style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollViewContent}>
//         {/* Header/Title */}

//         <Text style={styles.headerTitle}>Profile</Text>

//         {/* Profile Card */}

//         <View style={styles.profileCard}>
//           {/* <Image
//             source={require('../../assets/images/Profile.png')}
//             style={styles.avatar}
//           /> */}

//           <Feather
//             size={50}
//             name="user"
//             color="black"
//             style={{right: 7, bottom: 1}}
//           />

//           <View style={styles.profileInfo}>
//             <Text style={styles.profileName}>{userName}</Text>
//             <Text style={styles.profileEmail}>{userEmail}</Text>
//           </View>
//         </View>

//         {/* Menu Items Card */}
//         <View style={styles.menuCard}>
//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigateTo('Profile')}>
//             <Feather
//               size={26}
//               name="user"
//               color="black"
//               style={{right: 7, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>Profile</Text>
//           </TouchableOpacity>

//           <View style={styles.separator} />

//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigateTo('MyOrders')}>
//             <Feather
//               size={26}
//               name="shopping-bag"
//               color="black"
//               style={{right: 7, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>My Orders</Text>
//           </TouchableOpacity>

//           <View style={styles.separator} />

//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigateTo('Addresses')}>
//             <Feather
//               size={26}
//               name="plus"
//               color="black"
//               style={{right: 7, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>Addresses</Text>
//           </TouchableOpacity>
//           <View style={styles.separator} />
//           <TouchableOpacity
//             style={{...styles.menuItem, left: 3}}
//             onPress={() => navigation.navigate('Wishlist')}>
//             <Feather
//               size={26}
//               name="heart"
//               color="black"
//               style={{right: 10, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>Wishlist</Text>
//           </TouchableOpacity>
//         </View>

//         {/* Logout Button Card (or directly as a button) */}
//         <View style={styles.logoutCard}>
//           <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
//             <Feather
//               size={26}
//               name="log-out"
//               color="black"
//               style={{right: 10, bottom: 1}}
//             />
//             <Text style={styles.logoutButtonText}>Logout</Text>
//           </TouchableOpacity>
//         </View>
//       </ScrollView>

//       {/* Custom Logout Confirmation Modal */}
//       <Modal
//         animationType="fade"
//         transparent={true}
//         visible={showLogoutModal}
//         onRequestClose={() => setShowLogoutModal(false)}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Logout</Text>
//             <Text style={styles.modalMessage}>Do you want to logout?</Text>
//             <View style={styles.modalButtonsContainer}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalCancelButton]}
//                 onPress={() => setShowLogoutModal(false)}>
//                 <Text style={styles.modalButtonText}>No</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalConfirmButton]}
//                 onPress={handleLogout}>
//                 <Text style={styles.modalButtonText}>Yes</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f8f8', // Light background for the whole screen
//   },
//   scrollViewContent: {
//     padding: 20,
//     paddingTop: 50, // Adjust for status bar/header
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 30,
//     textAlign: 'center',
//   },
//   profileCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     padding: 15,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   avatar: {
//     width: 60,
//     height: 60,
//     borderRadius: 30, // Makes it circular
//     marginRight: 15,
//     backgroundColor: '#FF6F00', // Placeholder background
//   },
//   profileInfo: {
//     flex: 1,
//   },
//   profileName: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   profileEmail: {
//     fontSize: 14,
//     color: '#777',
//   },
//   profileErrorText: {
//     fontSize: 14,
//     color: 'red',
//   },
//   menuCard: {
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     overflow: 'hidden', // Ensures separator doesn't bleed outside
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 15,
//     paddingHorizontal: 15,
//     backgroundColor: '#fff',
//   },
//   menuIcon: {
//     width: 24,
//     height: 24,
//     marginRight: 15,
//     tintColor: '#FF6F00', // Icon color
//   },
//   menuItemText: {
//     fontSize: 16,
//     color: '#333',
//     flex: 1, // Allows text to take up remaining space
//   },
//   separator: {
//     height: 1,
//     backgroundColor: '#f0f0f0',
//     marginLeft: 24, // Align with text, past the icon
//   },
//   logoutCard: {
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     marginBottom: 20, // Added margin for consistency
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     overflow: 'hidden',
//   },
//   logoutButton: {
//     flexDirection: 'row', // To align icon and text
//     alignItems: 'center',
//     paddingVertical: 15,
//     paddingHorizontal: 15,
//     backgroundColor: '#FFEFE0', // Light orange background for the logout button
//     borderRadius: 10, // Apply border radius to the button itself
//   },
//   logoutButtonText: {
//     color: '#FF6F00', // Orange text for logout
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginLeft: 15, // Space between icon and text
//   },
//   // Styles for the profile edit form
//   formGroup: {
//     width: '100%',
//     marginBottom: 20,
//   },
//   label: {
//     fontSize: 16,
//     color: '#555',
//     marginBottom: 8,
//     fontWeight: '600',
//   },
//   input: {
//     width: '100%',
//     padding: 12,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     fontSize: 16,
//     color: '#333',
//     backgroundColor: '#fff',
//   },
//   updateButton: {
//     backgroundColor: '#FF6F00',
//     paddingVertical: 15,
//     paddingHorizontal: 40,
//     borderRadius: 10,
//     marginTop: 20,
//     width: '100%',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.2,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   updateButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   cancelButton: {
//     backgroundColor: '#ccc', // A neutral color for cancel
//     paddingVertical: 15,
//     paddingHorizontal: 40,
//     borderRadius: 10,
//     marginTop: 10,
//     width: '100%',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     elevation: 2,
//   },
//   cancelButtonText: {
//     color: '#333',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   errorText: {
//     color: 'red',
//     marginBottom: 20,
//     textAlign: 'center',
//     fontSize: 14,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f8f8f8',
//   },
//   loadingText: {
//     marginTop: 10,
//     fontSize: 16,
//     color: '#555',
//   },
//   // Styles for the custom modal
//   modalOverlay: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.5)', // Semi-transparent background
//   },
//   modalContainer: {
//     width: '80%',
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     padding: 20,
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.25,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 15,
//     color: '#333',
//   },
//   modalMessage: {
//     fontSize: 16,
//     marginBottom: 25,
//     textAlign: 'center',
//     color: '#555',
//   },
//   modalButtonsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     width: '100%',
//   },
//   modalButton: {
//     flex: 1,
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginHorizontal: 5,
//   },
//   modalCancelButton: {
//     backgroundColor: '#ccc', // Grey for "No"
//   },
//   modalConfirmButton: {
//     backgroundColor: '#FF6F00', // Orange for "Yes"
//   },
//   modalButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });

// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   Image,
//   ScrollView,
//   TextInput,
//   ActivityIndicator,
//   Alert,
//   Modal,
// } from 'react-native';
// import React, {useState, useEffect, useCallback, useRef} from 'react';
// import {
//   removeUserData,
//   getUserData,
//   storeUserData,
// } from '../utils/tokenStorage'; // Import storeUserData
// import {useNavigation, useFocusEffect} from '@react-navigation/native';
// import axiosInstance from '../utils/AxiosInstance';
// import Feather from 'react-native-vector-icons/Feather';

// export default function Settings() {
//   const navigation = useNavigation();
//   const [userName, setUserName] = useState('New');
//   const [userEmail, setUserEmail] = useState('new@gmail.com');
//   const [userPhone, setUserPhone] = useState('');
//   const [loadingProfile, setLoadingProfile] = useState(true);
//   const [updatingProfile, setUpdatingProfile] = useState(false);
//   const [profileError, setProfileError] = useState(null);
//   const [showProfileEditForm, setShowProfileEditForm] = useState(false);
//   const [showLogoutModal, setShowLogoutModal] = useState(false);

//   const isMounted = useRef(false);

//   useEffect(() => {
//     isMounted.current = true;
//     return () => {
//       isMounted.current = false;
//     };
//   }, []);

//   const fetchUserProfile = useCallback(async () => {
//     setLoadingProfile(true);
//     setProfileError(null);
//     try {
//       const userData = await getUserData();

//       console.log(`User Data:`, JSON.stringify(userData, null, 2));
//       if (userData && userData.token) {
//         if (isMounted.current) {
//           // Use name and phone from userData if available, otherwise fallback
//           setUserName(userData.name || userData.email.split('@')[0] || 'User');
//           setUserEmail(userData.email || 'user@example.com');
//           setUserPhone(userData.phone || '');
//         }
//       } else {
//         if (isMounted.current) {
//           setProfileError('User not logged in.');
//           setUserName('Guest');
//           setUserEmail('guest@example.com');
//           setUserPhone('');
//         }
//       }
//     } catch (e) {
//       console.error('Error fetching user profile from AsyncStorage:', e);
//       if (isMounted.current) {
//         setProfileError('Could not load profile data from local storage.');
//         setUserName('Guest');
//         setUserEmail('guest@example.com');
//         setUserPhone('');
//       }
//     } finally {
//       if (isMounted.current) {
//         setLoadingProfile(false);
//       }
//     }
//   }, []);

//   useFocusEffect(
//     useCallback(() => {
//       fetchUserProfile();
//       if (isMounted.current) {
//         setShowProfileEditForm(false);
//       }
//       return () => {
//         // Optional cleanup if needed when screen loses focus
//       };
//     }, [fetchUserProfile]),
//   );

//   const confirmLogout = () => {
//     if (isMounted.current) {
//       setShowLogoutModal(true);
//     }
//   };

//   const handleLogout = async () => {
//     setShowLogoutModal(false);
//     await removeUserData();
//     console.log('User logged out. Navigating to Login.');
//     navigation.reset({
//       index: 0,
//       routes: [{name: 'LoginScreen'}],
//     });
//   };

//   const handleUpdateProfile = async () => {
//     if (!userName.trim() || !userPhone.trim()) {
//       if (isMounted.current) {
//         Alert.alert('Validation Error', 'Name and Phone cannot be empty.');
//       }
//       return;
//     }

//     setUpdatingProfile(true);
//     setProfileError(null);

//     try {
//       const formData = new URLSearchParams();
//       formData.append('name', userName);
//       formData.append('phone', userPhone);

//       const response = await axiosInstance.put(
//         '/web/update-details',
//         formData.toString(),
//         {
//           headers: {
//             'Content-Type': 'application/x-www-form-urlencoded',
//           },
//         },
//       );

//       if (isMounted.current) {
//         if (response.data && response.data.success) {
//           Alert.alert(
//             'Success',
//             response.data.message || 'Profile updated successfully!',
//           );
//           // Get current user data from local storage to merge with updated fields
//           const existingUserData = await getUserData();
//           // Update local storage with the new name and phone number
//           await storeUserData({
//             ...existingUserData, // Keep existing token, email, userId, role
//             name: userName,
//             phone: userPhone,
//           });

//           await fetchUserProfile(); // Refetch profile data to ensure UI is updated
//           setShowProfileEditForm(false);
//         } else {
//           Alert.alert(
//             'Error',
//             response.data.message ||
//               'Failed to update profile. Please try again.',
//           );
//           setProfileError(response.data.message || 'Failed to update profile.');
//         }
//       }
//     } catch (e) {
//       console.error('Error updating profile:', e);
//       let errorMessage = 'Failed to update profile. Please try again.';
//       if (e.response) {
//         errorMessage =
//           e.response.data?.message || `Server Error: ${e.response.status}`;
//       } else if (e.request) {
//         errorMessage =
//           'Network Error: No response from server. Check your internet connection.';
//       } else {
//         errorMessage = `Error: ${e.message}`;
//       }
//       if (isMounted.current) {
//         Alert.alert('Update Failed', errorMessage);
//         setProfileError(errorMessage);
//       }
//     } finally {
//       if (isMounted.current) {
//         setUpdatingProfile(false);
//       }
//     }
//   };

//   const navigateTo = screenName => {
//     console.log(`Navigating to ${screenName}`);
//     if (screenName === 'Profile') {
//       setShowProfileEditForm(true);
//     } else if (screenName === 'MyOrders') {
//       navigation.navigate('ShoppingBag');
//     } else if (screenName === 'Addresses') {
//       navigation.navigate('AllAddresses');
//     } else if (screenName === 'Wishlist') {
//       navigation.navigate('Wishlist');
//     } else {
//       if (isMounted.current) {
//         Alert.alert(
//           'Navigation',
//           `Maps to ${screenName} is not yet implemented.`,
//         );
//       }
//     }
//   };

//   if (loadingProfile) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#FF6F00" />
//         <Text style={styles.loadingText}>Loading profile...</Text>
//       </View>
//     );
//   }

//   if (showProfileEditForm) {
//     return (
//       <View style={styles.container}>
//         <ScrollView contentContainerStyle={styles.scrollViewContent}>
//           <View
//             style={{
//               flexDirection: 'row',
//               alignItems: 'center',
//               marginBottom: 30,
//               gap: 50,
//             }}>
//             <TouchableOpacity
//               onPress={() => {
//                 setShowProfileEditForm(false);
//               }}
//               style={{
//                 height: 20,
//                 width: 20,
//                 alignItems: 'center',
//               }}>
//               <Image
//                 source={require('../../assets/images/backIcon.png')}
//                 style={{
//                   height: 15,
//                   width: 20,
//                   tintColor: 'black',
//                   resizeMode: 'contain',
//                 }}
//               />
//             </TouchableOpacity>
//             <Text style={[styles.headerTitle, {marginBottom: 0}]}>
//               Edit Profile
//             </Text>
//           </View>

//           {profileError && <Text style={styles.errorText}>{profileError}</Text>}

//           <View style={styles.formGroup}>
//             <Text style={styles.label}>Name</Text>
//             <TextInput
//               style={styles.input}
//               value={userName}
//               onChangeText={setUserName}
//               placeholder="Enter your name"
//               placeholderTextColor="#999"
//             />
//           </View>

//           <View style={styles.formGroup}>
//             <Text style={styles.label}>Phone</Text>
//             <TextInput
//               style={styles.input}
//               value={userPhone}
//               onChangeText={setUserPhone}
//               placeholder="Enter your phone number"
//               placeholderTextColor="#999"
//               keyboardType="phone-pad"
//             />
//           </View>

//           <TouchableOpacity
//             style={styles.updateButton}
//             onPress={handleUpdateProfile}
//             disabled={updatingProfile}>
//             {updatingProfile ? (
//               <ActivityIndicator color="#fff" size="small" />
//             ) : (
//               <Text style={styles.updateButtonText}>Update Profile</Text>
//             )}
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={styles.cancelButton}
//             onPress={() => setShowProfileEditForm(false)}
//             disabled={updatingProfile}>
//             <Text style={styles.cancelButtonText}>Cancel</Text>
//           </TouchableOpacity>
//         </ScrollView>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollViewContent}>
//         <Text style={styles.headerTitle}>Profile</Text>

//         <View style={styles.profileCard}>
//           <Feather
//             size={50}
//             name="user"
//             color="black"
//             style={{right: 7, bottom: 1}}
//           />

//           <View style={styles.profileInfo}>
//             <Text style={styles.profileName}>{userName}</Text>
//             <Text style={styles.profileEmail}>{userEmail}</Text>
//             {userPhone ? (
//               <Text style={styles.profilePhone}>{userPhone}</Text>
//             ) : null}
//           </View>
//         </View>

//         <View style={styles.menuCard}>
//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigateTo('Profile')}>
//             <Feather
//               size={26}
//               name="user"
//               color="black"
//               style={{right: 7, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>Profile</Text>
//           </TouchableOpacity>

//           <View style={styles.separator} />

//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigateTo('MyOrders')}>
//             <Feather
//               size={26}
//               name="shopping-bag"
//               color="black"
//               style={{right: 7, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>My Orders</Text>
//           </TouchableOpacity>

//           <View style={styles.separator} />

//           <TouchableOpacity
//             style={styles.menuItem}
//             onPress={() => navigateTo('Addresses')}>
//             <Feather
//               size={26}
//               name="plus"
//               color="black"
//               style={{right: 7, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>Addresses</Text>
//           </TouchableOpacity>
//           <View style={styles.separator} />
//           <TouchableOpacity
//             style={{...styles.menuItem, left: 3}}
//             onPress={() => navigation.navigate('Wishlist')}>
//             <Feather
//               size={26}
//               name="heart"
//               color="black"
//               style={{right: 10, bottom: 1}}
//             />
//             <Text style={styles.menuItemText}>Wishlist</Text>
//           </TouchableOpacity>
//         </View>

//         <View style={styles.logoutCard}>
//           <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
//             <Feather
//               size={26}
//               name="log-out"
//               color="black"
//               style={{right: 10, bottom: 1}}
//             />
//             <Text style={styles.logoutButtonText}>Logout</Text>
//           </TouchableOpacity>
//         </View>
//       </ScrollView>

//       <Modal
//         animationType="fade"
//         transparent={true}
//         visible={showLogoutModal}
//         onRequestClose={() => setShowLogoutModal(false)}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Logout</Text>
//             <Text style={styles.modalMessage}>Do you want to logout?</Text>
//             <View style={styles.modalButtonsContainer}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalCancelButton]}
//                 onPress={() => setShowLogoutModal(false)}>
//                 <Text style={styles.modalButtonText}>No</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalConfirmButton]}
//                 onPress={handleLogout}>
//                 <Text style={styles.modalButtonText}>Yes</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f8f8',
//   },
//   scrollViewContent: {
//     padding: 20,
//     paddingTop: 50,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 30,
//     textAlign: 'center',
//   },
//   profileCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     padding: 15,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   avatar: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     marginRight: 15,
//     backgroundColor: '#FF6F00',
//   },
//   profileInfo: {
//     flex: 1,
//   },
//   profileName: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//   },
//   profileEmail: {
//     fontSize: 14,
//     color: '#777',
//   },
//   profilePhone: {
//     // Added style for phone number
//     fontSize: 14,
//     color: '#777',
//     marginTop: 2,
//   },
//   profileErrorText: {
//     fontSize: 14,
//     color: 'red',
//   },
//   menuCard: {
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     overflow: 'hidden',
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 15,
//     paddingHorizontal: 15,
//     backgroundColor: '#fff',
//   },
//   menuIcon: {
//     width: 24,
//     height: 24,
//     marginRight: 15,
//     tintColor: '#FF6F00',
//   },
//   menuItemText: {
//     fontSize: 16,
//     color: '#333',
//     flex: 1,
//   },
//   separator: {
//     height: 1,
//     backgroundColor: '#f0f0f0',
//     marginLeft: 24,
//   },
//   logoutCard: {
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     marginBottom: 20,
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//     elevation: 3,
//     overflow: 'hidden',
//   },
//   logoutButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 15,
//     paddingHorizontal: 15,
//     backgroundColor: '#FFEFE0',
//     borderRadius: 10,
//   },
//   logoutButtonText: {
//     color: '#FF6F00',
//     fontSize: 16,
//     fontWeight: 'bold',
//     marginLeft: 15,
//   },
//   formGroup: {
//     width: '100%',
//     marginBottom: 20,
//   },
//   label: {
//     fontSize: 16,
//     color: '#555',
//     marginBottom: 8,
//     fontWeight: '600',
//   },
//   input: {
//     width: '100%',
//     padding: 12,
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 8,
//     fontSize: 16,
//     color: '#333',
//     backgroundColor: '#fff',
//   },
//   updateButton: {
//     backgroundColor: '#FF6F00',
//     paddingVertical: 15,
//     paddingHorizontal: 40,
//     borderRadius: 10,
//     marginTop: 20,
//     width: '100%',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.2,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   updateButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   cancelButton: {
//     backgroundColor: '#ccc',
//     paddingVertical: 15,
//     paddingHorizontal: 40,
//     borderRadius: 10,
//     marginTop: 10,
//     width: '100%',
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.1,
//     shadowRadius: 3,
//     elevation: 2,
//   },
//   cancelButtonText: {
//     color: '#333',
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   errorText: {
//     color: 'red',
//     marginBottom: 20,
//     textAlign: 'center',
//     fontSize: 14,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f8f8f8',
//   },
//   loadingText: {
//     marginTop: 10,
//     fontSize: 16,
//     color: '#555',
//   },
//   modalOverlay: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//   },
//   modalContainer: {
//     width: '80%',
//     backgroundColor: '#fff',
//     borderRadius: 10,
//     padding: 20,
//     alignItems: 'center',
//     shadowColor: '#000',
//     shadowOffset: {width: 0, height: 2},
//     shadowOpacity: 0.25,
//     shadowRadius: 4,
//     elevation: 5,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 15,
//     color: '#333',
//   },
//   modalMessage: {
//     fontSize: 16,
//     marginBottom: 25,
//     textAlign: 'center',
//     color: '#555',
//   },
//   modalButtonsContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     width: '100%',
//   },
//   modalButton: {
//     flex: 1,
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: 'center',
//     marginHorizontal: 5,
//   },
//   modalCancelButton: {
//     backgroundColor: '#ccc',
//   },
//   modalConfirmButton: {
//     backgroundColor: '#FF6F00',
//   },
//   modalButtonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
// });

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  Platform, // Import Platform for OS-specific date picker behavior
} from 'react-native';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  removeUserData,
  getUserData,
  storeUserData,
} from '../utils/tokenStorage'; // Import storeUserData
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import axiosInstance from '../utils/AxiosInstance';
import Feather from 'react-native-vector-icons/Feather';
import DateTimePicker from '@react-native-community/datetimepicker'; // Import DateTimePicker

export default function Settings() {
  const navigation = useNavigation();
  const [userName, setUserName] = useState(''); // Initialize with empty string
  const [userEmail, setUserEmail] = useState(''); // Initialize with empty string
  const [userPhone, setUserPhone] = useState(''); // Initialize with empty string
  const [userDob, setUserDob] = useState(null); // State for Date of Birth (Date object)
  const [showDatePicker, setShowDatePicker] = useState(false); // State to control date picker visibility

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [showProfileEditForm, setShowProfileEditForm] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchUserProfile = useCallback(async () => {
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const userData = await getUserData();

      // console.log(`User Data:`, JSON.stringify(userData, null, 2)); // Keep this for debugging API response if needed
      if (userData && userData.token) {
        if (isMounted.current) {
          // Use name, email, phone, and dob from userData if available
          setUserName(userData.name || userData.email?.split('@')[0] || 'User');
          setUserEmail(userData.email || '');
          setUserPhone(userData.phone || '');
          // Parse DOB string from API to a Date object
          if (userData.dob) {
            setUserDob(new Date(userData.dob));
          } else {
            setUserDob(null); // Or new Date() if you want to default to today
          }
        }
      } else {
        if (isMounted.current) {
          setProfileError('User not logged in.');
          setUserName('Guest');
          setUserEmail('guest@example.com');
          setUserPhone('');
          setUserDob(null);
        }
      }
    } catch (e) {
      console.error('Error fetching user profile from AsyncStorage:', e);
      if (isMounted.current) {
        setProfileError('Could not load profile data from local storage.');
        setUserName('Guest');
        setUserEmail('guest@example.com');
        setUserPhone('');
        setUserDob(null);
      }
    } finally {
      if (isMounted.current) {
        setLoadingProfile(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchUserProfile();
      if (isMounted.current) {
        setShowProfileEditForm(false);
      }
      return () => {
        // Optional cleanup if needed when screen loses focus
      };
    }, [fetchUserProfile]),
  );

  const confirmLogout = () => {
    if (isMounted.current) {
      setShowLogoutModal(true);
    }
  };

  const handleLogout = async () => {
    setShowLogoutModal(false);
    await removeUserData();
    console.log('User logged out. Navigating to Login.');
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen' }],
    });
  };

  const handleUpdateProfile = async () => {
    if (!userName.trim() || !userPhone.trim()) {
      if (isMounted.current) {
        Alert.alert('Validation Error', 'Name and Phone cannot be empty.');
      }
      return;
    }

    setUpdatingProfile(true);
    setProfileError(null);

    try {
      const formData = new URLSearchParams();
      formData.append('name', userName);
      formData.append('phone', userPhone);
      formData.append('email', userEmail)
      // Format DOB to 'YYYY-MM-DD' if available
      if (userDob) {
        const formattedDob = userDob.toISOString().split('T')[0]; // YYYY-MM-DD
        formData.append('dob', formattedDob);
      }

      // console.log("")++++++++++++++++++

      const response = await axiosInstance.put(
        '/web/update-details',
        formData.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );
      console.log('====================================');
      console.log(response, 'dddddddddddddd');
      console.log('====================================');

      if (isMounted.current) {
        if (response.data && response.data.success) {
          Alert.alert(
            'Success',
            response.data.message || 'Profile updated successfully!',
          );
          // Get current user data from local storage to merge with updated fields
          const existingUserData = await getUserData();
          // Update local storage with the new name, phone number, and DOB
          await storeUserData({
            ...existingUserData, // Keep existing token, email, userId, role
            name: userName,
            phone: userPhone, 
            email:userEmail,
            dob: userDob ? userDob.toISOString().split('T')[0] : null, // Store as YYYY-MM-DD string
          });

          await fetchUserProfile(); // Refetch profile data to ensure UI is updated
          setShowProfileEditForm(false);
        } else {
          Alert.alert(
            'Error',
            response.data.message ||
            'Failed to update profile. Please try again.',
          );
          setProfileError(response.data.message || 'Failed to update profile.');
        }
      }
    } catch (e) {
      console.error('Error updating profile:', e);
      let errorMessage = 'Failed to update profile. Please try again.';
      if (e.response) {
        errorMessage =
          e.response.data?.message || `Server Error: ${e.response.status}`;
      } else if (e.request) {
        errorMessage =
          'Network Error: No response from server. Check your internet connection.';
      } else {
        errorMessage = `Error: ${e.message}`;
      }
      if (isMounted.current) {
        Alert.alert('Update Failed', errorMessage);
        setProfileError(errorMessage);
      }
    } finally {
      if (isMounted.current) {
        setUpdatingProfile(false);
      }
    }
  };

  const navigateTo = screenName => {
    console.log(`Navigating to ${screenName}`);
    if (screenName === 'Profile') {
      setShowProfileEditForm(true);
    } else if (screenName === 'MyOrders') {
      navigation.navigate('MyOrders');
    } else if (screenName === 'Addresses') {
      navigation.navigate('AllAddresses');
    } else if (screenName === 'Wishlist') {
      navigation.navigate('Wishlist');
    } else {
      if (isMounted.current) {
        Alert.alert(
          'Navigation',
          `Maps to ${screenName} is not yet implemented.`,
        );
      }
    }
  };

  const onChangeDate = (event, selectedDate) => {
    const currentDate = selectedDate || userDob; // Fallback to current date if user cancels
    setShowDatePicker(Platform.OS === 'ios'); // On iOS, the picker remains open unless explicitly closed
    setUserDob(currentDate);
  };

  const showDatepicker = () => {
    setShowDatePicker(true);
  };

  // Function to format DOB for display
  const formatDobForDisplay = dobDate => {
    if (!dobDate) {
      return 'dd-mm-yyyy';
    }
    const day = String(dobDate.getDate()).padStart(2, '0');
    const month = String(dobDate.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = dobDate.getFullYear();
    return `${day}-${month}-${year}`;
  };

  if (loadingProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6F00" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (showProfileEditForm) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 30,
              gap: 50,
            }}>
            <TouchableOpacity
              onPress={() => {
                setShowProfileEditForm(false);
              }}
              style={{
                height: 20,
                width: 20,
                alignItems: 'center',
              }}>
              <Image
                source={require('../../assets/images/backIcon.png')}
                style={{
                  height: 15,
                  width: 20,
                  tintColor: 'black',
                  resizeMode: 'contain',
                }}
              />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { marginBottom: 0 }]}>
              Edit Profile
            </Text>
          </View>

          {profileError && <Text style={styles.errorText}>{profileError}</Text>}

          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={userName}
              onChangeText={setUserName}
              placeholder="Enter your name"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input} // Apply read-only style
              value={userEmail}
              onChangeText={setUserEmail}
              // editable={true} // Make it read-only
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone</Text>
            <TextInput
              style={styles.input}
              value={userPhone}
              onChangeText={setUserPhone}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Date of Birth</Text>
            <TouchableOpacity
              onPress={showDatepicker}
              style={styles.datePickerInput}>
              <TextInput
                style={styles.input}
                value={formatDobForDisplay(userDob)}
                editable={false} // Make it read-only, controlled by TouchableOpacity
                placeholder="dd-mm-yyyy"
                placeholderTextColor="#999"
              />
              <Feather
                name="calendar"
                size={20}
                color="#555"
                style={styles.calendarIcon}
              />
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                testID="dateTimePicker"
                value={userDob || new Date()} // Default to current date if userDob is null
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onChangeDate}
                maximumDate={new Date()} // Prevent selecting future dates
              />
            )}
          </View>

          <TouchableOpacity
            style={styles.updateButton}
            onPress={handleUpdateProfile}
            disabled={updatingProfile}>
            {updatingProfile ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.updateButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setShowProfileEditForm(false)}
            disabled={updatingProfile}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Text style={styles.headerTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <Image
            source={require('../../assets/Profile1.png')}
            style={styles.profileImage}
          />

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userName}</Text>
            <Text style={styles.profileEmail}>{userEmail}</Text>
            {userPhone ? (
              <Text style={styles.profilePhone}>{userPhone}</Text>
            ) : null}
            {userDob ? (
              <Text style={styles.profilePhone}>
                DOB: {formatDobForDisplay(userDob)}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.menuCard}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo('Profile')}>
            <Feather
              size={26}
              name="user"
              color="black"
              style={{ right: 7, bottom: 1 }}
            />
            <Text style={styles.menuItemText}>Profile</Text>
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo('MyOrders')}>
            <Feather
              size={26}
              name="shopping-bag"
              color="black"
              style={{ right: 7, bottom: 1 }}
            />
            <Text style={styles.menuItemText}>My Orders</Text>
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo('Addresses')}>
            <Feather
              size={26}
              name="plus"
              color="black"
              style={{ right: 7, bottom: 1 }}
            />
            <Text style={styles.menuItemText}>Addresses</Text>
          </TouchableOpacity>

          <View style={styles.separator} />
          <TouchableOpacity
            style={{ ...styles.menuItem, left: 3 }}
            onPress={() => navigation.navigate('Wishlist')}>
            <Feather
              size={26}
              name="heart"
              color="black"
              style={{ right: 10, bottom: 1 }}
            />
            <Text style={styles.menuItemText}>Wishlist</Text>
          </TouchableOpacity>

          <View style={styles.separator} />
          <TouchableOpacity
            style={{ ...styles.menuItem, left: 3 }}
            onPress={() => navigation.navigate('ContactInformation')}>
            <Feather
              name="help-circle"
              size={26}
              color="black"
              style={{ right: 10, bottom: 1 }}
            />
            <Text style={styles.menuItemText}>Contact Us</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.logoutCard}>
          <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
            <Feather
              size={26}
              name="log-out"
              color="black"
              style={{ right: 10, bottom: 1 }}
            />
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent={true}
        visible={showLogoutModal}
        onRequestClose={() => setShowLogoutModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalMessage}>Do you want to logout?</Text>
            <View style={styles.modalButtonsContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setShowLogoutModal(false)}>
                <Text style={styles.modalButtonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmButton]}
                onPress={handleLogout}>
                <Text style={styles.modalButtonText}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  scrollViewContent: {
    padding: 20,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 15,
    backgroundColor: '#FF6F00',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  profileEmail: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 40, // circular image
    marginRight: 10,
  },

  profilePhone: {
    // Added style for phone number
    fontSize: 14,
    color: '#777',
    marginTop: 2,
  },
  profileErrorText: {
    fontSize: 14,
    color: 'red',
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
  },
  menuIcon: {
    width: 24,
    height: 24,
    marginRight: 15,
    tintColor: '#FF6F00',
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 24,
  },
  logoutCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 15,
    backgroundColor: '#FFEFE0',
    borderRadius: 10,
  },
  logoutButtonText: {
    color: '#FF6F00',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 15,
  },
  formGroup: {
    width: '100%',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    width: '100%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  readOnlyInput: {
    backgroundColor: '#f0f0f0', // Slightly different background for read-only
    color: '#888', // Lighter text color
  },
  datePickerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    // paddingRight: 12, // Space for calendar icon
  },
  calendarIcon: {
    position: 'absolute',
    right: 15,
    top: '50%',
    transform: [{ translateY: -10 }], // Center vertically
  },
  updateButton: {
    backgroundColor: '#FF6F00',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#ccc',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  modalMessage: {
    fontSize: 16,
    marginBottom: 25,
    textAlign: 'center',
    color: '#555',
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  modalCancelButton: {
    backgroundColor: '#ccc',
  },
  modalConfirmButton: {
    backgroundColor: '#FF6F00',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
