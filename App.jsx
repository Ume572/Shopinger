// import React, { useState, useEffect } from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { ActivityIndicator, View, StyleSheet } from 'react-native';
// import { getUserData } from './src/utils/tokenStorage';
// import { TouchableOpacity, Alert } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// import Home from './src/Screens/Home';
// import LoginScreen from './src/Screens/LoginScreen';
// import CreateAccountScreen from './src/Screens/CreateAccountScreen';
// import ForgotPassword from './src/Screens/ForgotPassword';
// import GetStarted from './src/Screens/GetStarted';
// import ProductsPage from './src/Screens/ProductsPage';
// import Search from './src/Screens/Search';
// import Settings from './src/Screens/Settings';
// import Wishlist from './src/Screens/Wishlist';
// import Cart from './src/Screens/Cart';
// import ReviewsScreen from './src/Screens/Reviews';
// import AddReviewScreen from './src/Screens/AddReview';
// import CheckoutScreen from './src/Screens/Checkout';
// import CheckoutProduct from './src/Screens/CheckoutProduct';
// import StaticShoppingBagScreen from './src/Screens/ShoppingBag';
// import Payment from './src/Screens/Payment';
// import ProductAllData from './src/Screens/ProductAllData';
// import ProductDetails from './src/Screens/ProductDetails';
// import AllAddresses from './src/Screens/AllAddresses';
// import SplashScreen from './src/utils/SplashScreen';
// import otpVerify from './src/Screens/otpVerify';

// import LoginVendorScreen from './src/Screens/VendorScreen/LoginVendeorScreen';
// import CreatVendorAccountScreen from './src/Screens/VendorScreen/CreateVendorAccountScreen';
// import GSTDetails from './src/Screens/VendorScreen/GSTDetails';
// import VendorOtpVerify from './src/Screens/VendorScreen/VendorOtpVerify';
// import PickupAddress from './src/Screens/VendorScreen/PickupAddress';
// import BankDetails from './src/Screens/VendorScreen/BankDetails';
// import SupplierDetails from './src/Screens/VendorScreen/SupplierDetails';
// import GetStartedVendor from './src/Screens/VendorScreen/GetStartedVendor';
// import VendorHome from './src/Screens/VendorScreen/VendorHome';
// import ProdictList from './src/Screens/VendorScreen/ProductList';
// import ProductDetailsVendor from './src/Screens/VendorScreen/ProductDetailsVendor';
// import Orders from './src/Screens/VendorScreen/Orders';

// import Feather from 'react-native-vector-icons/Feather';
// import VendorAddProduct from './src/Screens/VendorScreen/AddProduct';
// import OrderDetails from './src/Screens/VendorScreen/OrderDetails';
// import ChangePassword from './src/Screens/ChangePassword';
// import OrderDetailsScreen from './src/Screens/OrderDetailsScreen';
// import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
// import ShoppingBag from './src/Screens/ShoppingBag';

// const Stack = createNativeStackNavigator();
// const Tab = createBottomTabNavigator();



// const checkLoginAndProceed = async (navigation, callback) => {
//   const isGuest = await AsyncStorage.getItem('isGuest');
//   if (isGuest === 'true') {

//     Alert.alert(
//       "Please Login",
//       "You need to login to access this feature.",
//       [
//         {
//           text: "OK",
//           onPress: () => navigation.navigate("LoginScreen")
//         }
//       ]
//     );
//   } else {
//     callback();
//     // Agar login hai to function call hoga
//   }
// };
// const TabNavigator = ({ navigation }) => {

//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         headerShown: false,
//         tabBarShowLabel: true,
//         tabBarLabelStyle: { fontSize: 12 },
//         tabBarStyle: { height: 70, paddingBottom: 5 },
//         tabBarIcon: ({ focused }) => {
//           let iconName;
//           switch (route.name) {
//             case 'Home':
//               iconName = 'home';
//               break;
//             case 'Wishlist':
//               iconName = 'heart';
//               break;
//             case 'Cart':
//               iconName = 'shopping-cart';
//               break;
//             case 'Search':
//               iconName = 'search';
//               break;
//             case 'Profile':
//               iconName = 'user';
//               break;
//           }

//           const iconColor = focused ? 'red' : 'black';
//           const iconSize = route.name === 'Cart' ? 24 : 22;

