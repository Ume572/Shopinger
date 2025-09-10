import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Platform,
  LayoutAnimation,
   UIManager,
  Alert,
  Modal,
  TextInput,
} from 'react-native';


if (Platform.OS === "android") {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}
import axiosInstance from '../utils/AxiosInstance';
import moment from 'moment';
import RNFetchBlob from 'react-native-blob-util';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';


const OrderDetailsScreen = ({navigation, route}) => {
  const {item} = route.params;
  console.log("Order Details::::",item)
  const [products, setProducts] = useState([]);
  const [tracking,setTracking]=useState([])
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [errorProducts, setErrorProducts] = useState(null);
  const [filePath, setFilePath] = useState();

  // State for cancellation modal
  const [isCancelModalVisible, setIsCancelModalVisible] = useState(false);
  const [isReturnModalVisible, setIsRetuenModalVisible] = useState(false);
  const [cancellationReason, setCancellationReason] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [selectedOrderItemId, setSelectedOrderItemId] = useState(null);
  const [cancellingOrderItem, setCancellingOrderItem] = useState(false);
   const [returningOrderItem, setSetReturningOrderItem] = useState(false);

  const fetchProductsDetailsData = async () => {
    try {
      setLoadingProducts(true);
      const response = await axiosInstance.get(
        `/web/get-order/${item?.orderId}`,
      );
      if (response.status === 200) {
        console.log('Product Data details:::123',JSON.stringify(response?.data?.tracking,null,1));
        setProducts(response?.data?.order);
        setTracking(response?.data?.tracking)
      } else {
        setErrorProducts('No products found or unexpected data format.');
      }
    } catch (error) {
      setErrorProducts('Failed to load products. Please try again.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProductsDetailsData();
  }, []);

  // Order Status Tracker Component
  const OrderStatusTracker = ({ currentStatus,orderId }) => {
      const [showPopup, setShowPopup] = useState(false);
    
      const statuses = [
      'ORDERED',
      'PROCESSING',
      'DISPATCHED',
      'IN_TRANSIT',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'CANCELLED'
    ];

    // Get the index of the current status
    const currentIndex = statuses.indexOf(currentStatus);
    
       const togglePopup = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowPopup(!showPopup);
  };
    
    
  //     <View style={statusStyles.container}>
  //       {statuses.map((status, index) => {
  //         const isCompleted = index <= currentIndex;
  //         const isCurrent = index === currentIndex;
          
  //         return (
  //           <View key={status} style={statusStyles.statusItem}>
  //             <View style={statusStyles.statusLineContainer}>
  //               {index > 0 && (
  //                 <View 
  //                   style={[
  //                     statusStyles.line, 
  //                     isCompleted ? statusStyles.lineCompleted : statusStyles.linePending
  //                   ]} 
  //                 />
  //               )}
  //               <View 
  //                 style={[
  //                   statusStyles.dot,
  //                   isCompleted ? statusStyles.dotCompleted : statusStyles.dotPending,
  //                   isCurrent && statusStyles.dotCurrent
  //                 ]}
  //               />
  //               {index < statuses.length - 1 && (
  //                 <View 
  //                   style={[
  //                     statusStyles.line, 
  //                     isCompleted ? statusStyles.lineCompleted : statusStyles.linePending
  //                   ]} 
  //                 />
  //               )}
  //             </View>
  //             <Text 
  //               style={[
  //                 statusStyles.statusText,
  //                 isCompleted ? statusStyles.statusTextCompleted : statusStyles.statusTextPending
  //               ]}
  //               numberOfLines={2}
  //             >
  //               {status.split('_').join(' ')}
  //             </Text>
  //           </View>
  //         );
  //       })}
  //     </View>
  //   );
  // };
//  <View style={popupStyles.mainContainer}>
//       {/* Mode On Button */}
//       <TouchableOpacity style={popupStyles.openButton} onPress={togglePopup}>
//         <Text style={popupStyles.openButtonText}>Mode On</Text>
//       </TouchableOpacity>

//       {/* Popup Modal */}
//       <Modal visible={showPopup} transparent animationType="fade">
//         <View style={popupStyles.overlay}>
//           <View style={popupStyles.popupContainer}>
//             {/* Close Button */}
//             <TouchableOpacity
//               style={popupStyles.closeButton}
//               onPress={togglePopup}
//             >
//               <Text style={popupStyles.closeButtonText}>✕</Text>
//             </TouchableOpacity>

//             {/* Order ID */}
//             <Text style={popupStyles.orderId}>Order ID: {orderId}</Text>

//             {/* Vertical Tracker */}
//             <View style={popupStyles.trackerWrapper}>
//               {statuses.map((status, index) => {
//                 const isCompleted = index <= currentIndex;
//                 const isCurrent = index === currentIndex;

//                 return (
//                   <View key={status} style={popupStyles.statusBlock}>
//                     {/* Line Above */}
//                     {index > 0 && (
//                       <View
//                         style={[
//                           popupStyles.line,
//                           isCompleted
//                             ? popupStyles.lineCompleted
//                             : popupStyles.linePending,
//                         ]}
//                       />
//                     )}

//                     {/* Dot */}
//                     <View
//                       style={[
//                         popupStyles.dot,
//                         isCompleted
//                           ? popupStyles.dotCompleted
//                           : popupStyles.dotPending,
//                         isCurrent && popupStyles.dotCurrent,
//                       ]}
//                     />

//                     {/* Status Text */}
//                     <Text
//                       style={[
//                         popupStyles.statusText,
//                         isCompleted
//                           ? popupStyles.statusTextCompleted
//                           : popupStyles.statusTextPending,
//                       ]}
//                     >
//                       {status.replace(/_/g, " ")}
//                     </Text>
//                   </View>
//                 );
//               })}
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

  return (
//     <View style={popupStyles.mainContainer}>
//       {/* Mode On Button - now left aligned */}
//       <TouchableOpacity style={popupStyles.openButton} onPress={togglePopup}>
//         <Text style={popupStyles.openButtonText}>Mode On</Text>
//       </TouchableOpacity>

//       {/* Popup Modal */}
//       <Modal visible={showPopup} transparent animationType="fade">
//         <View style={popupStyles.overlay}>
//           <View style={popupStyles.popupContainer}>
//             {/* Close Button */}
//             <TouchableOpacity
//               style={popupStyles.closeButton}
//               onPress={togglePopup}
//             >
//               <Text style={popupStyles.closeButtonText}>✕</Text>
//             </TouchableOpacity>

//             {/* Order ID */}
//             <Text style={popupStyles.orderId}>Order ID: {orderId}</Text>

//             {/* Tracking Details Heading */}
//             <Text style={popupStyles.trackingHeading}>Tracking Details</Text>

//             {/* Vertical Tracker */}
//             <View style={popupStyles.trackerWrapper}>
//               {statuses.map((status, index) => {
//                 const isCompleted = index <= currentIndex;
//                 const isCurrent = index === currentIndex;

//                 return (
//                   <View key={status} style={popupStyles.statusBlock}>
//                     {/* Line Above */}
//                     {index > 0 && (
//                       <View
//                         style={[
//                           popupStyles.line,
//                           isCompleted
//                             ? popupStyles.lineCompleted
//                             : popupStyles.linePending,
//                         ]}
//                       />
//                     )}

//                     {/* Dot and Order ID next to it */}
//                     <View style={popupStyles.row}>
//                       <View
//                         style={[
//                           popupStyles.dot,
//                           isCompleted
//                             ? popupStyles.dotCompleted
//                             : popupStyles.dotPending,
//                           isCurrent && popupStyles.dotCurrent,
//                         ]}
//                       />
//                       {isCompleted && (
//                         <Text style={popupStyles.dotOrderId}>#{orderId}</Text>
//                       )}
//                     </View>

//                     {/* Status Text */}
//                     <Text
//                       style={[
//                         popupStyles.statusText,
//                         isCompleted
//                           ? popupStyles.statusTextCompleted
//                           : popupStyles.statusTextPending,
//                       ]}
//                     >
//                       {status.replace(/_/g, " ")}
//                     </Text>
//                   </View>
//                 );
//               })}
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };
   <View style={popupStyles.mainContainer}>
      {/* Mode On Button left side */}
      <View style={{ alignSelf: "flex-start", marginLeft: 8, marginBottom:-21 }}>
        <TouchableOpacity style={popupStyles.openButton} onPress={togglePopup}>
          <Text style={popupStyles.openButtonText}>Tracking</Text>
        </TouchableOpacity>
      </View>

      {/* Popup Modal */}
      <Modal visible={showPopup} transparent animationType="fade">
        <View style={popupStyles.overlay}>
          <View style={popupStyles.popupContainer}>
            {/* Close Button */}
            <TouchableOpacity
              style={popupStyles.closeButton}
              onPress={togglePopup}
            >
              <Text style={popupStyles.closeButtonText}>✕</Text>
            </TouchableOpacity>

            {/* Order ID */}
            <Text style={popupStyles.orderId}>Order ID: {orderId}</Text>

            {/* Tracking Details Text */}
            <Text style={popupStyles.trackingTitle}>Tracking Details</Text>

            {/* Vertical Tracker */}
            <View style={popupStyles.trackerWrapper}>
              {statuses.map((status, index) => {
                const isCompleted = index <= currentIndex;
                const isCurrent = index === currentIndex;

                return (
                  <View key={status} style={popupStyles.statusBlock}>
                    {/* Line Above */}
                    {index > 0 && (
                      <View
                        style={[
                          popupStyles.line,
                          isCompleted
                            ? popupStyles.lineCompleted
                            : popupStyles.linePending,
                        ]}
                      />
                    )}

                    <View style={popupStyles.rowContainer}>
                      {/* Dot */}
                      <View
                        style={[
                          popupStyles.dot,
                          isCompleted
                            ? popupStyles.dotCompleted
                            : popupStyles.dotPending,
                          isCurrent && popupStyles.dotCurrent,
                        ]}
                      />

                      {/* Status Text right side */}
                      <Text
                        style={[
                          popupStyles.statusText,
                          isCompleted
                            ? popupStyles.statusTextCompleted
                            : popupStyles.statusTextPending,
                        ]}
                      >
                        {status.replace(/_/g, " ")}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

  // Function to open the cancellation modal
  const handleCancelPress = orderItemId => {
    setSelectedOrderItemId(orderItemId);
    setIsCancelModalVisible(true);
  };

  const handleRetuenPress = orderItemId => {
    setSelectedOrderItemId(orderItemId);
    setIsRetuenModalVisible(true);
  };

  // Function to handle the actual cancellation API call
  const confirmCancellation = async () => {
    if (!cancellationReason.trim()) {
      Alert.alert(
        'Reason Required',
        'Please provide a reason for cancellation.',
      );
      return;
    }

    setCancellingOrderItem(true);
    try {
      const response = await axiosInstance.post('/web/cancel-order-item', {
        orderItemId: selectedOrderItemId,
        reason: cancellationReason,
      });

      if (response.status === 200) {
        Alert.alert('Success', 'Order item cancelled successfully!');
        setIsCancelModalVisible(false);
        setCancellationReason('');
        setSelectedOrderItemId(null);
        // Refresh the order details to reflect the cancellation
        fetchProductsDetailsData();
      } else {
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to cancel order item.',
        );
      }
    } catch (error) {
      console.error(
        'Cancellation API error:',
        error.response?.data || error.message,
      );
      Alert.alert(
        'Error',
        error.response?.data?.message ||
          'An error occurred while cancelling the order item.',
      );
    } finally {
      setCancellingOrderItem(false);
    }
  };

   const confirmReturn = async () => {
    if (!returnReason.trim()) {
      Alert.alert(
        'Reason Required',
        'Please provide a reason for cancellation.',
      );
      return;
    }

    setSetReturningOrderItem(true);
    try {
      const response = await axiosInstance.post('/web/cancel-order-item', {
        orderItemId: selectedOrderItemId,
        reason: returnReason,
      });

      if (response.status === 200) {
        Alert.alert('Success', 'Order item cancelled successfully!');
        setIsRetuenModalVisible(false);
        setReturnReason('');
        setSelectedOrderItemId(null);
        // Refresh the order details to reflect the cancellation
        fetchProductsDetailsData();
      } else {
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to cancel order item.',
        );
      }
    } catch (error) {
      console.error(
        'Cancellation API error:',
        error.response?.data || error.message,
      );
      Alert.alert(
        'Error',
        error.response?.data?.message ||
          'An error occurred while cancelling the order item.',
      );
    } finally {
      setSetReturningOrderItem(false);
    }
  };


  const renderProductItem = ({item}) => {
    const imageUrl =
      item.variant?.images && item.variant.images.length > 0
        ? `https://shopinger.co.in${item.variant.images[0]}`
        : 'https://via.placeholder.com/100/CCCCCC/000000?text=No+Image';

    const deliveryDate = moment().add(7, 'days').format('DD MMM YYYY');

    return (
      <View style={styles.card}>
        {/* Order Status Tracker */}
        {tracking?.items?.map((item1)=>
        item1.id===item?.id?
        (
         <View style={styles.statusContainer}>
          <OrderStatusTracker currentStatus={item1.status} />
        </View>
        ):null)}
       

        <TouchableOpacity
          onPress={() => {
            createPDF(products); // Pass the entire products object for full context
          }}
           style={{
            alignSelf: 'flex-end',
          }} 
          >
          <Image
            source={require('../../assets/images/DownloadIcone.png')}
            style={{
              height: 25,
              width: 25,
              tintColor: 'black',
              resizeMode: 'contain',
            }}
          />
        </TouchableOpacity>

        <View style={styles.imagePlaceholder}>
          <Image
            source={{uri: imageUrl}}
            style={{width: '100%', height: '100%', resizeMode: 'contain'}}
          />
        </View>

        <Text style={styles.productDesc}>
          {item.variant?.product?.name || 'Product Name N/A'}
        </Text>

        <View style={styles.rowBetween}>
          <Text style={styles.grayText}>Qty:{item.quantity || 1}</Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
          <Text style={styles.deliveryDate}>
            Delivery by <Text style={{fontWeight: '600'}}>{deliveryDate}</Text>
          </Text>
          {/* Cancel Button */}
          {item.orderItemStatus !== 'CANCELLED' && item.orderItemStatus !== 'DELIVERED'&&( // Only show cancel if not already cancelled
            <TouchableOpacity onPress={() => handleCancelPress(item.id)}>
              <Text
                style={[
                  styles.deliveryDate,
                  {color: '#ff6600', fontWeight: '600'},
                ]}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}

          {item.orderItemStatus == 'DELIVERED'&&( // Only show cancel if not already cancelled
            <TouchableOpacity onPress={() => handleRetuenPress(item.id)}>
              <Text
                style={[
                  styles.deliveryDate,
                  {color: '#ff6600', fontWeight: '600'},
                ]}>
                Return
              </Text>
            </TouchableOpacity>
           )} 

          {item.orderItemStatus === 'CANCELLED' && ( // Show "Cancelled" if status is cancelled
            <Text
              style={[styles.deliveryDate, {color: 'red', fontWeight: '600'}]}>
              Cancelled
            </Text>
          )}
        </View>
      </View>
    );
  };

  const downloadPdf = async filePath => {
    const {config, fs} = RNFetchBlob;
    let downloads =
      Platform.OS == 'ios'
        ? RNFetchBlob.fs.dirs.DocumentDir
        : '/storage/emulated/0/download';

    let downloadTo =
      downloads + '/' + 'Shopinger_' + moment().format('DDMMYYhhmmss') + '.pdf';
    console.log('Helloooo33333', downloadTo);
    if (Platform.OS === 'android') {
      fs.cp(filePath, downloadTo)
        .then(res => {
          console.log('mainnnnnnndataaaaa', res);
          Alert.alert('PDF has been downloaded', downloadTo);
          console.log('file downloaded @', downloadTo);
        })
        .catch(error => {
          console.log('*** sharePdf error ***', error);
        });
    } else {
      console.log('Device is ios2');
      // For iOS, RNFetchBlob.fs.readFile requires absolute path for base64,
      // and then save the file correctly.
      // This part of your original code might need adjustment for proper iOS file saving.
      // For now, I'm keeping it as is from your snippet.
      let base64Data = await RNFetchBlob.fs.readFile(filePath, 'base64');
      await RNFS.writeFile(filePath, base64Data, 'base64'); // Using RNFS as it was imported
      console.log('DOne');
    }
  };

  const createPDF = async productsData => {
    // Renamed val to productsData for clarity
    const imageAsset = require('../../assets/images/logo2.png');
    const imageSource = Image.resolveAssetSource(imageAsset);

    console.log('Resolved image:', imageSource);

    let imagePath;

    if (Platform.OS === 'android') {
      imagePath = imageSource.uri;
      console.log('Image Path:::', imagePath);
    } else {
      // On iOS, imageSource.uri for local assets starts with 'file://' or 'asset://'
      // RNHTMLtoPDF often needs images to be base64 encoded for local assets on iOS.
      // You'll need to read the asset as base64 for iOS.
      // For simplicity, let's keep it as is, but be aware this might be a point of failure for images on iOS.
      imagePath = imageSource.uri; // Or handle base64 encoding for iOS here
      // For example:
      // const iosPath = imageSource.uri.replace('file://', '');
      // imagePath = `data:image/png;base64,${await RNFS.readFile(iosPath, 'base64')}`;
    }

    // Determine if it's an inter-state transaction
    const isInterstate =
      productsData?.address?.state !==
      productsData?.orderItems[0]?.vendor?.pickupAddresses[0]?.state;

    let totalGSTAmount = 0;

    const tableRowsHtml = productsData?.orderItems
      ?.map((orderItem, index) => {
        const itemUnitPrice = parseFloat(
          orderItem.variant?.originalPrice || '0',
        );
        const itemQuantity = orderItem.quantity;
        const itemPriceAfterQuantity = itemUnitPrice * itemQuantity;

        let cgst = 0;
        let sgst = 0;
        let igst = 0;
        let itemTaxAmount = 0;
        let gstTypeDisplay = '';

        if (isInterstate) {
          igst = parseFloat(
            orderItem.variant?.product?.mainCategory?.igst || '0',
          );
          itemTaxAmount = (itemPriceAfterQuantity * igst) / 100;
          gstTypeDisplay = `IGST (${igst}%)`;
        } else {
          cgst = parseFloat(
            orderItem.variant?.product?.mainCategory?.cgst || '0',
          );
          sgst = parseFloat(
            orderItem.variant?.product?.mainCategory?.sgst || '0',
          );
          itemTaxAmount = (itemPriceAfterQuantity * (cgst + sgst)) / 100;
          gstTypeDisplay = `CGST (${cgst}%) + SGST (${sgst}%)`;
        }

        totalGSTAmount += itemTaxAmount;

        const itemTotal = itemPriceAfterQuantity + itemTaxAmount;

        // Extract attributes to display in description
        const attributesHtml =
          orderItem.attributes && orderItem.attributes.length > 0
            ? `<br/><small>${orderItem.attributes
                .map(attr => `${attr.key}: ${attr.value}`)
                .join(' | ')}</small>`
            : '';

        return `
          <tr>
            <td>${index + 1}</td>
            <td>${
              orderItem.variant?.product?.name || 'Product Name N/A'
            }${attributesHtml}</td>
            <td class="text-right">₹${itemUnitPrice.toFixed(2)}</td>
            <td class="text-right">${itemQuantity}</td>
            ${
              isInterstate
                ? `<td class="text-right">${igst}%</td>` // IGST column
                : `<td class="text-right">${cgst}%</td><td class="text-right">${sgst}%</td>` // CGST/SGST columns
            }
            <td class="text-right">₹${itemTaxAmount.toFixed(2)}</td>
            <td class="text-right bold">₹${itemTotal.toFixed(2)}</td>
          </tr>
        `;
      })
      .join('');

    // Function to convert number to words (simple implementation, can be more robust)
    const numberToWords = num => {
      const units = [
        '',
        'One',
        'Two',
        'Three',
        'Four',
        'Five',
        'Six',
        'Seven',
        'Eight',
        'Nine',
      ];
      const teens = [
        'Ten',
        'Eleven',
        'Twelve',
        'Thirteen',
        'Fourteen',
        'Fifteen',
        'Sixteen',
        'Seventeen',
        'Eighteen',
        'Nineteen',
      ];
      const tens = [
        '',
        '',
        'Twenty',
        'Thirty',
        'Forty',
        'Fifty',
        'Sixty',
        'Seventy',
        'Eighty',
        'Ninety',
      ];
      const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

      const convertChunk = n => {
        let s = '';
        if (n >= 100) {
          s += units[Math.floor(n / 100)] + ' Hundred ';
          n %= 100;
        }
        if (n >= 10 && n <= 19) {
          s += teens[n - 10] + ' ';
        } else if (n >= 20) {
          s += tens[Math.floor(n / 10)] + ' ';
          n %= 10;
        }
        if (n >= 1 && n <= 9) {
          s += units[n] + ' ';
        }
        return s;
      };

      if (num === 0) return 'Zero';

      let words = [];
      let numStr = num.toFixed(2); // Ensure two decimal places for words
      let [integerPart, decimalPart] = numStr.split('.');

      let intWords = [];
      let tempInt = parseInt(integerPart);
      let scaleIndex = 0;
      while (tempInt > 0) {
        let chunk = tempInt % 1000;
        if (chunk !== 0) {
          let chunkWords = convertChunk(chunk);
          intWords.unshift(
            chunkWords + (scales[scaleIndex] ? scales[scaleIndex] + ' ' : ''),
          );
        }
        tempInt = Math.floor(tempInt / 1000);
        scaleIndex++;
      }
      words.push(intWords.join('').trim());

      if (parseInt(decimalPart) > 0) {
        words.push('and ' + convertChunk(parseInt(decimalPart)) + ' Paise');
      }
      return words.join(' ').trim() + ' Only';
    };

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Invoice Preview</title>
  <style>
    body {
      font-family: 'Helvetica Neue', sans-serif;
      margin: 0;
      padding: 0;
      color: #333;
      background-color: #f9fafb;
    }

    .invoice-container {
      background-color: #fff;
      padding: 24px;
      margin: 20px auto;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      max-width: 800px;
    }

    .header {
      text-align: center;
      margin-bottom: 24px;
    }

    .header h3 {
      margin: 0;
      font-size: 24px;
      color: #16a34a;
    }

    .invoice-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }

    .company-logo {
      height: 70px; /* Adjusted height */
      object-fit: contain;
      margin-bottom: 5px; /* Adjusted margin */
    }

    .company-name {
      font-size: 18px; /* Adjusted font size */
      font-weight: bold;
      color: #111827;
      margin-bottom: 2px;
    }

    .company-address, .text-sm {
      font-size: 12px;
      color: #6b7280;
      line-height: 1.4; /* Improve line spacing */
    }

    .invoice-title {
      font-size: 16px;
      font-weight: bold;
      text-align: right;
      color: #111827;
    }

    .invoice-subtitle {
      font-size: 12px;
      color: #6b7280;
      text-align: right;
    }

    .address-grid {
      display: flex;
      justify-content: space-between;
      gap: 32px;
      margin-bottom: 20px;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 16px;
    }

    .address-section p {
      margin: 4px 0;
      font-size: 13px;
    }

    .bold {
      font-weight: 600;
    }

    .info-grid {
      display: flex;
      justify-content: space-between;
      padding: 16px 0;
      border-bottom: 1px solid #e5e7eb;
    }

    .info-grid p {
      margin: 4px 0;
      font-size: 13px;
    }

    .table-container {
      margin: 20px 0;
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    thead {
      background-color: #f3f4f6;
    }

    th, td {
      padding: 10px;
      border-bottom: 1px solid #e5e7eb;
      text-align: left;
    }

    th.text-right, td.text-right {
      text-align: right;
    }

    tr:nth-child(even) {
      background-color: #f9fafb;
    }

    .amount-in-words,
    .payment-info {
      margin-top: 20px;
      font-size: 13px;
    }

    .signature {
      text-align: right;
      margin-top: 40px;
    }

    .signature-line {
      display: inline-block;
      margin-top: 8px;
      border-top: 1px solid #000;
      padding-top: 4px;
      font-size: 13px;
      width: 160px;
    }

    .footer {
      margin-top: 32px;
      font-size: 12px;
      text-align: right; /* Align footer content to right */
      color: #6b7280;
    }
    .footer p {
        margin: 2px 0;
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <h3>Item Invoice Preview</h3>
    </div>

    <div class="invoice-paper">
      <div class="invoice-header">
        <div>
          <img src="${imagePath}" alt="Logo" class="company-logo" />
          <h1 class="company-name">Shopinger™</h1>
          <p class="company-address">${
            productsData?.orderItems[0]?.vendor?.shopname
          }</p>
          <p class="company-address">${
            productsData?.orderItems[0]?.vendor?.pickupAddresses[0]?.address
          }</p>
          <p class="text-sm">State: ${
            productsData?.orderItems[0]?.vendor?.pickupAddresses[0]?.state
          }</p>
        </div>
        <div>
          <h1 class="invoice-title">Tax Invoice/Bill of Supply/Cash Memo</h1>
          <p class="invoice-subtitle">(Original for Recipient)</p>
        </div>
      </div>

      <div class="address-grid">
        <div class="address-section">
          <p class="bold">Sold By :</p>
          <p class="bold">${productsData?.orderItems[0]?.vendor?.shopname}</p>
          <p>${
            productsData?.orderItems[0]?.vendor?.pickupAddresses[0]?.address
          }</p>
          <p><span class="bold">GST Registration No:</span> ${
            productsData?.orderItems[0]?.vendor?.gst_no
          }</p>
          <p><span class="bold">State:</span> ${
            productsData?.orderItems[0]?.vendor?.pickupAddresses[0]?.state
          }</p>
        </div>
        <div class="address-section">
          <p class="bold">Billing Address :</p>
          <p>${productsData?.address?.fristname} ${
      productsData?.address?.lastname
    }</p>
          <p>H. No ${productsData?.address?.houseNo}, Street , ${
      productsData?.address?.street
    }, ${productsData?.address?.city}, PIN: ${
      productsData?.address?.pincode
    }</p>
          <p><span class="bold">State:</span> ${
            productsData?.address?.state
          }</p>
          <br />
          <p><span class="bold">Place of supply:</span> ${
            productsData?.orderItems[0]?.vendor?.pickupAddresses[0]?.city
          }</p>
          <p><span class="bold">Place of delivery:</span> ${
            productsData?.address?.city
          }</p>
        </div>
      </div>

      <div class="info-grid">
        <div>
          <p><span class="bold">Order Number:</span> ${productsData?.id}</p>
          <p><span class="bold">Order Date:</span> ${moment(
            productsData?.createdAt,
          ).format('DD.MM.YYYY')}</p>
        </div>
        <div>
          <p><span class="bold">Invoice Number:</span> INV-${
            productsData?.id
          }-${productsData?.orderItems[0]?.id}</p>
          <p><span class="bold">Invoice Date:</span> ${moment().format(
            'DD.MM.YYYY',
          )}</p>
        </div>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>SI No</th>
              <th>Description</th>
              <th class="text-right">Unit Price</th>
              <th class="text-right">Qty</th>
              ${
                isInterstate
                  ? `<th class="text-right">IGST (%)</th>`
                  : `<th class="text-right">CGST (%)</th><th class="text-right">SGST (%)</th>`
              }
              <th class="text-right">Tax Amt</th>
              <th class="text-right">Total Amt</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
            <tr>
              <td colspan="${
                isInterstate ? '5' : '6'
              }" class="text-right bold">TOTAL:</td>
              <td class="text-right bold">₹${totalGSTAmount.toFixed(2)}</td>
              <td class="text-right bold">₹${parseFloat(
                productsData?.totalAmount,
              ).toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="amount-in-words">
        <p><span class="bold">Amount in Words:</span> ${numberToWords(
          parseFloat(productsData?.totalAmount),
        )}</p>
      </div>

      <div class="payment-info">
        <p><span class="bold">Payment Mode:</span> ${
          productsData?.paymentMode
        }</p>
        <p><span class="bold">Order Status:</span> ${
          productsData?.orderStatus
        }</p>
        <p class="bold">GST Type: ${
          isInterstate ? 'IGST (Inter-State)' : 'CGST + SGST (Intra-State)'
        }</p>
      </div>

      <div class="footer">
        <p class="bold">For ${productsData?.orderItems[0]?.vendor?.shopname}</p>
        <p>DIGITAL INVOICE - SIGNATURE NOT REQUIRED</p>
        <p>This is a system generated document and does not require physical signature</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

    console.log('nEwyudopeowr');
    setTimeout(() => {
      let options = {
        html: html,
        fileName: 'shopinger_invoice_' + moment().format('DDMMYYhhmmss'),
        directory: 'Documents',
      };
      RNHTMLtoPDF.convert(options)
        .then(response => {
          console.log('PDF Response : ', response);
          downloadPdf(response?.filePath);
        })
        .catch(error => {
          console.log('PDF Error : ', error);
        });
    }, 1000);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            navigation.goBack();
          }}
          style={{
            // height: 20,
            width: 20,
            alignItems: 'center',
            marginLeft: 10,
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
        <Text style={styles.headerText}>Order Details</Text>
      </View>

      <View style={[styles.rowBetween, {marginHorizontal: 10}]}>
        <Text style={styles.boldText}>Order ID:{products?.id}</Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
          }}>
          <View style={styles.successBox}>
            <Text style={styles.successText}>{products?.status}</Text>
          </View>
        </View>
      </View>

      {/* Order Info */}
      <FlatList
        data={products?.orderItems}
        renderItem={renderProductItem}
        keyExtractor={(item, index) =>
          item.id ? item.id.toString() : `product-${item.orderId}-${index}`
        }
        scrollEnabled={false}
      />

      {/* Order Payment Details */}
      <View style={styles.card}>
        <Text style={styles.sectionHeading}>Order Payment Details</Text>
        <View style={styles.rowBetween}>
          <Text style={styles.grayText}>Order Amounts</Text>
          <Text style={styles.amount}>₹{products?.totalAmount}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.grayText}>Delivery Fee</Text>
          <Text style={styles.greenText}>Free</Text>
        </View>
      </View>

      {/* Address */}
      <View style={styles.card}>
        <Text style={styles.sectionHeading}>Delivery Address</Text>
        <Text style={styles.grayText}>{products?.address?.mobile}</Text>
        <Text style={styles.grayText}>
          {products?.address?.houseNo}, {products?.address?.street},{' '}
          {products?.address?.landmark}, {products?.address?.city},{' '}
          {products?.address?.state} - {products?.address?.pincode}
        </Text>
      </View>

      {/* Cancellation Reason Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isCancelModalVisible}
        onRequestClose={() => {
          setIsCancelModalVisible(!isCancelModalVisible);
          setCancellationReason(''); // Clear reason on close
          setSelectedOrderItemId(null);
        }}>
        <View style={modalStyles.centeredView}>
          <View style={modalStyles.modalView}>
            <Text style={modalStyles.modalTitle}>Cancel Order Item</Text>
            <Text style={modalStyles.modalText}>
              Please provide a reason for cancellation:
            </Text>
            <TextInput
              style={modalStyles.textInput}
              multiline
              numberOfLines={4}
              onChangeText={text => setCancellationReason(text)}
              value={cancellationReason}
              placeholder="Enter reason here..."
            />
            <View style={modalStyles.buttonContainer}>
              <TouchableOpacity
                style={[modalStyles.button, modalStyles.buttonClose]}
                onPress={() => {
                  setIsCancelModalVisible(!isCancelModalVisible);
                  setCancellationReason('');
                  setSelectedOrderItemId(null);
                }}>
                <Text style={modalStyles.textStyle}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.button, modalStyles.buttonCancel]}
                onPress={confirmCancellation}
                disabled={cancellingOrderItem}>
                <Text style={modalStyles.textStyle}>
                  {cancellingOrderItem
                    ? 'Cancelling...'
                    : 'Confirm Cancellation'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>


        {/* Return Reason Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isReturnModalVisible}
        onRequestClose={() => {
          setIsRetuenModalVisible(!isReturnModalVisible);
          setReturnReason(''); // Clear reason on close
          setSelectedOrderItemId(null);
        }}>
        <View style={modalStyles.centeredView}>
          <View style={modalStyles.modalView}>
            <Text style={modalStyles.modalTitle}>Return Order Item</Text>
            <Text style={modalStyles.modalText}>
              Please provide a reason for Return:
            </Text>
            <TextInput
              style={modalStyles.textInput}
              multiline
              numberOfLines={4}
              onChangeText={text => setReturnReason(text)}
              value={returnReason}
              placeholder="Enter reason here..."
            />
            <View style={modalStyles.buttonContainer}>
              <TouchableOpacity
                style={[modalStyles.button, modalStyles.buttonClose]}
                onPress={() => {
                  setIsRetuenModalVisible(!isReturnModalVisible);
                  setReturnReason('');
                  setSelectedOrderItemId(null);
                }}>
                <Text style={modalStyles.textStyle}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modalStyles.button, modalStyles.buttonCancel]}
                onPress={confirmReturn}
                disabled={returningOrderItem}>
                <Text style={modalStyles.textStyle}>
                  {returningOrderItem
                    ? 'Returning...'
                    : 'Confirm Returning'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

export default OrderDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 20,
    gap: 10,
    marginBottom: 15,
  },
  backArrow: {
    fontSize: 22,
    marginRight: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    
  },
  statusContainer: {
    // marginBottom: 15,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  boldText: {
    fontWeight: '600',
  },
  successBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#EAF6EA',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
  },
  successText: {
    color: 'green',
    fontSize: 12,
  },
  statusText: {
    marginTop: 5,
    color: '#555',
  },
  imagePlaceholder: {
    height: 180,
    backgroundColor: '#ddd',
    borderRadius: 8,
    // marginVertical: 4,
  },
  productTitle: {
    fontWeight: '600',
    fontSize: 14,
  },
  productDesc: {
    color: '#555',
    fontSize: 12,
    marginVertical: 5,
  },
  grayText: {
    color: '#555',
    fontSize: 13,
  },
  deliveryDate: {
    fontSize: 13,
    marginTop: 5,
  },
  ratingCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  profileCircle: {
    width: 40,
    height: 40,
    backgroundColor: '#ddd',
    borderRadius: 20,
    marginBottom: 5,
  },
  rateText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
  },
  starRow: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 20,
    color: '#888',
    marginHorizontal: 3,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginLeft: 5,
  },
  moreProductScroll: {
    paddingHorizontal: 5,
    marginBottom: 20,
  },
  moreProductCard: {
    width: 140,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 10,
    marginRight: 10,
  },
  moreImagePlaceholder: {
    height: 70,
    backgroundColor: '#ccc',
    borderRadius: 8,
    marginBottom: 8,
  },
  moreProductTitle: {
    fontWeight: '600',
    fontSize: 13,
  },
  moreProductDesc: {
    fontSize: 12,
    color: '#666',
  },
  moreProductPrice: {
    marginTop: 5,
    fontWeight: '600',
    fontSize: 13,
  },
  moreProductRating: {
    fontSize: 12,
    color: 'orange',
  },
  amount: {
    fontWeight: '600',
  },
  greenText: {
    color: 'green',
    fontWeight: '600',
  },
});

const statusStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  statusItem: {
    alignItems: 'center',
    flex: 1,
  },
  statusLineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'center',
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    zIndex: 2,
  },
  dotCompleted: {
    backgroundColor: '#16a34a', // Green for completed
  },
  dotPending: {
    backgroundColor: '#d1d5db', // Gray for pending
  },
  dotCurrent: {
    borderWidth: 2,
    borderColor: '#16a34a',
    backgroundColor: '#fff',
  },
  line: {
    height: 2,
    flex: 1,
  },
  lineCompleted: {
    backgroundColor: '#16a34a', // Green for completed
  },
  linePending: {
    backgroundColor: '#d1d5db', // Gray for pending
  },
  statusText: {
    fontSize: 9,
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '500',
  },
  statusTextCompleted: {
    color: '#16a34a', // Green for completed
  },
  statusTextPending: {
    color: '#6b7280', // Gray for pending
  },
});

const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '80%', // Adjust width as needed
  },
   modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    width: '100%',
    marginBottom: 20,
    minHeight: 80, // Allow multiple lines
    textAlignVertical: 'top', // For Android to start text at top
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  button: {
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    marginHorizontal: 10,
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  buttonCancel: {
    backgroundColor: '#FF6347', // Tomato color for cancel
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
})

const popupStyles = StyleSheet.create({
    mainContainer: {
    alignItems: "center",
    marginTop: 20,
    
    

  },
  openButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 6,
    elevation: 3,
    
    
  },
  openButtonText: {
    color: "#fff",
    fontSize: 12,
    // fontWeight: "bold",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  popupContainer: {
    backgroundColor: "#fff",
    width: "80%",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    elevation: 10,
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 15,
  },
  closeButtonText: {
    fontSize: 20,
    color: "#555",
  },
  orderId: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    marginTop: 10,
  },
  trackingTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 15,
  },
  trackerWrapper: {
    marginTop: 10,
    width: "100%",
  },
  statusBlock: {
    alignItems: "flex-start",
    marginVertical: 13,
    position: "relative",
    paddingHorizontal:30
  },
  rowContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 20,
  },
  line: {
    position: "absolute",
    top: -25,
    left: 58.4,
    width: 2,
    height: 25,
  },
  lineCompleted: {
    backgroundColor: "#4CAF50",
  },
  linePending: {
    backgroundColor: "#D3D3D3",
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 10,
  },
  dotCompleted: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  dotPending: {
    backgroundColor: "#fff",
    borderColor: "#D3D3D3",
  },
  dotCurrent: {
    borderColor: "#4CAF50",
    borderWidth: 3,
  },
  statusText: {
    fontSize: 14,
    maxWidth: 180,
  },
  statusTextCompleted: {
    color: "#4CAF50",
    fontWeight: "600",
  },
  statusTextPending: {
    color: "#A9A9A9",
  },
});