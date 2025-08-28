import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Alert,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ActivityIndicator,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SafeAreaView} from 'react-native-safe-area-context';
import axiosInstance from '../utils/AxiosInstance';
import {getUserData} from '../utils/tokenStorage';
import Feather from 'react-native-vector-icons/Feather';

const {width} = Dimensions.get('window');
const IMAGE_BASE_URL = 'https://shopinger.co.in';



const ProductCard = ({ product, navigation }) => {
  // Build product image URL
  const imageUrl =
    product?.variants?.length > 0 &&
    product.variants[0]?.images?.length > 0
      ? `https://shopinger.co.in${product.variants[0].images[0]}`
      : 'https://placehold.co/120x120/cccccc/000000?text=No+Image';

  // Price to display
  const displayPrice =
    product?.variants?.length > 0
      ? `₹${parseFloat(
          product.variants[0].sellingprice || product.variants[0].price,
        ).toFixed(2)}`
      : 'N/A';

  // Rating & Reviews
  const rating =
    product?.averageRating !== null && product?.averageRating !== undefined
      ? product.averageRating.toFixed(1)
      : 'No reviews yet';

  const reviewCount =
    product?._count?.ProductReview && product._count.ProductReview !== 0
      ? product._count.ProductReview.toLocaleString()
      : '';

  // Strip HTML tags from description
  const stripHtmlTags = html => {
    return html
      ?.replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>|<\/li>|<\/h3>/gi, '\n')
      .replace(/<li>/gi, '• ')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&');
  };

  return (
    <TouchableOpacity
      style={styles.productCard}
       onPress={() => navigation.navigate('ProductDetails', { productSlug: product.slug })}>
  {/* Product Card content */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.productImage}
          onError={e =>
            console.log(
              'Product image loading error:',
              e.nativeEvent.error,
              'URL:',
              imageUrl,
            )
          }
        />

        {/* Wishlist button (future use) */}
        <TouchableOpacity style={styles.wishlistButton}>
          {/* <Icon name="heart" size={20} color={product.isWishlisted ? 'red' : 'gray'} /> */}
        </TouchableOpacity>
      </View>

      <Text style={styles.productTitle} numberOfLines={2} ellipsizeMode="tail">
        {product?.name}
      </Text>

      <Text
        style={styles.productDescription}
        numberOfLines={2}
        ellipsizeMode="tail">
        {stripHtmlTags(product?.description)}
      </Text>

      <Text style={styles.productPrice}>{displayPrice}</Text>

      <View style={styles.ratingContainer}>
        {rating !== 'N/A' && rating !== 'No reviews yet' && (
          <Image
            source={{
              uri: 'https://placehold.co/12x12/FFD700/000000?text=%E2%98%85',
            }}
            style={styles.starIcon}
          />
        )}
        <Text style={styles.ratingText}>{rating}</Text>
        {reviewCount ? <Text style={styles.reviewCount}>({reviewCount})</Text> : null}
      </View>
    </TouchableOpacity>
  );
};