//           return (
//             <Feather
//               name={iconName}
//               size={iconSize}
//               color={iconColor}
//               style={
//                 route.name === 'Cart'
//                   ? {
//                     backgroundColor: 'white',
//                     padding: 10,
//                     borderRadius: 50,
//                     elevation: 5,
//                     marginTop: -20,
//                     width: 45,
//                   }
//                   : {}
//               }
//             />
//           );
//         },
//         tabBarActiveTintColor: 'red',
//         tabBarInactiveTintColor: 'black',
//       })}>
//       <Tab.Screen name="Home" component={ProductsPage}
//         options={{
//           tabBarButton: (props) => (
//             <TouchableOpacity
//               {...props}
//               onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}>
//               {props.children}  {/* This ensures the tab icon and label are rendered */}
//             </TouchableOpacity>

//           ),

//         }}
//       />
//       <Tab.Screen
//         name="Wishlist"
//         component={Wishlist}
//         options={{
//           tabBarButton: (props) => (
//             <TouchableOpacity
//               {...props}
//               onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}>
//               {props.children}  {/* This ensures the tab icon and label are rendered */}
//             </TouchableOpacity>

//           ),

//         }}
//       />

//       <Tab.Screen
//         name="Cart"
//         component={CheckoutProduct}
//         options={{
//           tabBarButton: (props) => (
//             <TouchableOpacity
//               {...props}
//               onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}
//             > {props.children}  {/* This ensures the tab icon and label are rendered */}
//             </TouchableOpacity>
//           ),
//         }}
//       />
//       {/* <Tab.Screen name="Wishlist" component={Wishlist} />
//        <Tab.Screen name="Cart" component={CheckoutProduct} /> */}
//       <Tab.Screen name="Search" component={Search} />
//       <Tab.Screen name="Profile" component={Settings}
//         options={{
//           tabBarButton: (props) => (
//             <TouchableOpacity
//               {...props}
//               onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}
//             > {props.children}  {/* This ensures the tab icon and label are rendered */}
//             </TouchableOpacity>
//           ),
//         }}
//       />
//     </Tab.Navigator>
//   );
// };

// const VendorTabNavigator = () => {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         headerShown: false,
//         tabBarShowLabel: true,
//         tabBarLabelStyle: { fontSize: 12 },
//         tabBarStyle: { height: 70, paddingBottom: 5 },
//         tabBarIcon: ({ focused }) => {
//           let iconName;
//           switch (route.name) {
//             case 'Home':
//               iconName = 'home';
//               break;
//             case 'Poduct':
//               iconName = 'heart';
//               break;
//             case 'Add Product':
//               iconName = 'search';
//               break;
//             case 'Order':
//               iconName = 'user';
//               break;
//           }

//           const iconColor = focused ? 'red' : 'black';
//           return <Feather name={iconName} size={22} color={iconColor} />;
//         },
//         tabBarActiveTintColor: 'red',
//         tabBarInactiveTintColor: 'black',
//       })}>
//       <Tab.Screen name="Home" component={VendorHome} />
//       <Tab.Screen name="Poduct" component={ProdictList} />
//       <Tab.Screen name="Add Product" component={VendorAddProduct} />
//       <Tab.Screen name="Order" component={Orders} />
//     </Tab.Navigator>
//   );
// };

// const VendorStackNavigator = () => {
//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="LoginVendorScreen" component={LoginVendorScreen} />
//       <Stack.Screen
//         name="CreatVendorAccountScreen"
//         component={CreatVendorAccountScreen}
//       />
//       <Stack.Screen name="VendorOtpVerify" component={VendorOtpVerify} />
//       <Stack.Screen name="GSTDetails" component={GSTDetails} />
//       <Stack.Screen name="PickupAddress" component={PickupAddress} />
//       <Stack.Screen name="BankDetails" component={BankDetails} />
//       <Stack.Screen name="SupplierDetails" component={SupplierDetails} />
//       <Stack.Screen name="SplashScreenVendor" component={GetStartedVendor} />
//       <Stack.Screen name="MainTabsVendor" component={VendorTabNavigator} />
//       <Stack.Screen
//         name="ProductDetailsVendor"
//         component={ProductDetailsVendor}
//       />
//       <Stack.Screen name="OrderDetails" component={OrderDetails} />
//     </Stack.Navigator>
//   );
// };

