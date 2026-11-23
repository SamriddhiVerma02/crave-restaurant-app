import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
} from 'react-native';

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
  border: '#33322E',
  borderLight: '#45443F',
};

export const BLOG_POSTS = [
  {
    id: 'blog-1',
    title: 'Introducing Our New Truffle Season Menu',
    shortDesc:
      'Celebrate the arrival of black truffle season with our limited-time chef\'s selection — rich, earthy, and unforgettable.',
    category: 'New Dishes',
    date: 'Nov 18, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1000',
    content:
      'Every November, the kitchen at CRAVE welcomes the arrival of the season\'s finest black truffles — and this year is no exception.\n\nOur executive chef has crafted a limited-edition truffle menu featuring five new dishes, each designed to let the complex, earthy aroma of freshly shaved truffles take centre stage. From our silky Truffle Cream Linguine to the indulgent Wagyu Beef with Truffle Butter, every bite is a celebration of the season.\n\nThe truffle dishes will be available from 20th November through to the 15th of December, or while stocks last. We source our truffles directly from a small family farm in Périgord, France, ensuring the highest quality and freshness.\n\nBook your table early — truffle season at CRAVE is always a sellout.',
  },
  {
    id: 'blog-2',
    title: 'CRAVE Festive Dinner: Reserve Your Table Now',
    shortDesc:
      'Our much-anticipated festive dining experience returns. Limited seats available — book yours before they\'re gone.',
    category: 'Events',
    date: 'Nov 15, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200',
    content:
      'The festive season is around the corner, and CRAVE is pulling out all the stops to make your celebration truly memorable.\n\nThis year\'s Festive Dinner runs every weekend from the 1st to the 24th of December. Each evening will feature a specially curated six-course menu, live acoustic music, and a complimentary dessert platter for tables of four or more.\n\nOur private dining room has also been beautifully decorated for the occasion, making it perfect for corporate gatherings, anniversary dinners, or intimate family celebrations.\n\nSeating is strictly limited to 48 guests per evening. We expect all dates to fill quickly, as they did last year. To secure your preferred date, use the Booking tab or call us directly at the restaurant.\n\nWe look forward to sharing the magic of the festive season with you.',
  },
  {
    id: 'blog-3',
    title: 'Behind the Kitchen: Wood-Fired Pizza Fridays',
    shortDesc:
      'Every Friday evening, our pizza chef fires up the stone oven for a rotating cast of artisan pizzas you won\'t find on the regular menu.',
    category: 'Food Updates',
    date: 'Nov 10, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=1000',
    content:
      'Pizza Fridays started as an experiment — a chance for our kitchen team to push creative boundaries without the constraints of the fixed menu. What began as a staff favourite quickly became one of our most requested specials.\n\nEvery Friday from 6 PM onwards, our artisan pizza chef fires up the heritage wood-burning stone oven to 450°C. The rotating selection changes weekly and has included creations like Smoked Duck & Fig, Burrata with Heirloom Tomato, and the customer favourite: Truffle & Wild Mushroom with garlic oil and aged Parmigiano-Reggiano.\n\nThe menu is never announced in advance — half the fun is discovering the week\'s selection on the night. Tables that have pre-booked get first pick of the evening\'s specials before they sell out.\n\nFriday pizzas are available as an add-on to your main reservation, or as a standalone walk-in if capacity allows. Come hungry.',
  },
  {
    id: 'blog-4',
    title: 'We\'ve Expanded: Our New Private Dining Room',
    shortDesc:
      'CRAVE now offers an intimate private dining space for up to 20 guests — perfect for corporate events, celebrations, and exclusive dinners.',
    category: 'Announcement',
    date: 'Nov 5, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200',
    content:
      'We\'re thrilled to announce the opening of CRAVE\'s dedicated private dining room — an elegantly appointed space designed for guests who want an exclusive, fully tailored dining experience.\n\nSeating up to 20 guests, the room features custom timber furnishings, warm ambient lighting, a curated art wall, and its own private service team. Guests may choose from a fixed menu, a bespoke tasting menu designed in consultation with our chef, or a selection from the main à la carte menu.\n\nThe room is available for bookings from Monday through Sunday, from noon until closing. It is ideal for:\n\n• Corporate client dinners and team celebrations\n• Anniversary and birthday milestones\n• Engagement and wedding rehearsal dinners\n• Intimate family gatherings\n\nThe private room can also accommodate dietary requirements and themed décor arrangements with advance notice. To enquire or make a booking, tap the Booking tab or reach out to us directly.',
  },
  {
    id: 'blog-5',
    title: 'Chocolate Fondant Is Back on the Menu',
    shortDesc:
      'By popular demand, our legendary Velvet Chocolate Fondant has returned to the dessert menu — richer, warmer, and more indulgent than ever.',
    category: 'New Dishes',
    date: 'Oct 29, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=1000',
    content:
      'You asked. We listened. The Velvet Chocolate Fondant — CRAVE\'s most requested dessert of all time — is back.\n\nAfter a brief hiatus while our pastry team refined the recipe, the fondant returns to the menu better than ever. We\'ve upgraded to a single-origin 72% Madagascan dark chocolate, deepened the molten core, and paired it with a new salted caramel gelato that complements the intensity of the chocolate perfectly.\n\nThe new plating features a delicate dusting of edible gold, a swirl of raspberry coulis, and a fresh mint sprig — making it one of the most photographed desserts in our history.\n\nAt ₹340, it remains one of our best-value indulgences. Available every evening from the dessert menu. We highly recommend pairing it with our house-made warm spiced chai or a glass of late-harvest dessert wine from our curated wine list.',
  },
  {
    id: 'blog-6',
    title: 'Sustainability Update: Our Zero-Waste Kitchen Initiative',
    shortDesc:
      'CRAVE is committing to a greener future. Here\'s how our kitchen team is leading the way on waste reduction and sustainable sourcing.',
    category: 'Announcement',
    date: 'Oct 22, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b6?w=1200',
    content:
      'At CRAVE, great food and responsible practices go hand in hand. We\'re proud to share the progress of our Zero-Waste Kitchen Initiative, which launched earlier this year.\n\nHere\'s what we\'ve accomplished in the last six months:\n\n• Reduced food waste by 34% through improved portion planning and compost partnerships with local urban farms.\n• Switched to 100% biodegradable packaging for all takeaway orders.\n• Partnered with three local organic farms within 50 km of our restaurant for seasonal produce sourcing.\n• Installed energy-efficient induction stations across half our kitchen line, reducing our gas consumption by 22%.\n• Eliminated single-use plastic straws and cutlery entirely.\n\nBy the end of next year, we aim to source 80% of our ingredients from within a 100 km radius and reduce our overall carbon footprint by 50%.\n\nWe believe the best meals are ones you can feel good about — for the planet, and for the people who made them. Thank you for being part of the CRAVE journey.',
  },
  {
    id: 'blog-7',
    title: 'Sunday Brunch Returns This Weekend',
    shortDesc:
      'Our celebrated Sunday Brunch is back with a refreshed menu, bottomless chai, and a live acoustic set from 11 AM to 2 PM.',
    category: 'Events',
    date: 'Oct 16, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=1200',
    content:
      'Sunday mornings just got a lot better. CRAVE\'s Sunday Brunch is returning this weekend with a completely refreshed menu and a laid-back vibe designed to ease you into the week ahead.\n\nThe brunch runs every Sunday from 11 AM to 3 PM and features:\n\n• A rotating selection of hot and cold brunch plates, including the beloved Shakshuka with sourdough toast, smashed avocado tartine, fluffy ricotta pancakes, and our signature CRAVE Full Breakfast plate.\n• Bottomless house chai and freshly brewed filter coffee included with every table.\n• A live acoustic performance by rotating local artists, running from 11 AM to 2 PM.\n• A dedicated kids\' brunch menu with smaller portions and child-friendly favourites.\n\nThe Sunday Brunch is priced at ₹780 per adult (beverages included). Walk-ins welcome, but reservations are strongly recommended as tables are limited.',
  },
  {
    id: 'blog-8',
    title: 'Staff Pick of the Month: Chef Meera\'s Pesto Risotto',
    shortDesc:
      'Our sous chef Meera shares the story behind the dish everyone on the team is talking about — and why it might be our best new addition yet.',
    category: 'Food Updates',
    date: 'Oct 10, 2026',
    imageUrl:
      'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=1000',
    content:
      'Every month, our team votes on a staff pick — a dish that the people behind the pass genuinely love. This month\'s unanimous choice? Chef Meera\'s Basil Pesto Risotto with Crispy Prosciutto.\n\n"I wanted to create something that felt both comforting and a little unexpected," says Meera, who joined CRAVE\'s kitchen two years ago after training in Florence and Mumbai. "Risotto has this reputation for being heavy, but with the right technique and a generous pesto, it can feel fresh and vibrant."\n\nThe dish uses Carnaroli rice — a starchier, more forgiving variety than the more common Arborio — slow-cooked in a saffron-infused vegetable broth. The pesto is made in-house daily from fresh Genovese basil, pine nuts, and a cold-pressed extra virgin olive oil sourced from a small cooperative in Sicily.\n\nThe finished plate is topped with shaved Parmigiano-Reggiano, a drizzle of basil oil, and two slices of prosciutto crisped to perfection in the oven.\n\n"It\'s the kind of dish I could eat every day," Meera says. We tend to agree.\n\nThe Pesto Risotto is available on our dinner menu, priced at ₹520.',
  },
];

