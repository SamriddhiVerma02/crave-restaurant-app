import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
  Modal,
  Dimensions,
  ActivityIndicator,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const COLUMN_WIDTH = (SCREEN_WIDTH - 20 * 2 - 12) / 2;

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
  border: '#33322E',
  borderLight: '#45443F',
};

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Creamy Truffle Pasta',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1000',
    description: 'Handcrafted pasta tossed in rich Parmesan cream and infused with aromatic truffle essence.',
  },
  {
    id: 'gal-2',
    title: 'Warm Main Dining Hall',
    category: 'Ambience',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200',
    description: 'Intimate timber booths, soft illumination, and an inviting atmosphere designed for conversation.',
  },
  {
    id: 'gal-3',
    title: 'Wood-Fired Margherita',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=1000',
    description: 'Crisp thin crust topped with San Marzano tomatoes, fresh mozzarella, and aromatic basil.',
  },
  {
    id: 'gal-4',
    title: 'Grand Celebration Banquets',
    category: 'Events',
    imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200',
    description: 'Tailored table styling for birthdays, anniversaries, and celebratory gatherings.',
  },
  {
    id: 'gal-5',
    title: 'Velvet Chocolate Fondant',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1000',
    description: 'Decadent dark chocolate dessert with a warm molten centre and delicate finish.',
  },
  {
    id: 'gal-6',
    title: 'Evening Dining Setting',
    category: 'Ambience',
    imageUrl: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1200',
    description: 'Ambient low lighting and bespoke table layouts for relaxed evening experiences.',
  },
  {
    id: 'gal-7',
    title: 'Toast & Special Moments',
    category: 'Events',
    imageUrl: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200',
    description: 'Unforgettable evenings of laughter, shared platters, and heartfelt celebrations.',
  },
  {
    id: 'gal-8',
    title: 'Smoky Paneer Pizza',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1000',
    description: 'Charred cottage cheese cubes with bell peppers and roasted spices over melted cheese.',
  },
  {
    id: 'gal-9',
    title: 'The Corner Nook',
    category: 'Ambience',
    imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200',
    description: 'Quiet corner seating surrounded by curated greenery and warm pendant lamps.',
  },
  {
    id: 'gal-10',
    title: 'Herb-Infused Grilled Mains',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=1000',
    description: 'Tender grilled fillet basted with fresh rosemary, thyme, and virgin olive oil.',
  },
  {
    id: 'gal-11',
    title: 'Gatherings with Loved Ones',
    category: 'Events',
    imageUrl: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=1200',
    description: 'Communal dining and family feasts curated to bring people together.',
  },
  {
    id: 'gal-12',
    title: 'The Artisan Bar & Lounge',
    category: 'Ambience',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200',
    description: 'Handcrafted cocktails, premium mocktails, and a lively bar lounge counter.',
  },
  {
    id: 'gal-13',
    title: 'Chef Special Culinary Platter',
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000',
    description: 'Fresh farm ingredients, house dressings, and vibrant seasonal accompaniments.',
  },
  {
    id: 'gal-14',
    title: 'Behind the Scenes with Chef',
    category: 'Events',
    imageUrl: 'https://images.unsplash.com/photo-1578474846511-04ba529f0b88?w=1200',
    description: 'Witness our culinary team carefully plating each creation with passion and precision.',
  },
];

const CATEGORIES = ['All', 'Food', 'Ambience', 'Events'];

function GalleryCard({ item, onPress }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress(item)}
      android_ripple={{ color: 'rgba(244, 162, 89, 0.15)' }}
    >
      <View style={styles.imageWrap}>
        {loading && (
          <View style={styles.imageLoader}>
            <ActivityIndicator size="small" color={COLORS.amber} />
          </View>
        )}

        {error ? (
          <View style={styles.imageError}>
            <Text style={styles.imageErrorIcon}>⚠</Text>
            <Text style={styles.imageErrorText}>Image unavailable</Text>
          </View>
        ) : (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(true);
            }}
          />
        )}

        <View style={styles.imageGradientOverlay} />

        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{item.category}</Text>
        </View>
      </View>

      <View style={styles.cardInfo}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
      </View>
    </Pressable>
  );
}