// const StackNavigator = ({ initialRouteName }) => {
//   return (
//     <Stack.Navigator
//       screenOptions={{ headerShown: false }}
//       initialRouteName={initialRouteName}>
//       <Stack.Screen name="Home" component={Home} />
//       <Stack.Screen name="LoginScreen" component={LoginScreen} />
//       <Stack.Screen
//         name="CreateAccountScreen"
//         component={CreateAccountScreen}
//       />
//       <Stack.Screen
//         name="VendorStackNavigator"
//         component={VendorStackNavigator}
//       />
//       <Stack.Screen name="otpVerify" component={otpVerify} />
//       <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
//       <Stack.Screen name="ChangePassword" component={ChangePassword} />
//       <Stack.Screen name="GetStarted" component={GetStarted} />
//       <Stack.Screen name="SplashScreenVendor" component={GetStartedVendor} />
//       <Stack.Screen name="MainTabs" component={TabNavigator} />
//       <Stack.Screen name="ProductAllData" component={ProductAllData} />
//       <Stack.Screen name="ProductDetails" component={ProductDetails} />
//       <Stack.Screen name="AllAddresses" component={AllAddresses} />
//       <Stack.Screen name="Reviews" component={ReviewsScreen} />
//       <Stack.Screen name="AddReview" component={AddReviewScreen} />
//       <Stack.Screen name="Checkout" component={CheckoutScreen} />
//       <Stack.Screen name="CheckoutProduct" component={CheckoutProduct} />
//       <Stack.Screen name="ShoppingBag" component={ShoppingBag} />
//       <Stack.Screen name="OrderDetailsScreen" component={OrderDetailsScreen} />
//       <Stack.Screen name="Payment" component={Payment} />
//     </Stack.Navigator>
//   );
// };

// export default function App() {
//   const [initialRoute, setInitialRoute] = useState(null);
//   const [showSplash, setShowSplash] = useState(true);
//   const [appContentLoading, setAppContentLoading] = useState(true);

//   // useEffect(() => {
//   //   const checkAndHideSplash = async () => {
//   //     try {
//   //       const userData = await getUserData();
//   //       if (userData && userData.token) {
//   //         if (userData?.role === 'VENDOR') {
//   //           setInitialRoute('SplashScreenVendor');
//   //         } else {

//   //           setInitialRoute('MainTabs');
//   //         }
//   //       } else {
//   //         console.log('No token found, starting with Home.');
//   //         setInitialRoute('Home');
//   //       }
//   //     } catch (e) {
//   //       console.error('Failed to retrieve user data:', e);
//   //       setInitialRoute('MainTabs');
//   //     } finally {
//   //       setAppContentLoading(false);
//   //     }

//   //     await new Promise(resolve => setTimeout(resolve, 2000));
//   //     setShowSplash(false);
//   //   };

//   //   checkAndHideSplash();
//   // }, []);
//   useEffect(() => {
//     const checkAndHideSplash = async () => {
//       try {
//         const userData = await getUserData();
//         if (userData && userData.token) {
//           setInitialRoute('MainTabs'); // token mila to main app
//         } else {
//           setInitialRoute('Home'); // nahi mila to Home screen
//         }
//       } catch (e) {
//         console.error('Failed to retrieve user data:', e);
//         setInitialRoute('Home');
//       } finally {
//         setAppContentLoading(false);
//         await new Promise(resolve => setTimeout(resolve, 2000));
//         setShowSplash(false);
//       }
//     };

//     checkAndHideSplash();
//   }, []);

//   if (showSplash || appContentLoading || !initialRoute) {
//     return <SplashScreen />;
//   }

//   return (
//     <NavigationContainer>
//       <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
//         <StackNavigator initialRouteName={initialRoute} />
//       </SafeAreaView>
//     </NavigationContainer>
//   );
// }

// const styles = StyleSheet.create({
//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#fff',
//   },
// });