const App = ({navigation}) => {
  // Categories state
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [errorCategories, setErrorCategories] = useState(null);

  // Navigation state
  const [currentDisplayLevel, setCurrentDisplayLevel] = useState('main');
  const [parentCategory, setParentCategory] = useState(null);
  const [parentSubCategory, setParentSubCategory] = useState(null);

  // Modal state
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);
  const [modalCurrentLevel, setModalCurrentLevel] = useState('main');
  const [modalParentCategory, setModalParentCategory] = useState(null);
  const [modalParentSubCategory, setModalParentSubCategory] = useState(null);

  //Banner State
  const [banners, setBanners] = useState([]);
  const [populorProduct, setPopulorProduct] = useState([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [errorBanners, setErrorBanners] = useState(null);

  // Products state
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [errorProducts, setErrorProducts] = useState(null);

  // Trending products state
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loadingTrendingProducts, setLoadingTrendingProducts] = useState(true);
  const [errorTrendingProducts, setErrorTrendingProducts] = useState(null);

  // Fetch data functions
  const fetchCategoriesData = async () => {
    try {
      setLoadingCategories(true);
      const response = await axiosInstance.get('/web/get-all-category');
      setCategories(response.data.categories);
    } catch (error) {
      setErrorCategories('Failed to load categories. Please try again.');
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchProductsData = async () => {
    try {
      setLoadingProducts(true);
      const response = await axiosInstance.get(
        '/web/get-products-by-sub-sub-category/t-shirts-1',
      );
      console.log('Tshirt-1 :', response.data);
      if (response.data?.success && Array.isArray(response.data.data)) {
        setProducts(response.data.data);
      } else {
        setErrorProducts('No products found or unexpected data format.');
      }
    } catch (error) {
      setErrorProducts('Failed to load products. Please try again.');
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchTrendingProducts = async () => {
    try {
      setLoadingTrendingProducts(true);
      const response = await axiosInstance.get(
        '/web/get-products-by-sub-sub-category/facewash',
      );
      console.log('facewash:', response.data);
      if (response.data?.success && Array.isArray(response.data.data)) {
        setTrendingProducts(response.data.data);
      } else {
        setErrorTrendingProducts(
          'No trending products found or unexpected data format.',
        );
      }
    } catch (error) {
      setErrorTrendingProducts(
        'Failed to load trending products. Please try again.',
      );
    } finally {
      setLoadingTrendingProducts(false);
    }
  };


  const fetchHomeApi = async () => {
    console.log('hello');
    try {
      setLoadingBanners(true);
      const response = await axiosInstance.get('/web/get-home-app');
      console.log('Home API Response:', response.data);

      if (response.data?.success) {
        setBanners(response?.data?.data.banners);
        console.log('Home API Response:', response?.data?.data?.latestProducts);
        setPopulorProduct(response?.data?.data?.latestProducts);
      } else {
        setErrorBanners('No banners found or unexpected data format.');
      }
    } catch (error) {
      setErrorBanners('Failed to load banners. Please try again.');
    } finally {
      setLoadingBanners(false);
    }
  };

  useEffect(() => {
    fetchHomeApi();
    fetchCategoriesData();
    fetchTrendingProducts();
    fetchProductsData();
  }, []);

  // Category navigation functions
  const handleCategoryPress = (item) => {
    // checkLoginAndProceed(navigation, () => {
    // console.log("Item Data:::",item);
    if (currentDisplayLevel === 'main') {
      if (item.subCategories?.length > 0) {
        setParentCategory(item);
        setCurrentDisplayLevel('sub');
      } else {
        setParentCategory(item);
        setCurrentDisplayLevel('sub');
      }
    } else if (currentDisplayLevel === 'sub') {
      if (item.subSubCategories?.length > 0) {
        setParentSubCategory(item);
        setCurrentDisplayLevel('sub-sub');
      } else {
        setParentSubCategory(item);
        setCurrentDisplayLevel('sub-sub');
      }
    } else if (currentDisplayLevel === 'sub-sub') {
      console.log("name Data::",item.name)
      navigation.navigate('ProductAllData', {categorySlug: item.slug,itemName:item.name});
    
      }
  };

  const handleGoBack = () => {
    if (currentDisplayLevel === 'sub-sub') {
      setCurrentDisplayLevel('sub');
      setParentSubCategory(null);
    } else if (currentDisplayLevel === 'sub') {
      setCurrentDisplayLevel('main');
      setParentCategory(null);
    }
  };

  // Modal category functions
  const getModalCategories = () => {
    if (modalCurrentLevel === 'main') return categories;
    if (modalCurrentLevel === 'sub' && modalParentCategory)
      return modalParentCategory.subCategories || [];
    if (modalCurrentLevel === 'sub-sub' && modalParentSubCategory)
      return modalParentSubCategory.subSubCategories || [];
    return [];
  };

  const handleModalCategoryPress = (item) => {
    // checkLoginAndProceed(navigation, () => {
    if (modalCurrentLevel === 'main') {
      if (item.subCategories?.length > 0) {
        setModalParentCategory(item);
        setModalCurrentLevel('sub');
      } else {
        navigation.navigate('ProductAllData', {categorySlug: item.slug});
        setIsCategoryModalVisible(false);
      }
    } else if (modalCurrentLevel === 'sub') {
      if (item.subSubCategories?.length > 0) {
        setModalParentSubCategory(item);
        setModalCurrentLevel('sub-sub');
      } else {
        navigation.navigate('ProductAllData', {categorySlug: item.slug});
        setIsCategoryModalVisible(false);
      }
    } else if (modalCurrentLevel === 'sub-sub') {
      navigation.navigate('ProductAllData', {categorySlug: item.slug});
      setIsCategoryModalVisible(false);
    
      }
  };

  const handleModalGoBack = () => {
    if (modalCurrentLevel === 'sub-sub') {
      setModalCurrentLevel('sub');
      setModalParentSubCategory(null);
    } else if (modalCurrentLevel === 'sub') {
      setModalCurrentLevel('main');
      setModalParentCategory(null);
    }
  };

  const handleShowAllCategories = () => {

    setModalCurrentLevel('main');
    setModalParentCategory(null);
    setModalParentSubCategory(null);
    setIsCategoryModalVisible(true);
  };

  // Render functions
  const getCurrentCategoriesToDisplay = () => {
    let categoriesToDisplay = [];
    if (currentDisplayLevel === 'main') categoriesToDisplay = categories;
    else if (currentDisplayLevel === 'sub' && parentCategory)
      categoriesToDisplay = parentCategory.subCategories || [];
    else if (currentDisplayLevel === 'sub-sub' && parentSubCategory)
      categoriesToDisplay = parentSubCategory.subSubCategories || [];

    return categoriesToDisplay.length > 6
      ? categoriesToDisplay.slice(0, 6)
      : categoriesToDisplay;
  };

  const getCurrentTitle = () => {
    if (currentDisplayLevel === 'main') return 'Categories';
    if (currentDisplayLevel === 'sub' && parentCategory)
      return parentCategory.name;
    if (currentDisplayLevel === 'sub-sub' && parentSubCategory)
      return parentSubCategory.name;
    return 'Categories';
  };

  const renderCategoryItem = ({item}) => {
    const hasChildren =
      (currentDisplayLevel === 'main' && item.subCategories?.length > 0) ||
      (currentDisplayLevel === 'sub' && item.subSubCategories?.length > 0);

    return (
      <TouchableOpacity
        style={styles.categoryItem}
        onPress={() => handleCategoryPress(item)}
        disabled={
          currentDisplayLevel === 'sub-sub' &&
          !item.slug &&
          !item.subSubCategories?.length
        }>
        <Image
          source={{
            uri: item.imgUrl
              ? `${IMAGE_BASE_URL}${item.imgUrl}`
              : 'https://placehold.co/50x50/cccccc/000000?text=No+Image',
          }}
          style={styles.categoryIcon}
        />
        <Text style={styles.categoryText}>{item.name}</Text>
        {hasChildren && (
          <Image
            source={{uri: 'https://placehold.co/10x10/000000/FFFFFF?text=%3E'}}
            style={styles.categoryArrowIcon}
          />
        )}
      </TouchableOpacity>
    );
  };

  const renderModalCategoryItem = ({item}) => {
    const hasChildren =
      (modalCurrentLevel === 'main' && item.subCategories?.length > 0) ||
      (modalCurrentLevel === 'sub' && item.subSubCategories?.length > 0);

    return (
      <TouchableOpacity
        style={styles.modalCategoryItem}
        onPress={() => handleModalCategoryPress(item)}>
        <Image
          source={{
            uri: item.imgUrl
              ? `${IMAGE_BASE_URL}${item.imgUrl}`
              : 'https://placehold.co/50x50/cccccc/000000?text=No+Image',
          }}
          style={styles.modalCategoryIcon}
        />
        <Text style={styles.modalCategoryText}>{item.name}</Text>
        {hasChildren && <Feather name="chevron-right" size={16} color="#999" />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logo}
          />
          <View style={styles.headerRight} />
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Feather
            name="search"
            size={20}
            color="lightgrey"
            style={{right: 4, bottom: 1}}
          />
          <TouchableOpacity
            onPress={() =>navigation.navigate('Search')}
            style={styles.searchInput}>
            <Text style={{color: 'black'}}>Search any product...</Text>
          </TouchableOpacity>
        </View>

        {/* Dynamic Categories Section */}
        <View style={styles.dynamicCategoriesSection}>
          <View style={styles.dynamicCategoriesHeader}>
            <Text style={styles.sectionTitleDynamic}>{getCurrentTitle()}</Text>
            {currentDisplayLevel !== 'main' && (
              <TouchableOpacity
                onPress={handleGoBack}
                style={styles.backButton}>
                <Image
                  source={{
                    uri: 'https://placehold.co/20x20/000000/FFFFFF?text=%3C',
                  }}
                  style={styles.backIcon}
                />
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}
          </View>

          {loadingCategories ? (
            <ActivityIndicator
              size="large"
              color="#ff6600"
              style={{marginTop: 20}}
            />
          ) : errorCategories ? (
            <Text style={{color: 'red', textAlign: 'center', marginTop: 20}}>
              {errorCategories}
            </Text>
          ) : getCurrentCategoriesToDisplay().length > 0 ? (
            <>
              <FlatList
                data={getCurrentCategoriesToDisplay()}
                keyExtractor={(item, index) =>
                  item.id ? item.id.toString() : index.toString()
                }
                renderItem={renderCategoryItem}
                horizontal={false}
                numColumns={3}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                contentContainerStyle={styles.categoriesGridContainer}
              />
              {(categories.length > 6 && currentDisplayLevel === 'main') ||
              (parentCategory?.subCategories?.length > 6 &&
                currentDisplayLevel === 'sub') ||
              (parentSubCategory?.subSubCategories?.length > 6 &&
                currentDisplayLevel === 'sub-sub') ? (
              
                  <TouchableOpacity
                  
                  onPress={handleShowAllCategories}
                  style={styles.viewAllCategoriesButton}>
                  <Text style={styles.viewAllCategoriesButtonText}>
                    View All
                  </Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : (
            <Text style={styles.noCategoriesText}>No items found here</Text>
          )}
        </View>

        {/* Banner */}

        {loadingBanners ? (
          <ActivityIndicator
            size="large"
            color="#ff6600"
            style={{marginTop: 20}}
          />
        ) : errorBanners ? (
          <Text style={{color: 'red', textAlign: 'center', marginTop: 20}}>
            {errorBanners}
          </Text>
        ) : (
          <FlatList
            data={banners}
            keyExtractor={item => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            renderItem={({item}) => (
              <TouchableOpacity onPress={handleShowAllCategories} style={{marginHorizontal:6, position: 'relative',marginBottom:10}}>
                <Image
                  source={{uri: `https://shopinger.co.in${item.imgUrl}`}}
                  style={{width: 330, height: 150, borderRadius: 10}}
                  resizeMode="cover"
                />
                <Text
                  style={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: [{translateY: -10}], // text ko vertical center karne ke liye
                    color: 'black',
                    fontWeight: 'bold',
                    fontSize: 16,
                  }}>
                  {item.title}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={{paddingHorizontal: 10}}
          />
        )}

        

        {/* Trending Products */}
        <View
          style={{
            ...styles.dealOfTheDayContainer,
            marginTop:10,
            backgroundColor: 'pink',
            marginBottom: 20,
          }}>
            
          <View style={styles.dealTimerContainer}>
            <Text style={styles.dealOfTheDayTitle}>Trending Products</Text>
            <Image style={styles.dealTimerIcon} />
            {/* <Text style={styles.dealTimerText}>19h: 23m: 54s Remaining</Text> */}
          </View>


          <TouchableOpacity
  onPress={ handleShowAllCategories}
  style={{ alignItems: 'flex-end', justifyContent: 'center', flex: 1 }}>
  <Text style={styles.viewAllText}>View All</Text>
</TouchableOpacity>

        </View>

        <View style={{flex: 1,paddingHorizontal:14}}>
          <FlatList
            data={populorProduct}
            numColumns={2}
            keyExtractor={(item, index) => index.toString()}
            columnWrapperStyle={{justifyContent: 'space-between'}} // 👈 add spacing between columns
            renderItem={({item}) => (
              <ProductCard product={item} navigation={navigation}/>
            )}
          />
        </View>

        {/* {loadingTrendingProducts ? (
          <ActivityIndicator
            size="large"
            color="#ff6600"
            style={{marginTop: 20}}
          />
        ) : errorTrendingProducts ? (
          <Text style={{color: 'red', textAlign: 'center', marginTop: 20}}>
            {errorTrendingProducts}
          </Text>
        ) : trendingProducts.length > 0 ? (
          <FlatList
            data={trendingProducts}
            keyExtractor={item => item.id.toString()}
            renderItem={({item}) => (
              <TouchableOpacity
                style={styles.trendingProductCard}
                onPress={() =>
                  navigation.navigate('ProductAllData', {
                    categorySlug: item.subSubCategory.slug,
                  })
                }>
                <Image
                  source={{
                    uri: item.variants?.[0]?.images?.[0]
                      ? `${IMAGE_BASE_URL}${item.variants[0].images[0]}`
                      : 'https://placehold.co/120x120/E0E0E0/555555?text=No+Image',
                  }}
                  style={styles.trendingProductImage}
                />
                <Text style={styles.trendingProductBrand}>
                  {item.mainCategory?.name || 'N/A'}
                </Text>
                <Text style={styles.trendingProductTitle} numberOfLines={2}>
                  {item.name || 'N/A'}
                </Text>
                <View style={styles.trendingProductPriceRating}>
                  <Text style={styles.trendingProductPrice}>
                    ₹
                    {item.variants?.[0]?.sellingprice
                      ? parseFloat(item.variants[0].sellingprice).toFixed(2)
                      : '0.00'}
                  </Text>
                  {item.averageRating !== null &&
                  item.averageRating !== undefined ? (
                    <View style={styles.ratingContainer}>
                      <Image
                        source={{
                          uri: 'https://placehold.co/12x12/FFD700/FFFFFF?text=%E2%98%85',
                        }}
                        style={styles.starIcon}
                      />
                      <Text style={styles.ratingText}>
                        {parseFloat(item.averageRating).toFixed(1)}
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.ratingContainer}>
                      <Image
                        source={{
                          uri: 'https://placehold.co/12x12/FFD700/FFFFFF?text=%E2%98%85',
                        }}
                      />
                      <Text style={styles.ratingText}>N/A</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            )}
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingProductsContainer}
          />
        ) : (
          <Text style={{textAlign: 'center', marginTop: 20, color: '#777'}}>
            No trending products found.
          </Text>
        )} */}

        {/* Hot Summer Sale Banner */}
        {/* <View
          style={{
            backgroundColor: 'white',
            width: '90%',
            alignSelf: 'center',
            borderRadius: 10,
          }}>
          <Image
            source={require('../../assets/products/hotSummerSale.png')}
            style={styles.hotSummerSaleBanner}
          />
        </View> */}

        {/* Sponsored Ad */}
        {/* <Text style={styles.sponsoredText}>Sponsored</Text>
        <Image
          source={require('../../assets/products/off.png')}
          style={styles.sponsoredAdImage}
        />
        <Text style={styles.sponsoredAdSubtitleText}>Up to 50% off</Text> */}
      </ScrollView>

      {/* Categories Modal */}
      <Modal
        visible={isCategoryModalVisible}
        animationType="slide"
        onRequestClose={() => setIsCategoryModalVisible(false)}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            {modalCurrentLevel !== 'main' && (
              <TouchableOpacity
                onPress={handleModalGoBack}
                style={styles.modalBackButton}>
                <Feather name="chevron-left" size={24} color="#333" />
              </TouchableOpacity>
            )}
            <Text style={styles.modalTitle} numberOfLines={1}>
              {modalCurrentLevel === 'main'
                ? 'All Categories'
                : modalCurrentLevel === 'sub'
                ? `All ${modalParentCategory?.name}`
                : `All ${modalParentSubCategory?.name}`}
            </Text>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setIsCategoryModalVisible(false)}>
              <Feather name="x" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={getModalCategories()}
            keyExtractor={(item, index) =>
              item.id ? item.id.toString() : index.toString()
            }
            renderItem={renderModalCategoryItem}
            contentContainerStyle={styles.modalContentContainer}
            ListEmptyComponent={
              <Text style={styles.noCategoriesText}>No categories found</Text>
            }
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

// Product card styles
const productCardStyles = StyleSheet.create({
  productCard: {
    width: (width - 45) / 2,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: 8,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 11,
    color: '#777',
    marginBottom: 8,
  },
  priceRatingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ff6600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
    marginRight: 3,
  },
  ratingText: {
    fontSize: 12,
    color: '#777',
  },
});

// Main styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
  },
  logo: {
    width: 100,
    height: 30,
    resizeMode: 'contain',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  searchInput: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    fontSize: 16,
    color: '#333',
  },
  dynamicCategoriesSection: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    borderRadius: 10,
    paddingVertical: 10,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  dynamicCategoriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  sectionTitleDynamic: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 5,
    flex: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingRight: 10,
  },
  backIcon: {
    width: 16,
    height: 16,
    marginRight: 5,
    tintColor: '#ff6600',
  },
  backButtonText: {
    fontSize: 16,
    color: '#ff6600',
  },
  categoriesGridContainer: {
    paddingHorizontal: 15,
  },
  categoryItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: (width - 30 - 30) / 3,
    marginHorizontal: 5,
    marginBottom: 15,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
    resizeMode: 'contain',
  },
  categoryText: {
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
    width: 80,
  },
  categoryArrowIcon: {
    width: 10,
    height: 10,
    resizeMode: 'contain',
    tintColor: '#999',
    marginTop: 5,
  },
  noCategoriesText: {
    textAlign: 'center',
    color: '#777',
    marginTop: 20,
    fontSize: 14,
    paddingHorizontal: 15,
    paddingBottom: 10,
  },
  dealOfTheDayContainer: {
    flexDirection: 'row',
    marginHorizontal: 15,
    marginTop: 20,
    backgroundColor: '#4392F9',
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  dealOfTheDayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    paddingTop:10
   
  },
  dealTimerContainer: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  dealTimerIcon: {
    width: 15,
    height: 15,
    resizeMode: 'contain',
    marginRight: 5,
  },
  dealTimerText: {
    fontSize: 12,
    color: '#fff',
  },
  viewAllText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
    borderWidth: 1,
    borderColor: '#fff',
    padding: 5,
    borderRadius: 5,
  },
  productGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginHorizontal: 15,
    marginTop: 15,
  },
  specialOffersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbe6',
    borderRadius: 10,
    padding: 15,
    marginHorizontal: 15,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#ffecb3',
  },
  specialOfferIcon: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
    marginRight: 15,
  },
  specialOfferTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  specialOfferText: {
    fontSize: 12,
    color: '#555',
    flexShrink: 1,
  },
  flatHeelsBannerImage: {
    width: '92%',
    height: 150,
    borderRadius: 10,
    marginHorizontal: 15,
    marginTop: 10,
  },
  trendingProductCard: {
    width: width * 0.45,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  trendingProductImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: 8,
  },
  trendingProductBrand: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  trendingProductTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  trendingProductPriceRating: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trendingProductPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ff6600',
  },
  trendingProductsContainer: {
    paddingHorizontal: 15,
    paddingBottom: 20,
    marginTop: 10,
  },
   productCard: {
    width: (width - 45) / 2, // Calculate width for 2 columns with spacing
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom:14,
    elevation: 2,
  },
  hotSummerSaleBanner: {
    width: '100%',
    height: 150,
    alignSelf: 'center',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  sponsoredText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 10,
    marginBottom: 5,
  },
  sponsoredAdImage: {
    width: width - 30,
    height: 200,
    resizeMode: 'cover',
    marginHorizontal: 15,
    borderRadius: 10,
  },
  sponsoredAdSubtitleText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 10,
    marginBottom: 20,
  },
  viewAllCategoriesButton: {
    backgroundColor: '#ff6600',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
    marginHorizontal: 15,
    marginTop: 10,
  },
  viewAllCategoriesButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
    marginRight: 3,
  },
  ratingText: {
    fontSize: 12,
    color: '#777',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalBackButton: {
    marginRight: 10,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginHorizontal: 10,
  },
  modalCloseButton: {
    marginLeft: 10,
  },
  modalContentContainer: {
    padding: 15,
  },
  modalCategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
  },
  modalCategoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 15,
    resizeMode: 'contain',
  },
  modalCategoryText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },

   imageContainer: {
    position: 'relative', // Needed to position the heart icon inside it
    width: '100%',
    height: 120, // Maintain image height
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden', // Ensures image and heart icon stay within bounds
  },
  productImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
    borderRadius: 8,
    marginBottom: 8,
  },
    wishlistButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255,255,255,0.7)', // Semi-transparent background
    borderRadius: 15, // Make it circular
    padding: 5,
    zIndex: 1, // Ensure it's above the image
  },
    productTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
    productDescription: {
    fontSize: 11,
    color: '#777',
    marginBottom: 8,
    minHeight: 30, // To ensure consistent height for description and prevent layout shifts
  },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ff6600',
    marginBottom: 5,
  },
    reviewCount: {
    fontSize: 11,
    color: '#999',
  },
});

export default App;