function BlogCard({ post, onPress }) {
  return (
    <Pressable style={styles.card} onPress={() => onPress(post)}>
      <Image source={{ uri: post.imageUrl }} style={styles.cardImage} />
      <View style={styles.cardBody}>
        <View style={styles.cardMeta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{post.category}</Text>
          </View>
          <Text style={styles.cardDate}>{post.date}</Text>
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {post.title}
        </Text>
        <Text style={styles.cardDesc} numberOfLines={3}>
          {post.shortDesc}
        </Text>
        <View style={styles.readMoreRow}>
          <Text style={styles.readMoreText}>Read more →</Text>
        </View>
      </View>
    </Pressable>
  );
}

function BlogDetailScreen({ post, onBack }) {
  return (
    <View style={styles.detailContainer}>
      {/* Header bar */}
      <View style={styles.detailHeader}>
        <Pressable style={styles.backButton} onPress={onBack} hitSlop={8}>
          <Text style={styles.backArrow}>←</Text>
          <Text style={styles.backLabel}>Updates</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.detailScroll}
      >
        {/* Hero image */}
        <View style={styles.detailHeroWrap}>
          <Image source={{ uri: post.imageUrl }} style={styles.detailHeroImage} />
          <View style={styles.detailHeroOverlay} />
        </View>

        {/* Meta row */}
        <View style={styles.detailMetaRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{post.category}</Text>
          </View>
          <Text style={styles.detailDate}>{post.date}</Text>
        </View>

        {/* Title */}
        <Text style={styles.detailTitle}>{post.title}</Text>

        {/* Divider */}
        <View style={styles.detailDivider} />

        {/* Body content */}
        <Text style={styles.detailBody}>{post.content}</Text>

        {/* Footer CTA */}
        <View style={styles.detailCta}>
          <Text style={styles.detailCtaLabel}>CRAVE.</Text>
          <Text style={styles.detailCtaText}>Good food. Good mood. Always.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

export default function BlogScreen({ onBack }) {
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'New Dishes', 'Events', 'Announcement', 'Food Updates'];

  const filteredPosts =
    activeCategory === 'All'
      ? BLOG_POSTS
      : BLOG_POSTS.filter((p) => p.category === activeCategory);

  if (selectedPost) {
    return (
      <BlogDetailScreen
        post={selectedPost}
        onBack={() => setSelectedPost(null)}
      />
    );
  }

  return (
    <View style={styles.container}>
      {/* Screen header */}
      <View style={styles.screenHeader}>
        <Pressable style={styles.backButton} onPress={onBack} hitSlop={8}>
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <View style={styles.screenHeaderTitles}>
          <Text style={styles.screenTitle}>
            Blog<Text style={styles.screenTitleDot}>.</Text>
          </Text>
          <Text style={styles.screenSubtitle}>NEWS & UPDATES</Text>
        </View>
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {categories.map((cat) => (
          <Pressable
            key={cat}
            style={[
              styles.filterChip,
              activeCategory === cat && styles.filterChipActive,
            ]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text
              style={[
                styles.filterChipText,
                activeCategory === cat && styles.filterChipTextActive,
              ]}
            >
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Post list */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {filteredPosts.length === 0 ? (
          <Text style={styles.emptyText}>No posts in this category yet.</Text>
        ) : (
          filteredPosts.map((post) => (
            <BlogCard key={post.id} post={post} onPress={setSelectedPost} />
          ))
        )}

        <View style={styles.listFooter}>
          <Text style={styles.listFooterText}>CRAVE. — Good food. Good mood.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* ── Screen header ── */
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
  },
  screenHeaderTitles: {
    marginLeft: 14,
  },
  screenTitle: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
  },
  screenTitleDot: {
    color: COLORS.amber,
  },
  screenSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 2,
  },

  /* ── Back button (shared) ── */
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  backArrow: {
    color: COLORS.amber,
    fontSize: 18,
    fontWeight: '700',
  },
  backLabel: {
    color: COLORS.cream,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },

  /* ── Category filter chips ── */
  filterRow: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 8,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  filterChipText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: COLORS.background,
    fontWeight: '800',
  },

  /* ── Post list ── */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyText: {
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 13,
  },
  listFooter: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  listFooterText: {
    color: COLORS.muted,
    fontSize: 11,
    letterSpacing: 0.5,
  },

  /* ── Blog card ── */
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginBottom: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardImage: {
    width: '100%',
    height: 185,
  },
  cardBody: {
    padding: 16,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryBadge: {
    backgroundColor: 'rgba(244, 162, 89, 0.15)',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderColor: 'rgba(244, 162, 89, 0.3)',
  },
  categoryBadgeText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cardDate: {
    color: COLORS.muted,
    fontSize: 11,
  },
  cardTitle: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
    marginBottom: 8,
  },
  cardDesc: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  readMoreRow: {
    alignItems: 'flex-start',
  },
  readMoreText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: '700',
  },

  /* ── Detail screen ── */
  detailContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  detailHeader: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
  },
  detailScroll: {
    paddingBottom: 50,
  },
  detailHeroWrap: {
    height: 240,
    position: 'relative',
  },
  detailHeroImage: {
    width: '100%',
    height: '100%',
  },
  detailHeroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: 'transparent',
  },
  detailMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 12,
  },
  detailDate: {
    color: COLORS.muted,
    fontSize: 12,
  },
  detailTitle: {
    color: COLORS.cream,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: 20,
    marginBottom: 20,
  },
  detailBody: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 23,
    paddingHorizontal: 20,
  },
  detailCta: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  detailCtaLabel: {
    color: COLORS.amber,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 3,
  },
  detailCtaText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
  },
});
