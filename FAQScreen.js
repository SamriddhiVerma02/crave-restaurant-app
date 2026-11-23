import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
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

const FAQ_ITEMS = [
  // ── Reservations ────────────────────────────────────────────
  {
    id: 'faq-1',
    category: 'Reservations',
    question: 'How do I make a reservation at CRAVE?',
    answer:
      'You can book a table directly through the CRAVE app by tapping the Booking tab at the bottom of the screen. Choose your preferred date, time, and number of guests, then confirm. You will receive an instant booking reference. Walk-ins are also welcome subject to availability.',
  },
  {
    id: 'faq-2',
    category: 'Reservations',
    question: 'Can I cancel or modify my reservation?',
    answer:
      'Yes. Open the Booking tab, find your reservation in the list, and tap Cancel. We ask that you cancel at least 2 hours before your reservation time as a courtesy to other guests. Modifications to date or time require cancelling and re-booking through the app.',
  },
  {
    id: 'faq-3',
    category: 'Reservations',
    question: 'How far in advance can I book a table?',
    answer:
      'Reservations can be made up to 30 days in advance. For special events such as festive dinners or chef\'s table evenings, we recommend booking as soon as the event is announced, as seats fill quickly.',
  },
  {
    id: 'faq-4',
    category: 'Reservations',
    question: 'Is there a minimum group size for reservations?',
    answer:
      'We accept reservations for 1 to 20 guests through the app. For groups of more than 20, please contact us directly to discuss a tailored seating arrangement, which may include our private dining room.',
  },
  {
    id: 'faq-5',
    category: 'Reservations',
    question: 'Do you hold tables for late arrivals?',
    answer:
      'We hold reserved tables for up to 15 minutes past the booking time. If you anticipate being late, please contact the restaurant as soon as possible so we can accommodate you. After 15 minutes, the table may be reassigned to waiting guests.',
  },

  // ── Menu ────────────────────────────────────────────────────
  {
    id: 'faq-6',
    category: 'Menu',
    question: 'Do you cater for vegetarian and vegan diners?',
    answer:
      'Absolutely. Our menu features clearly marked vegetarian (V) and vegan (VE) options across all courses — starters, mains, and desserts. Our kitchen team is happy to adapt several dishes upon request. Please inform your server or add a note at the time of booking.',
  },
  {
    id: 'faq-7',
    category: 'Menu',
    question: 'How do you handle food allergies?',
    answer:
      'We take allergies very seriously. Our menu lists the 14 major allergens for every dish. When making a reservation, please note any allergies in the special request field. On arrival, inform your server so our kitchen can take additional precautions. While we do our utmost to prevent cross-contamination, please note that our kitchen handles nuts, gluten, dairy, and seafood.',
  },
  {
    id: 'faq-8',
    category: 'Menu',
    question: 'Does the menu change seasonally?',
    answer:
      'Yes. We update our menu four times a year to reflect the best available seasonal produce. Special limited-edition dishes — such as our truffle season menu in November — are introduced throughout the year. Follow our Blog & Updates section in the app to stay informed about new additions.',
  },
  {
    id: 'faq-9',
    category: 'Menu',
    question: 'Can I see the full menu before visiting?',
    answer:
      'Yes. Tap the Menu tab at the bottom of the app to browse the full current menu, including pricing, descriptions, allergen info, and ratings from other diners. The menu is updated in real time, so what you see is exactly what\'s available on the night.',
  },

  // ── Restaurant ───────────────────────────────────────────────
  {
    id: 'faq-10',
    category: 'Restaurant',
    question: 'What are your opening hours?',
    answer:
      'CRAVE is open Monday to Friday from 12:00 PM to 11:00 PM, and Saturday to Sunday from 11:00 AM to 11:30 PM. The kitchen closes 45 minutes before closing time. Hours may vary on public holidays — check our Blog & Updates for any schedule changes.',
  },
  {
    id: 'faq-11',
    category: 'Restaurant',
    question: 'Where is CRAVE located and is parking available?',
    answer:
      'We are located in Pune, Maharashtra. Street-level parking is available nearby, and a multi-storey car park is a short 3-minute walk from the restaurant. Valet parking is offered on Friday and Saturday evenings from 7 PM onwards at no extra charge for diners.',
  },
  {
    id: 'faq-12',
    category: 'Restaurant',
    question: 'Is CRAVE child-friendly?',
    answer:
      'Yes, we welcome families with children. We have high chairs available and a dedicated kids\' menu featuring smaller portions of popular dishes. Our Sunday Brunch includes a children\'s menu. We recommend booking in advance and noting that you will be dining with children so we can arrange appropriate seating.',
  },

  // ── General ─────────────────────────────────────────────────
  {
    id: 'faq-13',
    category: 'General',
    question: 'Do you host private events and celebrations?',
    answer:
      'Yes. Our newly expanded private dining room seats up to 20 guests and is available for corporate dinners, birthday celebrations, anniversaries, engagement parties, and other special occasions. We offer bespoke menus, custom decorations, and dedicated service staff. Contact us through the app or call the restaurant to discuss your requirements.',
  },
  {
    id: 'faq-14',
    category: 'General',
    question: 'Is there a dress code at CRAVE?',
    answer:
      'We maintain a smart-casual dress code. We ask guests to avoid sportswear, beachwear, and very casual attire during evening service. For private dining events and special festive evenings, smart or formal dress is appreciated but not strictly enforced. When in doubt, smart casual always works.',
  },
  {
    id: 'faq-15',
    category: 'General',
    question: 'How can I contact the restaurant directly?',
    answer:
      'For general enquiries, you can reach us through the app\'s feedback section. For urgent matters — such as same-day reservation changes — please call the restaurant directly. Our team is available during opening hours and will respond to app messages within one business day.',
  },
];

