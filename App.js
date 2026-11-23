import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import MenuScreen, {
  FoodDetailsScreen,
  SavedScreen,
} from './MenuScreen';
import GalleryScreen from './GalleryScreen';
import BlogScreen from './BlogScreen';
import FAQScreen from './FAQScreen';
import ContactAboutScreen from './ContactAboutScreen';
import ReservationScreen from './ReservationScreen';
import ProfileScreen from './ProfileScreen';
import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
} from './api/authApi';
import { fetchMenuItems } from './api/menuApi';
import {
  fetchFavorites,
  addFavorite,
  removeFavorite,
} from './api/favoritesApi';
import {
  fetchReservations,
  createReservation as createBackendReservation,
  cancelReservationApi,
  normalizeReservation,
} from './api/reservationApi';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TextInput,
  Pressable,
  SafeAreaView,
} from 'react-native';

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
};

const AUTH_TOKEN_KEY = 'crave-auth-token';

const categories = ['All', 'Pasta', 'Pizza', 'Desserts', 'Mains'];
const navTabs = [
  { label: 'Home', icon: '⌂' },
  { label: 'Menu', icon: '▤' },
  { label: 'Booking', icon: '▣' },
  { label: 'Saved', icon: '♡' },
  { label: 'Profile', icon: '◉' },
];
export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Home');
  const [showGallery, setShowGallery] = useState(false);
  const [showBlog, setShowBlog] = useState(false);
  const [showFaq, setShowFaq] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const [detailsOrigin, setDetailsOrigin] = useState('Home');
  const [favouriteIds, setFavouriteIds] = useState([]);
  const [favouritesLoaded, setFavouritesLoaded] = useState(false);
  const [reservations, setReservations] = useState([]);
  const [reservationsLoaded, setReservationsLoaded] = useState(false);
  const [accountReservations, setAccountReservations] = useState([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [reservationsError, setReservationsError] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState('');
  const [authToken, setAuthToken] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [favoritesError, setFavoritesError] = useState('');

  useEffect(() => {
    const loadFavourites = async () => {
      try {
        const savedIds = await AsyncStorage.getItem('crave-favourite-dish-ids');
        setFavouriteIds(savedIds ? JSON.parse(savedIds) : []);
      } catch {
        setFavouriteIds([]);
      } finally {
        setFavouritesLoaded(true);
      }
    };

    loadFavourites();
  }, []);

  useEffect(() => {
    if (!favouritesLoaded || authToken) return;

    AsyncStorage.setItem(
      'crave-favourite-dish-ids',
      JSON.stringify(favouriteIds)
    ).catch(() => {});
  }, [favouriteIds, favouritesLoaded, authToken]);

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const savedReservations = await AsyncStorage.getItem('crave-reservations');
        setReservations(savedReservations ? JSON.parse(savedReservations) : []);
      } catch {
        setReservations([]);
      } finally {
        setReservationsLoaded(true);
      }
    };

    loadReservations();
  }, []);

  useEffect(() => {
    if (!reservationsLoaded) return;

    AsyncStorage.setItem(
      'crave-reservations',
      JSON.stringify(reservations)
    ).catch(() => {});
  }, [reservations, reservationsLoaded]);

  const loadMenu = async () => {
    setMenuLoading(true);
    setMenuError('');

    try {
      const dishes = await fetchMenuItems();
      setMenuItems(dishes);
    } catch (error) {
      setMenuItems([]);
      setMenuError(error.message || 'Unable to load menu');
    } finally {
      setMenuLoading(false);
    }
  };

  useEffect(() => {
    const loadInitialMenu = async () => {
      try {
        const dishes = await fetchMenuItems();
        setMenuItems(dishes);
      } catch (error) {
        setMenuItems([]);
        setMenuError(error.message || 'Unable to load menu');
      } finally {
        setMenuLoading(false);
      }
    };

    loadInitialMenu();
  }, []);

  const filteredDishes = menuItems.filter((dish) => {
    const matchesFeatured = dish.isFeatured && dish.isAvailable;

    const matchesCategory =
      selectedCategory === 'All' || dish.type === selectedCategory;

    const matchesSearch = dish.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFeatured && matchesCategory && matchesSearch;
  });

  const openDishDetails = (dish, origin) => {
    setShowGallery(false);
    setShowBlog(false);
    setShowFaq(false);
    setShowContact(false);
    setDetailsOrigin(origin);
    setSelectedDish(dish);
  };

  const closeDishDetails = () => {
    setActiveTab(detailsOrigin);
    setSelectedDish(null);
  };

  const toggleFavourite = async (dishId) => {
    const isFavourite = favouriteIds.includes(dishId);

    setFavouriteIds((currentIds) =>
      isFavourite
        ? currentIds.filter((id) => id !== dishId)
        : [...currentIds, dishId]
    );

    if (!authToken) return;

    setFavoritesError('');
    try {
      if (isFavourite) {
        await removeFavorite(authToken, dishId);
      } else {
        await addFavorite(authToken, dishId);
      }
    } catch (error) {
      setFavouriteIds((currentIds) =>
        isFavourite
          ? [...currentIds, dishId]
          : currentIds.filter((id) => id !== dishId)
      );

      if (error.status === 401) {
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});
        setAuthToken(null);
        setAuthUser(null);
      }
      setFavoritesError(error.message || 'Unable to update favorites');
    }
  };

  const createReservation = async (reservation) => {
    if (!authToken) {
      setReservations((currentReservations) => [reservation, ...currentReservations]);
      return reservation;
    }

    setReservationsError('');
    const payload = await createBackendReservation(authToken, {
      date: reservation.date,
      time: reservation.time,
      guests: reservation.guests,
      specialRequest: reservation.request || '',
    });

    const created = normalizeReservation(payload.data);
    setAccountReservations((currentReservations) => [created, ...currentReservations]);
    return created;
  };

  const cancelReservation = async (reservationId) => {
    const accountReservation = accountReservations.find(
      (reservation) => reservation.id === reservationId
    );

    if (authToken && accountReservation) {
      setReservationsError('');
      try {
        const payload = await cancelReservationApi(authToken, reservationId);
        const cancelled = normalizeReservation(payload.data);
        setAccountReservations((currentReservations) =>
          currentReservations.map((reservation) =>
            reservation.id === reservationId ? cancelled : reservation
          )
        );
        return;
      } catch (error) {
        if (error.status === 401) {
          await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});
          setAuthToken(null);
          setAuthUser(null);
        }
        setReservationsError(error.message || 'Unable to cancel reservation');
        throw error;
      }
    }

    setReservations((currentReservations) =>
      currentReservations.map((reservation) =>
        reservation.id === reservationId
          ? { ...reservation, status: 'Cancelled' }
          : reservation
      )
    );
  };

  const reloadReservations = async () => {
    if (!authToken) {
      setReservationsError('');
      return;
    }

    setReservationsLoading(true);
    setReservationsError('');
    try {
      const payload = await fetchReservations(authToken);
      setAccountReservations(payload.data.map(normalizeReservation));
    } catch (error) {
      if (error.status === 401) {
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});
        setAuthToken(null);
        setAuthUser(null);
      }
      setReservationsError(error.message || 'Unable to load reservations');
    } finally {
      setReservationsLoading(false);
    }
  };

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
        if (!token) {
          setAuthLoading(false);
          return;
        }

        const payload = await getCustomerProfile(token);
        setAuthToken(token);
        setAuthUser(payload.user);
      } catch (error) {
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});
        setAuthToken(null);
        setAuthUser(null);
        if (error.status === 401) {
          setAuthError('Your session has expired. Please log in again.');
        }
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  const completeAuthentication = async (payload) => {
    await SecureStore.setItemAsync(AUTH_TOKEN_KEY, payload.token);
    setAuthToken(payload.token);
    setAuthUser(payload.user);
    setAuthError('');
  };

  const handleLogin = async (details) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const payload = await loginCustomer(details);
      await completeAuthentication(payload);
    } catch (error) {
      setAuthError(error.message || 'Unable to login');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignup = async (details) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const payload = await registerCustomer(details);
      await completeAuthentication(payload);
    } catch (error) {
      setAuthError(error.message || 'Unable to create account');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateProfile = async (details) => {
    if (!authToken) return false;

    setAuthLoading(true);
    setAuthError('');
    try {
      const payload = await updateCustomerProfile(authToken, details);
      setAuthUser(payload.user);
      return true;
    } catch (error) {
      if (error.status === 401) {
        await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});
        setAuthToken(null);
        setAuthUser(null);
      }
      setAuthError(error.message || 'Unable to update profile');
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});

    try {
      const guestJson = await AsyncStorage.getItem('crave-favourite-dish-ids');
      setFavouriteIds(guestJson ? JSON.parse(guestJson) : []);
    } catch {
      setFavouriteIds([]);
    }

    setAuthToken(null);
    setAuthUser(null);
    setAccountReservations([]);
    setReservationsError('');
    setFavoritesError('');
  };

  useEffect(() => {
    if (!authToken || !favouritesLoaded) return;

    const loadAccountFavorites = async () => {
      setFavoritesLoading(true);
      setFavoritesError('');

      try {
        const localJson = await AsyncStorage.getItem('crave-favourite-dish-ids');
        const guestIds = localJson ? JSON.parse(localJson) : [];
        const accountPayload = await fetchFavorites(authToken);
        const accountIds = accountPayload.data.map((dish) => dish._id);

        const mergedIds = [...new Set([...accountIds, ...guestIds])];
        for (const menuItemId of guestIds) {
          if (!accountIds.includes(menuItemId)) {
            await addFavorite(authToken, menuItemId).catch(() => {});
          }
        }

        setFavouriteIds(mergedIds);
      } catch (error) {
        if (error.status === 401) {
          await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY).catch(() => {});
          setAuthToken(null);
          setAuthUser(null);
        }
        setFavoritesError(error.message || 'Unable to load favorites');
      } finally {
        setFavoritesLoading(false);
      }
    };

    loadAccountFavorites();
  }, [authToken, favouritesLoaded]);

  const reloadFavorites = async () => {
    if (!authToken) {
      try {
        const guestJson = await AsyncStorage.getItem('crave-favourite-dish-ids');
        setFavouriteIds(guestJson ? JSON.parse(guestJson) : []);
        setFavoritesError('');
      } catch {
        setFavoritesError('Unable to load saved dishes');
      }
      return;
    }

    setFavoritesLoading(true);
    setFavoritesError('');
    try {
      const payload = await fetchFavorites(authToken);
      setFavouriteIds(payload.data.map((dish) => dish._id));
    } catch (error) {
      setFavoritesError(error.message || 'Unable to load favorites');
    } finally {
      setFavoritesLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {selectedDish ? (
        <FoodDetailsScreen
          dish={selectedDish}
          isFavourite={favouriteIds.includes(selectedDish.id)}
          onToggleFavourite={() => toggleFavourite(selectedDish.id)}
          onBack={closeDishDetails}
          customer={authUser}
          authToken={authToken}
          onRequireLogin={() => {
            closeDishDetails();
            setActiveTab('Profile');
          }}
          onDishRatingUpdated={(newRating) => {
            const formatted = String(newRating);
            setSelectedDish((prev) => (prev ? { ...prev, rating: formatted } : prev));
            setMenuItems((prevItems) =>
              prevItems.map((item) =>
                item.id === selectedDish.id ? { ...item, rating: formatted } : item
              )
            );
          }}
        />
      ) : showGallery ? (
        <GalleryScreen onBack={() => setShowGallery(false)} />
      ) : showBlog ? (
        <BlogScreen onBack={() => setShowBlog(false)} />
      ) : showFaq ? (
        <FAQScreen onBack={() => setShowFaq(false)} />
      ) : showContact ? (
        <ContactAboutScreen onBack={() => setShowContact(false)} />
      ) : activeTab === 'Home' ? (
      <ScrollView
       style={styles.homeScreen}
       showsVerticalScrollIndicator={false}
       contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              CRAVE<Text style={styles.logoDot}>.</Text>
            </Text>
            <Text style={styles.tagline}>GOOD FOOD. GOOD MOOD.</Text>
          </View>

          <View style={styles.headerRightActions}>
            <Pressable
              style={styles.galleryHeaderButton}
              onPress={() => setShowGallery(true)}
              hitSlop={6}
            >
              <Text style={styles.galleryHeaderIcon}>◫</Text>
              <Text style={styles.galleryHeaderText}>Gallery</Text>
            </Pressable>

            <Pressable style={styles.locationButton}>
              <Text style={styles.locationIcon}>⌖</Text>
              <Text style={styles.locationText}>Pune</Text>
            </Pressable>
          </View>
        </View>

        {/* Welcome section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.eyebrow}>YOUR TABLE IS WAITING</Text>
          <Text style={styles.heading}>
            Good food,{"\n"}
            <Text style={styles.headingAccent}>great moments.</Text>
          </Text>
          <Text style={styles.description}>
            Discover flavours worth coming back for.
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            placeholder="Search dishes, flavours..."
            placeholderTextColor="#8D8980"
             value={search}
             onChangeText={setSearch}
            style={styles.searchInput}
          />
          <Text style={styles.filterIcon}>☷</Text>
        </View>

        {/* Hero banner */}
        <View style={styles.hero}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b6?w=1200',
            }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroLabel}>THE CRAVE EXPERIENCE</Text>
            <Text style={styles.heroTitle}>
              Made with love.{"\n"}Served with flavour.
            </Text>
            <Pressable
              style={styles.heroButton}
              onPress={() => setActiveTab('Menu')}
            >
              <Text style={styles.heroButtonText}>EXPLORE MENU  →</Text>
            </Pressable>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore menu</Text>
          <Text style={styles.seeAll}>View all →</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {categories.map((category) => (
           <Pressable
           key={category}
           onPress={() => setSelectedCategory(category)}
           style={[
           styles.categoryButton,
           selectedCategory === category && styles.activeCategory,
          ]}
          >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category && styles.activeCategoryText,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Featured dishes */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Made to be craved.</Text>
            <Text style={styles.sectionSubtitle}>
              A few favourites from our kitchen
            </Text>
          </View>
          <Text style={styles.seeAll}>See all →</Text>
        </View>

        <View style={styles.dishList}>
          {menuLoading ? (
            <Text style={styles.menuStatusText}>Loading featured dishes...</Text>
          ) : menuError ? (
            <View style={styles.menuStatusBox}>
              <Text style={styles.menuStatusText}>{menuError}</Text>
              <Pressable style={styles.retryButton} onPress={loadMenu}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : filteredDishes.length === 0 ? (
            <Text style={styles.menuStatusText}>No featured dishes available.</Text>
          ) : (
          filteredDishes.map((dish) => (
            <View key={dish.id} style={styles.dishCard}>
              <Pressable
                style={styles.dishCardContent}
                onPress={() => openDishDetails(dish, 'Home')}
              >
                <Image source={{ uri: dish.image }} style={styles.dishImage} />

                <View style={styles.dishInfo}>
                  <Text style={styles.dishCategory}>{dish.category}</Text>
                  <Text style={styles.dishName}>{dish.name}</Text>

                  <View style={styles.dishBottom}>
                    <Text style={styles.dishPrice}>{dish.price}</Text>
                    <Text style={styles.dishRating}>★ {dish.rating}</Text>
                  </View>
                </View>
              </Pressable>

              <Pressable
                style={styles.addButton}
                onPress={() => toggleFavourite(dish.id)}
                hitSlop={6}
              >
                <Text style={styles.addButtonText}>
                  {favouriteIds.includes(dish.id) ? '♥' : '♡'}
                </Text>
              </Pressable>
            </View>
          ))
          )}
        </View>

        {/* Gallery Showcase Card on Home */}
        <View style={styles.galleryBanner}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000' }}
            style={styles.galleryBannerImage}
          />
          <View style={styles.galleryBannerOverlay}>
            <View>
              <Text style={styles.galleryBannerLabel}>ATMOSPHERE & MOMENTS</Text>
              <Text style={styles.galleryBannerTitle}>Our Restaurant Gallery</Text>
              <Text style={styles.galleryBannerSubtitle}>
                Discover the warmth of our dining hall, live kitchen artistry and special celebrations.
              </Text>
            </View>
            <Pressable
              style={styles.galleryBannerButton}
              onPress={() => setShowGallery(true)}
            >
              <Text style={styles.galleryBannerButtonText}>VIEW GALLERY  →</Text>
            </Pressable>
          </View>
        </View>

        {/* Blog / Updates Banner on Home */}
        <View style={styles.galleryBanner}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=1000' }}
            style={styles.galleryBannerImage}
          />
          <View style={styles.galleryBannerOverlay}>
            <View>
              <Text style={styles.galleryBannerLabel}>NEWS & UPDATES</Text>
              <Text style={styles.galleryBannerTitle}>Blog & Stories</Text>
              <Text style={styles.galleryBannerSubtitle}>
                New dishes, seasonal events, chef stories and everything happening at CRAVE.
              </Text>
            </View>
            <Pressable
              style={styles.galleryBannerButton}
              onPress={() => setShowBlog(true)}
            >
              <Text style={styles.galleryBannerButtonText}>READ UPDATES  →</Text>
            </Pressable>
          </View>
        </View>

        {/* FAQ Banner on Home */}
        <View style={styles.galleryBanner}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?w=1000' }}
            style={styles.galleryBannerImage}
          />
          <View style={styles.galleryBannerOverlay}>
            <View>
              <Text style={styles.galleryBannerLabel}>HELP & INFORMATION</Text>
              <Text style={styles.galleryBannerTitle}>FAQs</Text>
              <Text style={styles.galleryBannerSubtitle}>
                Reservations, menu, dietary needs, opening hours and more — answered.
              </Text>
            </View>
            <Pressable
              style={styles.galleryBannerButton}
              onPress={() => setShowFaq(true)}
            >
              <Text style={styles.galleryBannerButtonText}>VIEW FAQS  →</Text>
            </Pressable>
          </View>
        </View>

        {/* Contact / About Banner on Home */}
        <View style={styles.galleryBanner}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1000' }}
            style={styles.galleryBannerImage}
          />
          <View style={styles.galleryBannerOverlay}>
            <View>
              <Text style={styles.galleryBannerLabel}>OUR STORY & CONTACT</Text>
              <Text style={styles.galleryBannerTitle}>About CRAVE</Text>
              <Text style={styles.galleryBannerSubtitle}>
                Who we are, where to find us, and how to get in touch.
              </Text>
            </View>
            <Pressable
              style={styles.galleryBannerButton}
              onPress={() => setShowContact(true)}
            >
              <Text style={styles.galleryBannerButtonText}>LEARN MORE  →</Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>CRAVE.</Text>
          <Text style={styles.footerText}>
            Good food. Good mood. Always.
          </Text>
        </View>
      </ScrollView>
) : activeTab === 'Menu' ? (
  <MenuScreen
    dishes={menuItems}
    isLoading={menuLoading}
    errorMessage={menuError}
    onRetry={loadMenu}
    onSelectDish={(dish) => openDishDetails(dish, 'Menu')}
    favouriteIds={favouriteIds}
    onToggleFavourite={toggleFavourite}
  />
) : activeTab === 'Saved' ? (
  <SavedScreen
    dishes={menuItems}
    isLoading={favoritesLoading}
    errorMessage={favoritesError}
    onRetry={reloadFavorites}
    favouriteIds={favouriteIds}
    onToggleFavourite={toggleFavourite}
    onSelectDish={(dish) => openDishDetails(dish, 'Saved')}
  />
) : activeTab === 'Booking' ? (
  <ReservationScreen
    reservations={authToken ? [...accountReservations, ...reservations] : reservations}
    isAuthenticated={Boolean(authToken)}
    customer={authUser}
    isLoading={reservationsLoading}
    errorMessage={reservationsError}
    onRetry={reloadReservations}
    onCreateReservation={createReservation}
    onCancelReservation={cancelReservation}
    onReturnHome={() => setActiveTab('Home')}
  />
) : activeTab === 'Profile' ? (
  <ProfileScreen
    key={authUser?.id || 'guest'}
    user={authUser}
    authLoading={authLoading}
    authError={authError}
    onLogin={handleLogin}
    onSignup={handleSignup}
    onUpdateProfile={handleUpdateProfile}
    onLogout={handleLogout}
    onClearAuthError={() => setAuthError('')}
  />
) : (
  <View style={styles.placeholderScreen}>
    <Text style={styles.placeholderTitle}>{activeTab}</Text>
    <Text style={styles.placeholderText}>Coming soon</Text>
  </View>
)}

{/* Bottom navigation */}
      {!selectedDish && !showGallery && !showBlog && !showFaq && !showContact && (
      <View style={styles.bottomNav}>
        {navTabs.map((tab) => (
          <Pressable
            key={tab.label}
            style={styles.navItem}
            hitSlop={6}
            onPress={() => {
              setShowGallery(false);
              setShowBlog(false);
              setShowFaq(false);
              setShowContact(false);
              setActiveTab(tab.label);
            }}
          >
            <Text style={activeTab === tab.label ? styles.navIconActive : styles.navIcon}>
              {tab.icon}
            </Text>
            <Text style={activeTab === tab.label ? styles.navTextActive : styles.navText}>
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  homeScreen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 35,
  },
  logo: {
    color: COLORS.cream,
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 2,
  },
  logoDot: {
    color: COLORS.amber,
  },
  tagline: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 3,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  galleryHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#383733',
  },
  galleryHeaderIcon: {
    color: COLORS.amber,
    fontSize: 14,
    marginRight: 5,
  },
  galleryHeaderText: {
    color: COLORS.cream,
    fontSize: 12,
    fontWeight: '700',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  locationIcon: {
    color: COLORS.amber,
    fontSize: 19,
    marginRight: 6,
  },
  locationText: {
    color: COLORS.cream,
    fontSize: 13,
  },
  galleryBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
    marginTop: 26,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#383733',
    position: 'relative',
    height: 200,
  },
  galleryBannerImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  galleryBannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(24, 24, 23, 0.78)',
    padding: 18,
    justifyContent: 'space-between',
  },
  galleryBannerLabel: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  galleryBannerTitle: {
    color: COLORS.cream,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 3,
  },
  galleryBannerSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },
  galleryBannerButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amber,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginTop: 10,
  },
  galleryBannerButtonText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  welcomeSection: {
    marginBottom: 22,
  },
  eyebrow: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
  },
  heading: {
    color: COLORS.cream,
    fontSize: 36,
    lineHeight: 43,
    fontWeight: '800',
  },
  headingAccent: {
    color: COLORS.amber,
  },
  description: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 10,
  },
  searchBox: {
    height: 52,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 25,
  },
  searchIcon: {
    color: COLORS.muted,
    fontSize: 27,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.cream,
    fontSize: 13,
  },
  filterIcon: {
    color: COLORS.amber,
    fontSize: 23,
  },
  hero: {
    height: 205,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 30,
    backgroundColor: COLORS.card,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  heroOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.48)',
  },
  heroLabel: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 30,
    marginTop: 10,
    marginBottom: 16,
  },
  heroButton: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.amber,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  heroButtonText: {
    color: COLORS.background,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  seeAll: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: '600',
  },
  categoryList: {
    paddingBottom: 30,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: '#45443F',
    paddingVertical: 10,
    paddingHorizontal: 17,
    borderRadius: 22,
    marginRight: 9,
  },
  activeCategory: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  categoryText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  activeCategoryText: {
    color: COLORS.background,
    fontWeight: '700',
  },
  dishList: {
    marginTop: 2,
  },
  dishCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 13,
    padding: 10,
    marginBottom: 12,
  },
  dishCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dishImage: {
    width: 91,
    height: 91,
    borderRadius: 10,
  },
  dishInfo: {
    flex: 1,
    marginLeft: 13,
  },
  dishCategory: {
    color: COLORS.amber,
    fontSize: 10,
    marginBottom: 6,
  },
  dishName: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '700',
  },
  dishBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  dishPrice: {
    color: COLORS.cream,
    fontSize: 13,
    fontWeight: '700',
  },
  dishRating: {
    color: COLORS.amber,
    fontSize: 11,
    marginRight: 8,
  },
  addButton: {
    width: 29,
    height: 29,
    borderRadius: 8,
    backgroundColor: COLORS.amber,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
  addButtonText: {
    color: COLORS.background,
    fontSize: 21,
    fontWeight: '600',
    lineHeight: 25,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  footerLogo: {
    color: COLORS.amber,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 3,
  },
  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#20201E',
    borderTopWidth: 1,
    borderTopColor: '#33322E',
    paddingTop: 12,
    paddingBottom: 8,
    position: 'relative',
    zIndex: 20,
    elevation: 20,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 55,
    paddingVertical: 4,
  },
  navIcon: {
    color: COLORS.muted,
    fontSize: 21,
  },
  navIconActive: {
    color: COLORS.amber,
    fontSize: 23,
  },
  navText: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  navTextActive: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  placeholderScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  placeholderTitle: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '800',
  },
  placeholderText: {
    color: COLORS.amber,
    fontSize: 14,
    marginTop: 8,
  },
  menuStatusBox: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  menuStatusText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.amber,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 12,
  },
  retryButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },
});