import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import { getUserData } from './src/utils/tokenStorage';
import { TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import Home from './src/Screens/Home';
import LoginScreen from './src/Screens/LoginScreen';
import CreateAccountScreen from './src/Screens/CreateAccountScreen';
import ForgotPassword from './src/Screens/ForgotPassword';
import GetStarted from './src/Screens/GetStarted';
import ProductsPage from './src/Screens/ProductsPage';
import Search from './src/Screens/Search';
import Settings from './src/Screens/Settings';
import Wishlist from './src/Screens/Wishlist';
import Cart from './src/Screens/Cart';
import ReviewsScreen from './src/Screens/Reviews';
import AddReviewScreen from './src/Screens/AddReview';
import CheckoutScreen from './src/Screens/Checkout';
import CheckoutProduct from './src/Screens/CheckoutProduct';
// import StaticShoppingBagScreen from './src/Screens/MyOrders';
import Payment from './src/Screens/Payment';
import ProductAllData from './src/Screens/ProductAllData';
import ProductDetails from './src/Screens/ProductDetails';
import AllAddresses from './src/Screens/AllAddresses';
import SplashScreen from './src/utils/SplashScreen';
import otpVerify from './src/Screens/otpVerify';

import LoginVendorScreen from './src/Screens/VendorScreen/LoginVendeorScreen';
import CreatVendorAccountScreen from './src/Screens/VendorScreen/CreateVendorAccountScreen';
import GSTDetails from './src/Screens/VendorScreen/GSTDetails';
import VendorOtpVerify from './src/Screens/VendorScreen/VendorOtpVerify';
import PickupAddress from './src/Screens/VendorScreen/PickupAddress';
import BankDetails from './src/Screens/VendorScreen/BankDetails';
import SupplierDetails from './src/Screens/VendorScreen/SupplierDetails';
import GetStartedVendor from './src/Screens/VendorScreen/GetStartedVendor';
import VendorHome from './src/Screens/VendorScreen/VendorHome';
import ProdictList from './src/Screens/VendorScreen/ProductList';
import ProductDetailsVendor from './src/Screens/VendorScreen/ProductDetailsVendor';
import Orders from './src/Screens/VendorScreen/Orders';

import Feather from 'react-native-vector-icons/Feather';
import VendorAddProduct from './src/Screens/VendorScreen/AddProduct';
import OrderDetails from './src/Screens/VendorScreen/OrderDetails';
import ChangePassword from './src/Screens/ChangePassword';
import OrderDetailsScreen from './src/Screens/OrderDetailsScreen';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ShoppingBag from './src/Screens/MyOrders';
import MyOrders from './src/Screens/MyOrders';
import ContactInformation from './src/Screens/HelpScreen/ContactInformation';



const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();



const checkLoginAndProceed = async (navigation, callback) => {
  const isGuest = await AsyncStorage.getItem('isGuest');
  if (isGuest === 'true') {

    Alert.alert(
      "Please Login",
      "You need to login to access this feature.",
      [
        {
          text: "OK",
          onPress: () => navigation.navigate("LoginScreen")
        }
      ]
    );
  } else {
    callback();
    // Agar login hai to function call hoga
  }
};
const TabNavigator = ({ navigation }) => {

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 12 },
        tabBarStyle: { height: 70, paddingBottom: 5 },
        tabBarIcon: ({ focused }) => {
          let iconName;
          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Wishlist':
              iconName = 'heart';
              break;
            case 'Cart':
              iconName = 'shopping-cart';
              break;
            case 'Search':
              iconName = 'search';
              break;
            case 'Profile':
              iconName = 'user';
              break;
          }

          const iconColor = focused ? 'red' : 'black';
          const iconSize = route.name === 'Cart' ? 24 : 22;

          return (
            <Feather
              name={iconName}
              size={iconSize}
              color={iconColor}
              style={
                route.name === 'Cart'
                  ? {
                    backgroundColor: 'white',
                    padding: 10,
                    borderRadius: 50,
                    elevation: 5,
                    marginTop: -20,
                    width: 45,
                  }
                  : {}
              }
            />
          );
        },
        tabBarActiveTintColor: 'red',
        tabBarInactiveTintColor: 'black',
      })}>
      <Tab.Screen name="Home" component={ProductsPage}
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}>
              {props.children}  {/* This ensures the tab icon and label are rendered */}
            </TouchableOpacity>

          ),

        }}
      />
      <Tab.Screen
        name="Wishlist"
        component={Wishlist}
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}>
              {props.children}  {/* This ensures the tab icon and label are rendered */}
            </TouchableOpacity>

          ),

        }}
      />

      <Tab.Screen
        name="Cart"
        component={CheckoutProduct}
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}
            > {props.children}  {/* This ensures the tab icon and label are rendered */}
            </TouchableOpacity>
          ),
        }}
      />
      {/* <Tab.Screen name="Wishlist" component={Wishlist} />
       <Tab.Screen name="Cart" component={CheckoutProduct} /> */}
      <Tab.Screen name="Search" component={Search} />
      <Tab.Screen name="Profile" component={Settings}
        options={{
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={() => checkLoginAndProceed(navigation, () => props.onPress())}
            > {props.children}  {/* This ensures the tab icon and label are rendered */}
            </TouchableOpacity>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const VendorTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 12 },
        tabBarStyle: { height: 70, paddingBottom: 5 },
        tabBarIcon: ({ focused }) => {
          let iconName;
          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Poduct':
              iconName = 'heart';
              break;
            case 'Add Product':
              iconName = 'search';
              break;
            case 'Order':
              iconName = 'user';
              break;
          }

          const iconColor = focused ? 'red' : 'black';
          return <Feather name={iconName} size={22} color={iconColor} />;
        },
        tabBarActiveTintColor: 'red',
        tabBarInactiveTintColor: 'black',
      })}>
      <Tab.Screen name="Home" component={VendorHome} />
      <Tab.Screen name="Poduct" component={ProdictList} />
      <Tab.Screen name="Add Product" component={VendorAddProduct} />
      <Tab.Screen name="Order" component={Orders} />
    </Tab.Navigator>
  );
};

const VendorStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LoginVendorScreen" component={LoginVendorScreen} />
      <Stack.Screen
        name="CreatVendorAccountScreen"
        component={CreatVendorAccountScreen}
      />
      <Stack.Screen name="VendorOtpVerify" component={VendorOtpVerify} />
      <Stack.Screen name="GSTDetails" component={GSTDetails} />
      <Stack.Screen name="PickupAddress" component={PickupAddress} />
      <Stack.Screen name="BankDetails" component={BankDetails} />
      <Stack.Screen name="SupplierDetails" component={SupplierDetails} />
      <Stack.Screen name="SplashScreenVendor" component={GetStartedVendor} />
      <Stack.Screen name="MainTabsVendor" component={VendorTabNavigator} />
      <Stack.Screen
        name="ProductDetailsVendor"
        component={ProductDetailsVendor}
      />
      <Stack.Screen name="OrderDetails" component={OrderDetails} />
    </Stack.Navigator>
  );
};

const StackNavigator = ({ initialRouteName }) => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={initialRouteName}>
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen
        name="CreateAccountScreen"
        component={CreateAccountScreen}
      />
      <Stack.Screen
        name="VendorStackNavigator"
        component={VendorStackNavigator}
      />
      <Stack.Screen name="otpVerify" component={otpVerify} />
      <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
      <Stack.Screen name="ChangePassword" component={ChangePassword} />
      <Stack.Screen name="GetStarted" component={GetStarted} />
      <Stack.Screen name="SplashScreenVendor" component={GetStartedVendor} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="ProductAllData" component={ProductAllData} />
      <Stack.Screen name="ProductDetails" component={ProductDetails} />
      <Stack.Screen name="AllAddresses" component={AllAddresses} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} />
      <Stack.Screen name="AddReview" component={AddReviewScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="CheckoutProduct" component={CheckoutProduct} />
      <Stack.Screen name="MyOrders" component={MyOrders} />
      <Stack.Screen name="ContactInformation" component={ContactInformation} />
      <Stack.Screen name="OrderDetailsScreen" component={OrderDetailsScreen} />
      <Stack.Screen name="Payment" component={Payment} />
    </Stack.Navigator>
  );
};

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [showSplash, setShowSplash] = useState(true);
  const [appContentLoading, setAppContentLoading] = useState(true);

  useEffect(() => {
    const checkAndHideSplash = async () => {
      try {
        const userData = await getUserData();
        if (userData && userData.token) {
          if (userData?.role === 'VENDOR') {
            setInitialRoute('SplashScreenVendor');
          } else {

            setInitialRoute('MainTabs');
          }
        } else {
          console.log('No token found, starting with Home.');
          setInitialRoute('Home');
        }
      } catch (e) {
        console.error('Failed to retrieve user data:', e);
        setInitialRoute('MainTabs');
      } finally {
        setAppContentLoading(false);
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
      setShowSplash(false);
    };

    checkAndHideSplash();
  }, []);


  // useEffect(() => {
  //   const checkAndHideSplash = async () => {
  //     try {
  //       const userData = await getUserData();
  //       if (userData && userData.token) {
  //         setInitialRoute('MainTabs'); // token mila to main app
  //       } else {
  //         setInitialRoute('Home'); // nahi mila to Home screen
  //       }
  //     } catch (e) {
  //       console.error('Failed to retrieve user data:', e);
  //       setInitialRoute('Home');
  //     } finally {
  //       setAppContentLoading(false);
  //       await new Promise(resolve => setTimeout(resolve, 2000));
  //       setShowSplash(false);
  //     }
  //   };

  //   checkAndHideSplash();
  // }, []);

  if (showSplash || appContentLoading || !initialRoute) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
        <StackNavigator initialRouteName={initialRoute} />
      </SafeAreaView>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});