const CATEGORIES = ['All', 'Reservations', 'Menu', 'Restaurant', 'General'];

function AccordionItem({ item, isOpen, onToggle }) {
  return (
    <View style={styles.accordionItem}>
      <Pressable
        style={[styles.accordionHeader, isOpen && styles.accordionHeaderOpen]}
        onPress={onToggle}
        hitSlop={4}
      >
        <Text style={styles.accordionQuestion} numberOfLines={isOpen ? undefined : 2}>
          {item.question}
        </Text>
        <View style={[styles.chevronWrap, isOpen && styles.chevronWrapOpen]}>
          <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
        </View>
      </Pressable>

      {isOpen && (
        <View style={styles.accordionBody}>
          <View style={styles.accordionDivider} />
          <Text style={styles.accordionAnswer}>{item.answer}</Text>
        </View>
      )}
    </View>
  );
}

export default function FAQScreen({ onBack }) {
  const [openId, setOpenId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered =
    activeCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((f) => f.category === activeCategory);

  const toggle = (id) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <View style={styles.container}>
      {/* ── Screen header ── */}
      <View style={styles.screenHeader}>
        <Pressable style={styles.backButton} onPress={onBack} hitSlop={8}>
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <View style={styles.headerTitles}>
          <Text style={styles.screenTitle}>
            FAQ<Text style={styles.titleDot}>.</Text>
          </Text>
          <Text style={styles.screenSubtitle}>FREQUENTLY ASKED QUESTIONS</Text>
        </View>
      </View>

      {/* ── Category filter chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => {
              setActiveCategory(cat);
              setOpenId(null);
            }}
          >
            <Text
              style={[
                styles.chipText,
                activeCategory === cat && styles.chipTextActive,
              ]}
            >
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* ── FAQ list ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      >
        {/* Count pill */}
        <View style={styles.countRow}>
          <Text style={styles.countText}>
            {filtered.length} question{filtered.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {filtered.map((item) => (
          <AccordionItem
            key={item.id}
            item={item}
            isOpen={openId === item.id}
            onToggle={() => toggle(item.id)}
          />
        ))}

        {/* Footer */}
        <View style={styles.listFooter}>
          <Text style={styles.listFooterBrand}>CRAVE.</Text>
          <Text style={styles.listFooterText}>
            Still have questions? Reach us through the app.
          </Text>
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

  /* ── Header ── */
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
  },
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
  headerTitles: {
    marginLeft: 14,
  },
  screenTitle: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
  },
  titleDot: {
    color: COLORS.amber,
  },
  screenSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 2,
  },

  /* ── Filter chips ── */
  filterRow: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  chipText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: COLORS.background,
    fontWeight: '800',
  },

  /* ── List ── */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  countRow: {
    marginBottom: 14,
  },
  countText: {
    color: COLORS.muted,
    fontSize: 11,
    letterSpacing: 0.5,
  },

  /* ── Accordion item ── */
  accordionItem: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  accordionHeaderOpen: {
    paddingBottom: 12,
  },
  accordionQuestion: {
    flex: 1,
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(244, 162, 89, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(244, 162, 89, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chevronWrapOpen: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  chevron: {
    color: COLORS.amber,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 22,
  },
  accordionBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  accordionDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginBottom: 12,
  },
  accordionAnswer: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
  },

  /* ── Footer ── */
  listFooter: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  listFooterBrand: {
    color: COLORS.amber,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 3,
  },
  listFooterText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
  },
});
