import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {Picker} from '@react-native-picker/picker';
import axiosInstance from '../../utils/AxiosInstance';
import {useFocusEffect} from '@react-navigation/native';
import { getUserData } from '../../utils/tokenStorage';

const VendorAddProduct = ({
  onSubmit,
  loadingCategories,
  isLoading = false,
}) => {
  const [product, setProduct] = useState({
    name: '',
    description: '',
    mainCategoryId: '',
    subCategoryId: '',
    subSubCategoryId: '',
    variants: [
      {
        sku: '',
        originalPrice: '',
        price: '',
        stock: '',
        sellingPrice: '',
        attributes: [
          {key: 'size', value: ''},
        ],
      },
    ],
  });

  const [mainCategories, setMainCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subSubCategories, setSubSubCategories] = useState([]);
  const [selectedMainCategory, setSelectedMainCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [selectedSubSubCategory, setSelectedSubSubCategory] = useState(null);

  const [images, setImages] = useState([]);
  const [success, setSuccess] = useState(false);

  const fetchCategorylist = useCallback(async () => {
    try {
      const response = await axiosInstance.get('/web/get-all-category');
      console.log('Category list data', JSON.stringify(response, null, 2));

      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.categories)
      ) {
        setMainCategories(response.data.categories);
      } else {
        console.warn('API response data structure unexpected:', response.data);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      Alert.alert('Error', 'Failed to load categories. Please try again later.');
    }
  }, []); 

  useFocusEffect(
    useCallback(() => {
      fetchCategorylist();
      
      return () => {};
    }, [fetchCategorylist]),
  );

  // Calculate price and selling price based on original price and GST
  const calculatePrices = (originalPrice, variantIndex) => {
    if (!originalPrice || !selectedMainCategory) return;
    
    const price = parseFloat(originalPrice);
    if (isNaN(price)) return;
    
    const cgst = parseFloat(selectedMainCategory.cgst) || 0;
    const sgst = parseFloat(selectedMainCategory.sgst) || 0;
    const totalGstPercentage = cgst + sgst;
    
    // Calculate price with GST
    const priceWithGst = price + (price * totalGstPercentage / 100);
    
    // Update the variant with calculated prices
    const updatedVariants = [...product.variants];
    updatedVariants[variantIndex].price = priceWithGst.toFixed(2);
    updatedVariants[variantIndex].sellingPrice = priceWithGst.toFixed(2);
    
    setProduct({...product, variants: updatedVariants});
  };

  // Add Product Api
  const handleAddProduct = async () => {
    const userData = await getUserData();
    console.log("User Data Id:::", userData);
    
    if (!product.name || !product.description || !product.mainCategoryId) {
      Alert.alert('Validation Error', 'Please fill all required fields.');
      return;
    }

    try {
      const formData = new FormData();
      // Append product fields
      formData.append('name', product.name);
      formData.append('description', product.description);
      formData.append('mainCategoryId', product.mainCategoryId);
      formData.append('subCategoryId', product.subCategoryId);
      formData.append('subSubCategoryId', product.subSubCategoryId);
      formData.append('vendorId', userData?.userId);

      // Store selected category data for reference
      // formData.append('mainCategoryName', selectedMainCategory?.name || '');
      // formData.append('subCategoryName', selectedSubCategory?.name || '');
      // formData.append('subSubCategoryName', selectedSubSubCategory?.name || '');

      // Append variants as JSON string
      const transformedVariants = product.variants.map(variant => ({
        sku:variant.sku,
        price: variant.price,
        originalPrice: variant.originalPrice,
        stock: variant.stock,
        sellingprice: variant.sellingPrice,
        attributes: variant.attributes.map(attr => ({
          key: attr.key,
          value: attr.value,
        })),
      }));

      // console.log("Varient out:::",JSON.stringify(transformedVariants))

      formData.append('variants',JSON.stringify(transformedVariants));

      // Append images
      images.forEach((img, index) => {
        formData.append(`images_${index}`, {
          uri: img.path,
          name: img.filename || `image_${index}.jpg`,
          type: img.mime || 'image/jpeg',
        });
      });

      console.log("Form Data Responce:::",formData)

      const response = await axiosInstance.post('/vendor/add-product', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        Alert.alert('Success', 'Product added successfully!');
        setSuccess(true);
        resetForm();
      } 

      else {
        Alert.alert('Error', response.data.message || 'Failed to add product.');
      }
    }
     
    catch (error) {
      console.error('Product upload error:', error);
      if (error.response) {
        Alert.alert('Error', error.response.data.message || 'Upload failed.');
      } else {
        Alert.alert('Error', 'An unexpected error occurred.');
      }
    }
  };

  useEffect(() => {
    if (product.mainCategoryId) {
      const selectedMain = mainCategories.find(
        cat => cat.id === product.mainCategoryId,
      );
      setSubCategories(selectedMain?.subCategories || []);
      setSubSubCategories([]);
      setSelectedMainCategory(selectedMain || null);
    }
  }, [product.mainCategoryId, mainCategories]);

  useEffect(() => {
    if (product.subCategoryId && subCategories.length > 0) {
      const selectedSub = subCategories.find(
        sub => sub.id === product.subCategoryId,
      );
      setSubSubCategories(selectedSub?.subSubCategories || []);
      setSelectedSubCategory(selectedSub || null);
    }
  }, [product.subCategoryId, subCategories]);

  useEffect(() => {
    if (product.subSubCategoryId && subSubCategories.length > 0) {
      const selectedSubSub = subSubCategories.find(
        subSub => subSub.id === product.subSubCategoryId,
      );
      setSelectedSubSubCategory(selectedSubSub || null);
    }
  }, [product.subSubCategoryId, subSubCategories]);

  // Handle image selection
  const selectImages = async () => {
    try {
      const selectedImages = await ImagePicker.openPicker({
        multiple: true,
        mediaType: 'photo',
        cropping: true,
        compressImageQuality: 0.8,
        maxFiles: 5,
        waitAnimationEnd: false,
      });

      const newImages = Array.isArray(selectedImages)
        ? selectedImages
        : [selectedImages];

      setImages([...images, ...newImages]);
    } catch (error) {
      if (error.code !== 'E_PICKER_CANCELLED') {
        Alert.alert('Error', 'Failed to select images');
      }
    }
  };

  // Remove image from selection
  const removeImage = index => {
    setImages(images.filter((_, i) => i !== index));
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      await handleAddProduct();
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to add product');
    }
  };

  // Reset form after successful submission
  const resetForm = () => {
    setProduct({
      name: '',
      description: '',
      mainCategoryId: '',
      subCategoryId: '',
      subSubCategoryId: '',
      variants: [
        {
          sku: '',
          originalPrice: '',
          price: '',
          stock: '',
          sellingPrice: '',
          attributes: [
            {key: 'size', value: ''},
          ],
        },
      ],
    });
    setImages([]);
    setSelectedMainCategory(null);
    setSelectedSubCategory(null);
    setSelectedSubSubCategory(null);
  };

  // Add new variant
  const addVariant = () => {
    setProduct(prev => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          sku: '',
          originalPrice: '',
          price: '',
          stock: '',
          sellingPrice: '',
          attributes: [
            {key: 'size', value: ''},
          ],
        },
      ],
    }));
  };

  // Add new attribute to variant
  const addAttribute = variantIndex => {
    const updatedVariants = [...product.variants];
    updatedVariants[variantIndex].attributes.push({key: '', value: ''});
    setProduct(prev => ({...prev, variants: updatedVariants}));
  };

  // Remove variant
  const removeVariant = index => {
    if (product.variants.length <= 1) return;
    const updatedVariants = product.variants.filter((_, i) => i !== index);
    setProduct(prev => ({...prev, variants: updatedVariants}));
  };

  // Remove attribute from variant
  const removeAttribute = (variantIndex, attrIndex) => {
    const updatedVariants = [...product.variants];
    updatedVariants[variantIndex].attributes = updatedVariants[
      variantIndex
    ].attributes.filter((_, i) => i !== attrIndex);
    setProduct(prev => ({...prev, variants: updatedVariants}));
  };

  if (loadingCategories) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      {/* Product Basic Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Product Information</Text>

        <View style={styles.inputContainer}>
          <MaterialIcons
            name="drive-file-rename-outline"
            size={20}
            color="#666"
          />
          <TextInput
            style={styles.input}
            placeholder="Product Name"
            placeholderTextColor={"#999"}
            value={product.name}
            onChangeText={text => setProduct({...product, name: text})}
          />
        </View>

        <View style={styles.inputContainer}>
          <MaterialIcons name="description" size={20} color="#666" />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
            placeholderTextColor={"#999"}
            multiline
            numberOfLines={4}
            value={product.description}
            onChangeText={text => setProduct({...product, description: text})}
          />
        </View>
      </View>

      {/* Category Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categories</Text>

        <View style={styles.inputContainer}>
          <MaterialIcons name="category" size={20} color="#666" />
          <Picker
            selectedValue={product.mainCategoryId}
            style={styles.picker}
            onValueChange={itemValue => {
              const selectedCategory = mainCategories.find(cat => cat.id === itemValue);
              setSelectedMainCategory(selectedCategory || null);
              setProduct({
                ...product,
                mainCategoryId: itemValue,
                subCategoryId: '',
                subSubCategoryId: '',
              });
            }}>
            <Picker.Item label="Select Main Category" value="" />
            {mainCategories.map(category => (
              <Picker.Item
                key={category.id}
                label={category.name}
                value={category.id}
              />
            ))}
          </Picker>
        </View>

        <View style={styles.inputContainer}>
          <MaterialIcons name="category" size={20} color="#666" />
          <Picker
            selectedValue={product.subCategoryId}
            style={styles.picker}
            enabled={!!product.mainCategoryId}
            onValueChange={itemValue => {
              const selectedCategory = subCategories.find(cat => cat.id === itemValue);
              setSelectedSubCategory(selectedCategory || null);
              setProduct({
                ...product,
                subCategoryId: itemValue,
                subSubCategoryId: '',
              });
            }}>
            <Picker.Item label="Select Sub Category" value="" />
            {subCategories.map(category => (
              <Picker.Item
                key={category.id}
                label={category.name}
                value={category.id}
              />
            ))}
          </Picker>
        </View>

        <View style={styles.inputContainer}>
          <MaterialIcons name="category" size={20} color="#666" />
          <Picker
            selectedValue={product.subSubCategoryId}
            style={styles.picker}
            enabled={!!product.subCategoryId}
            onValueChange={itemValue => {
              const selectedCategory = subSubCategories.find(cat => cat.id === itemValue);
              setSelectedSubSubCategory(selectedCategory || null);
              setProduct({
                ...product,
                subSubCategoryId: itemValue,
              });
            }}>
            <Picker.Item label="Select Sub-Sub Category" value="" />
            {subSubCategories.map(category => (
              <Picker.Item
                key={category.id}
                label={category.name}
                value={category.id}
              />
            ))}
          </Picker>
        </View>
        
        {selectedMainCategory && (
          <View style={styles.gstInfoContainer}>
            <Text style={styles.gstInfoText}>
              GST Rates: CGST {selectedMainCategory.cgst || 0}% + SGST {selectedMainCategory.sgst || 0}%
            </Text>
          </View>
        )}
      </View>

      {/* Product Variants */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Variants</Text>
          <TouchableOpacity style={styles.addButton} onPress={addVariant}>
            <Ionicons name="add" size={20} color="white" />
            <Text style={styles.addButtonText}>Add Variant</Text>
          </TouchableOpacity>
        </View>

        {product.variants.map((variant, variantIndex) => (
          <View key={variantIndex} style={styles.variantContainer}>
            <View style={styles.variantHeader}>
              <Text style={styles.variantTitle}>
                Variant {variantIndex + 1}
              </Text>
              {product.variants.length > 1 && (
                <TouchableOpacity onPress={() => removeVariant(variantIndex)}>
                  <AntDesign name="closecircle" size={20} color="red" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="code" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="SKU"
                placeholderTextColor={"#999"}
                value={variant.sku}
                onChangeText={text => {
                  const updatedVariants = [...product.variants];
                  updatedVariants[variantIndex].sku = text;
                  setProduct({...product, variants: updatedVariants});
                }}
              />
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="attach-money" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="Original Price"
                placeholderTextColor={"#999"}
                keyboardType="numeric"
                value={variant.originalPrice}
                onChangeText={text => {
                  const updatedVariants = [...product.variants];
                  updatedVariants[variantIndex].originalPrice = text;
                  setProduct({...product, variants: updatedVariants});
                  
                  // Calculate prices when original price changes
                  calculatePrices(text, variantIndex);
                }}
              />
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputContainer, styles.flex1]}>
                <MaterialIcons name="attach-money" size={20} color="#666" />
                <TextInput
                  style={styles.input}
                  placeholder="Price"
                  placeholderTextColor={"#999"}
                  keyboardType="numeric"
                  value={variant.price}
                  onChangeText={text => {
                    const updatedVariants = [...product.variants];
                    updatedVariants[variantIndex].price = text;
                    setProduct({...product, variants: updatedVariants});
                  }}
                  editable={false} // Make it read-only as it's auto-calculated
                />
              </View>

              <View style={[styles.inputContainer, styles.flex1]}>
                <MaterialIcons name="local-offer" size={20} color="#666" />
                <TextInput
                  style={[styles.input]}
                  placeholder="Selling"
                  keyboardType="numeric"
                  placeholderTextColor={"#999"}
                  value={variant.sellingPrice}
                  onChangeText={text => {
                    const updatedVariants = [...product.variants];
                    updatedVariants[variantIndex].sellingPrice = text;
                    setProduct({...product, variants: updatedVariants});
                  }}
                  // editable={false} // Make it read-only as it's auto-calculated
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="storage" size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="Stock Quantity"
                placeholderTextColor={"#999"}
                keyboardType="numeric"
                value={variant.stock}
                onChangeText={text => {
                  const updatedVariants = [...product.variants];
                  updatedVariants[variantIndex].stock = text;
                  setProduct({...product, variants: updatedVariants});
                }}
              />
            </View>

            <View style={styles.attributesSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Attributes</Text>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => addAttribute(variantIndex)}>
                  <Ionicons name="add" size={20} color="white" />
                  <Text style={styles.addButtonText}>Add Attribute</Text>
                </TouchableOpacity>
              </View>

              {variant.attributes.map((attr, attrIndex) => (
                <View key={attrIndex} style={styles.attributeContainer}>
                  <View style={styles.attributeHeader}>
                    <Text style={styles.attributeTitle}>
                      Attribute {attrIndex + 1}
                    </Text>
                    {variant.attributes.length > 0 && (
                      <TouchableOpacity
                        onPress={() =>
                          removeAttribute(variantIndex, attrIndex)
                        }>
                        <AntDesign name="closecircle" size={20} color="red" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.inputRow}>
                    <View style={[styles.inputContainer, styles.flex1]}>
                      <MaterialIcons name="label" size={20} color="#666" />
                      <TextInput
                        style={styles.input}
                        placeholder="Attribute Name"
                        placeholderTextColor={"#999"}
                        value={attr.key}
                        onChangeText={text => {
                          const updatedVariants = [...product.variants];
                          updatedVariants[variantIndex].attributes[
                            attrIndex
                          ].key = text;
                          setProduct({...product, variants: updatedVariants});
                        }}
                      />
                    </View>

                    <View style={[styles.inputContainer, styles.flex1]}>
                      <MaterialIcons
                        name="text-fields"
                        size={20}
                        color="#666"
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Attribute Value"
                        placeholderTextColor={"#999"}
                        value={attr.value}
                        onChangeText={text => {
                          const updatedVariants = [...product.variants];
                          updatedVariants[variantIndex].attributes[
                            attrIndex
                          ].value = text;
                          setProduct({...product, variants: updatedVariants});
                        }}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>

      {/* Product Images */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Product Images</Text>

        <TouchableOpacity style={styles.uploadButton} onPress={selectImages}>
          <FontAwesome name="cloud-upload" size={24} color="#666" />
          <Text style={styles.uploadButtonText}>Select Images</Text>
        </TouchableOpacity>

        {images.length > 0 && (
          <View style={styles.imagePreviewContainer}>
            {images.map((image, index) => (
              <View key={index} style={styles.imageWrapper}>
                <Image source={{uri: image.path}} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}>
                  <AntDesign name="closecircle" size={20} color="red" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <>
            <MaterialIcons name="add-business" size={20} color="white" />
            <Text style={styles.submitButtonText}>Add Product</Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 30,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6ffed',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  successText: {
    marginLeft: 8,
    color: 'green',
    fontSize: 16,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    color: 'black',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  picker: {
    flex: 1,
    height: 50,
    color: 'black'
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  flex1: {
    flex: 1,
    marginRight: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    marginLeft: 8,
    fontWeight: 'bold',
  },
  variantContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  variantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  variantTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#555',
  },
  attributesSection: {
    marginTop: 12,
  },
  attributeContainer: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  attributeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  attributeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#666',
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  imageWrapper: {
    width: 100,
    height: 100,
    marginRight: 8,
    marginBottom: 8,
    position: 'relative',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  gstInfoContainer: {
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  gstInfoText: {
    color: '#1976d2',
    fontWeight: 'bold',
  },
});

export default VendorAddProduct;