/**
 * ContactAboutScreen.js
 *
 * ─────────────────────────────────────────────────────────────
 * CLIENT CONFIGURATION — fill in real details before going live
 * ─────────────────────────────────────────────────────────────
 * Replace every placeholder value below with the restaurant's
 * actual information. Fields left as null are hidden from the UI
 * automatically — no extra code changes needed.
 * ─────────────────────────────────────────────────────────────
 */
import {
  Linking,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Pressable,
} from 'react-native';

// ── Client configuration ─────────────────────────────────────
const RESTAURANT_CONFIG = {
  // Physical address shown as plain text; set to null to hide.
  // Set to a full address string to make it tappable in Maps.
  address: null, // e.g. '12 MG Road, Koregaon Park, Pune 411001'

  // Phone number for tel: linking.  null = hidden.
  phone: null, // e.g. '+91 98765 43210'

  // Email for mailto: linking.  null = hidden.
  email: null, // e.g. 'hello@craverestaurant.in'

  // Opening hours — array of { days, hours } objects.
  // Set to [] to hide the section.
  openingHours: [
    // { days: 'Monday – Friday', hours: '12:00 PM – 11:00 PM' },
    // { days: 'Saturday – Sunday', hours: '11:00 AM – 11:30 PM' },
    // { days: 'Kitchen closes', hours: '45 min before closing' },
  ],

  // Social media — set url to null to hide the individual link.
  social: {
    instagram: null, // e.g. 'https://instagram.com/craverestaurant'
    facebook: null,  // e.g. 'https://facebook.com/craverestaurant'
    twitter: null,   // e.g. 'https://twitter.com/craverestaurant'
  },
};

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
  border: '#33322E',
  borderLight: '#45443F',
};

/* ─── small helpers ─────────────────────────────────────────── */

function openLink(url) {
  if (!url) return;
  Linking.openURL(url).catch(() => {});
}

function InfoRow({ icon, label, value, onPress, disabled }) {
  const content = (
    <View style={styles.infoRow}>
      <View style={styles.infoIconWrap}>
        <Text style={styles.infoIcon}>{icon}</Text>
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text
          style={[
            styles.infoValue,
            !disabled && onPress && styles.infoValueTappable,
          ]}
        >
          {value}
        </Text>
      </View>
      {!disabled && onPress && (
        <Text style={styles.infoChevron}>→</Text>
      )}
    </View>
  );

  if (!disabled && onPress) {
    return (
      <Pressable onPress={onPress} hitSlop={4}>
        {content}
      </Pressable>
    );
  }
  return content;
}

function SectionHeading({ label, title }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionUnderline} />
    </View>
  );
}

/* ─── main screen ───────────────────────────────────────────── */