export default function GalleryScreen({ onBack }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeModalItem, setActiveModalItem] = useState(null);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const activeIndex = useMemo(() => {
    if (!activeModalItem) return -1;
    return filteredItems.findIndex((item) => item.id === activeModalItem.id);
  }, [activeModalItem, filteredItems]);

  const handleNext = () => {
    if (activeIndex >= 0 && activeIndex < filteredItems.length - 1) {
      setActiveModalItem(filteredItems[activeIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveModalItem(filteredItems[activeIndex - 1]);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={onBack}
          hitSlop={10}
        >
          <Text style={styles.backButtonIcon}>‹</Text>
          <Text style={styles.backButtonText}>Home</Text>
        </Pressable>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.logo}>
            CRAVE<Text style={styles.logoDot}>.</Text>
          </Text>
          <Text style={styles.subtitle}>RESTAURANT GALLERY</Text>
        </View>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Intro Banner */}
        <View style={styles.introBanner}>
          <Text style={styles.introEyebrow}>THE CRAVE ATMOSPHERE</Text>
          <Text style={styles.introTitle}>A Glimpse Into Our World</Text>
          <Text style={styles.introText}>
            Explore the culinary craftsmanship, cozy ambience and memorable celebrations that define the CRAVE dining experience.
          </Text>
        </View>

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? GALLERY_ITEMS.length
                : GALLERY_ITEMS.filter((item) => item.category === cat).length;
            const isSelected = selectedCategory === cat;

            return (
              <Pressable
                key={cat}
                style={[
                  styles.filterTab,
                  isSelected && styles.filterTabActive,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    isSelected && styles.filterTabTextActive,
                  ]}
                >
                  {cat}
                </Text>
                <View
                  style={[
                    styles.filterBadge,
                    isSelected && styles.filterBadgeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterBadgeText,
                      isSelected && styles.filterBadgeTextActive,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Image Grid */}
        <View style={styles.grid}>
          {filteredItems.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              onPress={(selected) => setActiveModalItem(selected)}
            />
          ))}
        </View>
      </ScrollView>

      {/* Lightbox Modal */}
      <Modal
        visible={Boolean(activeModalItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModalItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalBadge}>
                <Text style={styles.modalBadgeText}>{activeModalItem?.category}</Text>
              </View>

              <Pressable
                style={styles.modalCloseButton}
                onPress={() => setActiveModalItem(null)}
                hitSlop={12}
              >
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>

            {/* Modal Image */}
            <View style={styles.modalImageContainer}>
              {activeModalItem && (
                <Image
                  source={{ uri: activeModalItem.imageUrl }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              )}
            </View>

            {/* Modal Details & Navigation */}
            <View style={styles.modalDetails}>
              <Text style={styles.modalTitle}>{activeModalItem?.title}</Text>
              <Text style={styles.modalDescription}>
                {activeModalItem?.description}
              </Text>

              <View style={styles.modalNavRow}>
                <Pressable
                  style={[
                    styles.modalNavButton,
                    activeIndex <= 0 && styles.modalNavButtonDisabled,
                  ]}
                  onPress={handlePrev}
                  disabled={activeIndex <= 0}
                >
                  <Text
                    style={[
                      styles.modalNavText,
                      activeIndex <= 0 && styles.modalNavTextDisabled,
                    ]}
                  >
                    ‹ Previous
                  </Text>
                </Pressable>

                <Text style={styles.modalCounter}>
                  {activeIndex + 1} of {filteredItems.length}
                </Text>

                <Pressable
                  style={[
                    styles.modalNavButton,
                    activeIndex >= filteredItems.length - 1 && styles.modalNavButtonDisabled,
                  ]}
                  onPress={handleNext}
                  disabled={activeIndex >= filteredItems.length - 1}
                >
                  <Text
                    style={[
                      styles.modalNavText,
                      activeIndex >= filteredItems.length - 1 && styles.modalNavTextDisabled,
                    ]}
                  >
                    Next ›
                  </Text>
                </Pressable>
              </View>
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
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 8,
  },
  backButtonIcon: {
    color: COLORS.amber,
    fontSize: 24,
    marginRight: 4,
    fontWeight: '300',
  },
  backButtonText: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitleWrap: {
    alignItems: 'center',
  },
  logo: {
    color: COLORS.cream,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
  },
  logoDot: {
    color: COLORS.amber,
  },
  subtitle: {
    color: COLORS.amber,
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 2,
    fontWeight: '700',
  },
  headerPlaceholder: {
    width: 60,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 70,
  },
  introBanner: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  introEyebrow: {
    color: COLORS.amber,
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  introTitle: {
    color: COLORS.cream,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  introText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  filterScroll: {
    flexDirection: 'row',
    marginBottom: 18,
    gap: 8,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTabActive: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  filterTabText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  filterTabTextActive: {
    color: COLORS.background,
    fontWeight: '700',
  },
  filterBadge: {
    backgroundColor: '#353430',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 6,
  },
  filterBadgeActive: {
    backgroundColor: 'rgba(24, 24, 23, 0.25)',
  },
  filterBadgeText: {
    color: COLORS.cream,
    fontSize: 11,
    fontWeight: '700',
  },
  filterBadgeTextActive: {
    color: COLORS.background,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: COLUMN_WIDTH,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    height: 140,
    backgroundColor: '#1E1E1C',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageGradientOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  imageLoader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E1E1C',
  },
  imageError: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#262420',
    padding: 8,
  },
  imageErrorIcon: {
    color: COLORS.amber,
    fontSize: 20,
    marginBottom: 4,
  },
  imageErrorText: {
    color: COLORS.muted,
    fontSize: 10,
    textAlign: 'center',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(24, 24, 23, 0.85)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderWidth: 0.5,
    borderColor: '#45443F',
  },
  categoryBadgeText: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cardInfo: {
    padding: 10,
  },
  cardTitle: {
    color: COLORS.cream,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 9, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalBadge: {
    backgroundColor: '#353430',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  modalBadgeText: {
    color: COLORS.amber,
    fontSize: 11,
    fontWeight: '700',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#33322E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseText: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '700',
  },
  modalImageContainer: {
    width: '100%',
    height: 250,
    backgroundColor: '#181817',
  },
  modalImage: {
    width: '100%',
    height: '100%',
  },
  modalDetails: {
    padding: 16,
  },
  modalTitle: {
    color: COLORS.cream,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalDescription: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  modalNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  modalNavButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#33322E',
  },
  modalNavButtonDisabled: {
    opacity: 0.35,
  },
  modalNavText: {
    color: COLORS.cream,
    fontSize: 12,
    fontWeight: '600',
  },
  modalNavTextDisabled: {
    color: COLORS.muted,
  },
  modalCounter: {
    color: COLORS.muted,
    fontSize: 11,
  },
});