export default function ContactAboutScreen({ onBack }) {
  const cfg = RESTAURANT_CONFIG;

  const hasAddress = Boolean(cfg.address);
  const hasPhone = Boolean(cfg.phone);
  const hasEmail = Boolean(cfg.email);
  const hasHours = cfg.openingHours && cfg.openingHours.length > 0;
  const hasSocial =
    cfg.social &&
    Object.values(cfg.social).some(Boolean);
  const hasAnyContact =
    hasAddress || hasPhone || hasEmail || hasHours || hasSocial;

  return (
    <View style={styles.container}>
      {/* ── Screen header ── */}
      <View style={styles.screenHeader}>
        <Pressable style={styles.backButton} onPress={onBack} hitSlop={8}>
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <View style={styles.headerTitles}>
          <Text style={styles.screenTitle}>
            About<Text style={styles.titleDot}>.</Text>
          </Text>
          <Text style={styles.screenSubtitle}>OUR STORY & CONTACT</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ════════════════════════════════════════
            ABOUT SECTION
        ════════════════════════════════════════ */}
        <SectionHeading label="WHO WE ARE" title="Our Story" />

        {/* Hero image */}
        <View style={styles.heroWrap}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200',
            }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTag}>EST. PUNE</Text>
            <Text style={styles.heroBrand}>
              CRAVE<Text style={styles.heroDot}>.</Text>
            </Text>
            <Text style={styles.heroTagline}>Good food. Good mood.</Text>
          </View>
        </View>

        {/* Introduction */}
        <View style={styles.aboutCard}>
          <Text style={styles.aboutIntro}>
            CRAVE is more than a restaurant — it{"'"}s a destination for people who
            believe that great food deserves great company.
          </Text>
        </View>

        {/* Story paragraphs */}
        <View style={styles.storyCard}>
          <Text style={styles.storyHeading}>The Idea Behind CRAVE</Text>
          <Text style={styles.storyBody}>
            CRAVE was born from a simple belief: that food cooked with care,
            sourced thoughtfully, and served with warmth has the power to bring
            people together. Our founders — a small team of food lovers and
            hospitality veterans — set out to build a place where every visit
            feels personal and every dish tells a story.
          </Text>
          <Text style={styles.storyBody}>
            From the very first day we opened our doors, we have been committed
            to using fresh, seasonal ingredients, working with local farms, and
            creating a menu that evolves with the best produce each season has to
            offer. No shortcuts. No compromise.
          </Text>
        </View>

        <View style={styles.storyCard}>
          <Text style={styles.storyHeading}>The Experience</Text>
          <Text style={styles.storyBody}>
            Walk into CRAVE and you{"'"}ll notice the warm timber accents, the soft
            amber glow, and the gentle hum of a dining room that feels alive.
            Our team is trained to anticipate, not just respond — a refilled
            glass before you ask, a dish recommendation tailored to your taste,
            a table that feels like it was set just for you.
          </Text>
          <Text style={styles.storyBody}>
            Whether you{"'"}re here for a weekday lunch, a celebratory dinner, or
            our beloved Sunday Brunch, we aim to make every visit feel like a
            genuine occasion. That{"'"}s the CRAVE promise.
          </Text>
        </View>

        {/* Values grid */}
        <View style={styles.valuesGrid}>
          {[
            { icon: '◎', title: 'Quality First', desc: 'Seasonal ingredients, honest cooking.' },
            { icon: '◈', title: 'Warm Hospitality', desc: 'Every guest treated like a regular.' },
            { icon: '◉', title: 'Thoughtful Menu', desc: 'Dishes that evolve with the season.' },
            { icon: '◐', title: 'Community', desc: 'Rooted in the city we call home.' },
          ].map((v) => (
            <View key={v.title} style={styles.valueCard}>
              <Text style={styles.valueIcon}>{v.icon}</Text>
              <Text style={styles.valueTitle}>{v.title}</Text>
              <Text style={styles.valueDesc}>{v.desc}</Text>
            </View>
          ))}
        </View>

        {/* ════════════════════════════════════════
            CONTACT SECTION
        ════════════════════════════════════════ */}
        <SectionHeading label="GET IN TOUCH" title="Contact Us" />

        {hasAnyContact ? (
          <View style={styles.contactCard}>
            {hasAddress && (
              <>
                <InfoRow
                  icon="⌖"
                  label="Address"
                  value={cfg.address}
                  onPress={() =>
                    openLink(
                      `https://maps.google.com/?q=${encodeURIComponent(cfg.address)}`
                    )
                  }
                />
                <View style={styles.rowDivider} />
              </>
            )}

            {hasPhone && (
              <>
                <InfoRow
                  icon="☏"
                  label="Phone"
                  value={cfg.phone}
                  onPress={() => openLink(`tel:${cfg.phone}`)}
                />
                <View style={styles.rowDivider} />
              </>
            )}

            {hasEmail && (
              <>
                <InfoRow
                  icon="✉"
                  label="Email"
                  value={cfg.email}
                  onPress={() => openLink(`mailto:${cfg.email}`)}
                />
                {hasHours && <View style={styles.rowDivider} />}
              </>
            )}

            {hasHours && (
              <View style={styles.hoursBlock}>
                <View style={styles.infoRow}>
                  <View style={styles.infoIconWrap}>
                    <Text style={styles.infoIcon}>◷</Text>
                  </View>
                  <View style={styles.infoText}>
                    <Text style={styles.infoLabel}>Opening Hours</Text>
                    {cfg.openingHours.map((h, i) => (
                      <View key={i} style={styles.hoursRow}>
                        <Text style={styles.hoursDays}>{h.days}</Text>
                        <Text style={styles.hoursTime}>{h.hours}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderIcon}>✉</Text>
            <Text style={styles.placeholderTitle}>Contact details coming soon</Text>
            <Text style={styles.placeholderText}>
              We{"'"}re setting things up. Check back shortly for our address,
              phone, and opening hours.
            </Text>
          </View>
        )}

        {/* Social media */}
        {hasSocial && (
          <View style={styles.socialCard}>
            <Text style={styles.socialHeading}>Follow Us</Text>
            <View style={styles.socialRow}>
              {cfg.social.instagram && (
                <Pressable
                  style={styles.socialButton}
                  onPress={() => openLink(cfg.social.instagram)}
                >
                  <Text style={styles.socialIcon}>◈</Text>
                  <Text style={styles.socialLabel}>Instagram</Text>
                </Pressable>
              )}
              {cfg.social.facebook && (
                <Pressable
                  style={styles.socialButton}
                  onPress={() => openLink(cfg.social.facebook)}
                >
                  <Text style={styles.socialIcon}>◎</Text>
                  <Text style={styles.socialLabel}>Facebook</Text>
                </Pressable>
              )}
              {cfg.social.twitter && (
                <Pressable
                  style={styles.socialButton}
                  onPress={() => openLink(cfg.social.twitter)}
                >
                  <Text style={styles.socialIcon}>◉</Text>
                  <Text style={styles.socialLabel}>Twitter / X</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>CRAVE.</Text>
          <Text style={styles.footerTagline}>Good food. Good mood. Always.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

/* ─── styles ────────────────────────────────────────────────── */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* header */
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
  headerTitles: { marginLeft: 14 },
  screenTitle: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
  },
  titleDot: { color: COLORS.amber },
  screenSubtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 2,
  },

  /* scroll */
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },

  /* section heading */
  sectionHeading: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionLabel: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  sectionTitle: {
    color: COLORS.cream,
    fontSize: 22,
    fontWeight: '900',
  },
  sectionUnderline: {
    height: 2,
    width: 36,
    backgroundColor: COLORS.amber,
    borderRadius: 2,
    marginTop: 8,
  },

  /* hero */
  heroWrap: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(24,24,23,0.60)',
    justifyContent: 'flex-end',
    padding: 20,
  },
  heroTag: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  heroBrand: {
    color: COLORS.cream,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 3,
  },
  heroDot: { color: COLORS.amber },
  heroTagline: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },

  /* about intro card */
  aboutCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.amber,
  },
  aboutIntro: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 23,
  },

  /* story cards */
  storyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  storyHeading: {
    color: COLORS.amber,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 10,
  },
  storyBody: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginBottom: 10,
  },

  /* values grid */
  valuesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  valueCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '47.5%',
  },
  valueIcon: {
    color: COLORS.amber,
    fontSize: 20,
    marginBottom: 8,
  },
  valueTitle: {
    color: COLORS.cream,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  valueDesc: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
  },

  /* contact card */
  contactCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(244,162,89,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(244,162,89,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    flexShrink: 0,
  },
  infoIcon: {
    color: COLORS.amber,
    fontSize: 16,
  },
  infoText: { flex: 1 },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 3,
  },
  infoValue: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  infoValueTappable: {
    color: COLORS.amber,
  },
  infoChevron: {
    color: COLORS.amber,
    fontSize: 14,
    marginLeft: 8,
  },
  rowDivider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginHorizontal: -16,
  },

  /* hours */
  hoursBlock: {
    paddingVertical: 2,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  hoursDays: {
    color: COLORS.muted,
    fontSize: 12,
    flex: 1,
  },
  hoursTime: {
    color: COLORS.cream,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
  },

  /* social */
  socialCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  socialHeading: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 12,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(244,162,89,0.10)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(244,162,89,0.25)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
  },
  socialIcon: {
    color: COLORS.amber,
    fontSize: 14,
  },
  socialLabel: {
    color: COLORS.cream,
    fontSize: 13,
    fontWeight: '700',
  },

  /* placeholder (no contact details yet) */
  placeholderCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  placeholderIcon: {
    color: COLORS.amber,
    fontSize: 28,
    marginBottom: 12,
  },
  placeholderTitle: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  placeholderText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },

  /* footer */
  footer: {
    alignItems: 'center',
    paddingVertical: 36,
  },
  footerBrand: {
    color: COLORS.amber,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 3,
  },
  footerTagline: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 6,
  },
});
