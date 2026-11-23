import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import {
  fetchMenuItemReviews,
  createReview,
  updateReview,
  deleteReview,
  normalizeReview,
} from './api/reviewApi';

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
};

export default function MenuScreen({
  dishes = [],
  isLoading = false,
  errorMessage = '',
  onRetry,
  onSelectDish,
  favouriteIds = [],
  onToggleFavourite,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const categories = ['All', ...new Set(dishes.map((dish) => dish.type).filter(Boolean))];

  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory =
      selectedCategory === 'All' || dish.type === selectedCategory;

    const matchesSearch = dish.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.logo}>CRAVE<Text style={styles.dot}>.</Text></Text>
          <Text style={styles.subtitle}>EXPLORE OUR MENU</Text>
        </View>

        <Text style={styles.heading}>Find your{"\n"}next favourite.</Text>

        <TextInput
          style={styles.search}
          placeholder="Search dishes..."
          placeholderTextColor={COLORS.muted}
          value={search}
          onChangeText={setSearch}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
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

        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>Our dishes</Text>
          <Text style={styles.resultCount}>
            {filteredDishes.length} items
          </Text>
        </View>

        {isLoading ? (
          <Text style={styles.emptyText}>Loading menu...</Text>
        ) : errorMessage ? (
          <View style={styles.menuErrorBox}>
            <Text style={styles.emptyText}>{errorMessage}</Text>
            <Pressable style={styles.retryButton} onPress={onRetry}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </Pressable>
          </View>
        ) : filteredDishes.length === 0 ? (
          <Text style={styles.emptyText}>No dishes found. Try another search.</Text>
        ) : (
          filteredDishes.map((dish) => (
            <View key={dish.id} style={styles.dishCard}>
              <Pressable
                style={styles.dishCardContent}
                onPress={() => onSelectDish?.(dish)}
              >
                <Image source={{ uri: dish.image }} style={styles.dishImage} />

                <View style={styles.dishInfo}>
                  <Text style={styles.dishType}>{dish.type}</Text>
                  <Text style={styles.dishName}>{dish.name}</Text>
                  <Text style={styles.description}>{dish.description}</Text>

                  <View style={styles.dishFooter}>
                    <Text style={styles.price}>{dish.price}</Text>
                    <Text style={styles.rating}>★ {dish.rating}</Text>
                  </View>
                </View>
              </Pressable>

              <Pressable
                style={styles.favouriteButton}
                onPress={() => onToggleFavourite?.(dish.id)}
              >
                <Text style={
                  favouriteIds.includes(dish.id)
                    ? styles.favouriteActive
                    : styles.favouriteIcon
                }>
                  {favouriteIds.includes(dish.id) ? '♥' : '♡'}
                </Text>
              </Pressable>
            </View>
          ))
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>GOOD FOOD. GOOD MOOD.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

export function FoodDetailsScreen({
  dish,
  isFavourite,
  onToggleFavourite,
  onBack,
  customer = null,
  authToken = null,
  onRequireLogin,
  onDishRatingUpdated,
}) {
  const dishId = dish?.id || dish?._id;
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(Boolean(dishId));
  const [reviewsError, setReviewsError] = useState('');
  const [averageRating, setAverageRating] = useState(Number(dish?.rating) || 0);
  const [reviewCount, setReviewCount] = useState(0);

  // Review form state
  const [isEditing, setIsEditing] = useState(false);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const userReview = reviews.find((r) => r.isOwner) || null;

  const reloadReviews = async () => {
    if (!dishId) return;
    setReviewsLoading(true);
    setReviewsError('');
    try {
      const payload = await fetchMenuItemReviews(authToken, dishId);
      const normalized = (payload.data || []).map((r) => normalizeReview(r, customer?.id));
      setReviews(normalized);
      if (typeof payload.averageRating === 'number') {
        setAverageRating(payload.averageRating);
      }
      if (typeof payload.reviewCount === 'number') {
        setReviewCount(payload.reviewCount);
      }
    } catch (err) {
      setReviewsError(err.message || 'Unable to load reviews');
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    let isCancelled = false;

    if (!dishId) {
      return;
    }

    fetchMenuItemReviews(authToken, dishId)
      .then((payload) => {
        if (isCancelled) return;
        const normalized = (payload.data || []).map((r) => normalizeReview(r, customer?.id));
        setReviews(normalized);
        if (typeof payload.averageRating === 'number') {
          setAverageRating(payload.averageRating);
        }
        if (typeof payload.reviewCount === 'number') {
          setReviewCount(payload.reviewCount);
        }
      })
      .catch((err) => {
        if (isCancelled) return;
        setReviewsError(err.message || 'Unable to load reviews');
      })
      .finally(() => {
        if (!isCancelled) {
          setReviewsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [dishId, authToken, customer?.id]);

  const handleSubmitReview = async () => {
    setFormError('');
    setFormSuccess('');

    if (!authToken) {
      setFormError('Please log in to submit a review.');
      return;
    }

    const numRating = Number(ratingInput);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      setFormError('Please select a rating between 1 and 5 stars.');
      return;
    }

    const trimmedComment = commentInput.trim();
    if (!trimmedComment || trimmedComment.length < 2) {
      setFormError('Please write a review of at least 2 characters.');
      return;
    }

    if (trimmedComment.length > 1000) {
      setFormError('Review text cannot exceed 1000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && userReview) {
        const payload = await updateReview(authToken, userReview.id, {
          rating: numRating,
          comment: trimmedComment,
        });
        const updated = normalizeReview(payload.data, customer?.id);
        setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        if (typeof payload.averageRating === 'number') {
          setAverageRating(payload.averageRating);
          onDishRatingUpdated?.(payload.averageRating);
        }
        if (typeof payload.reviewCount === 'number') {
          setReviewCount(payload.reviewCount);
        }
        setIsEditing(false);
        setFormSuccess('Review updated successfully!');
      } else {
        const payload = await createReview(authToken, {
          menuItemId: dishId,
          rating: numRating,
          comment: trimmedComment,
        });
        const created = normalizeReview(payload.data, customer?.id);
        setReviews((prev) => [created, ...prev]);
        if (typeof payload.averageRating === 'number') {
          setAverageRating(payload.averageRating);
          onDishRatingUpdated?.(payload.averageRating);
        }
        if (typeof payload.reviewCount === 'number') {
          setReviewCount(payload.reviewCount);
        }
        setCommentInput('');
        setRatingInput(5);
        setFormSuccess('Thank you! Your review has been posted.');
      }
    } catch (err) {
      setFormError(err.message || 'Unable to save review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!authToken || !reviewId) return;

    setDeletingId(reviewId);
    setFormError('');
    setFormSuccess('');
    try {
      const payload = await deleteReview(authToken, reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      if (typeof payload.averageRating === 'number') {
        setAverageRating(payload.averageRating);
        onDishRatingUpdated?.(payload.averageRating);
      }
      if (typeof payload.reviewCount === 'number') {
        setReviewCount(payload.reviewCount);
      }
      setIsEditing(false);
      setCommentInput('');
      setRatingInput(5);
      setFormSuccess('Your review has been removed.');
    } catch (err) {
      setFormError(err.message || 'Unable to delete review');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  const renderStars = (rating, size = 16) => (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Text
          key={star}
          style={[
            styles.starIcon,
            { fontSize: size, color: star <= rating ? COLORS.amber : '#55544F' },
          ]}
        >
          ★
        </Text>
      ))}
    </View>
  );

  const displayRating = averageRating > 0 ? averageRating.toFixed(1) : Number(dish.rating || 0).toFixed(1);

  return (
    <View style={styles.detailsContainer}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.detailsScrollContent}
      >
        <View style={styles.detailsImageWrap}>
          <Image
            source={{ uri: dish.image }}
            style={styles.detailsImage}
            resizeMode="cover"
          />
          <View style={styles.detailsImageShade} />

          <Pressable
            style={styles.detailsBackButton}
            onPress={onBack}
            hitSlop={8}
          >
            <Text style={styles.detailsBackText}>‹</Text>
          </Pressable>

          <Pressable
            style={styles.detailsFavouriteButton}
            onPress={onToggleFavourite}
            hitSlop={8}
          >
            <Text style={isFavourite ? styles.detailsFavouriteActive : styles.detailsFavouriteIcon}>
              {isFavourite ? '♥' : '♡'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.detailsContent}>
          <Text style={styles.detailsCategory}>{dish.category || dish.type}</Text>
          <Text style={styles.detailsName}>{dish.name}</Text>

          <View style={styles.detailsMetaRow}>
            <View style={styles.detailsDietBadge}>
              <View style={styles.detailsDietDot} />
              <Text style={styles.detailsDietText}>
                {dish.isVegetarian === true
                  ? 'Vegetarian'
                  : dish.isVegetarian === false
                    ? 'Non-vegetarian'
                    : 'Not specified'}
              </Text>
            </View>
            <Text style={styles.detailsRating}>
              ★ {displayRating} {reviewCount > 0 ? `(${reviewCount})` : ''}
            </Text>
          </View>

          <View style={styles.detailsDivider} />

          <Text style={styles.detailsSectionTitle}>About this dish</Text>
          <Text style={styles.detailsDescription}>{dish.description}</Text>

          <View style={styles.detailsDivider} />

          <Text style={styles.detailsSectionTitle}>Ingredients</Text>
          {dish.ingredients && dish.ingredients.length > 0 ? (
            <View style={styles.detailsIngredients}>
              {dish.ingredients.map((ingredient) => (
                <View key={ingredient} style={styles.detailsIngredientChip}>
                  <Text style={styles.detailsIngredientText}>{ingredient}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.detailsDescription}>Ingredients not listed.</Text>
          )}

          <View style={styles.detailsPriceRow}>
            <View>
              <Text style={styles.detailsPriceLabel}>Price</Text>
              <Text style={styles.detailsPrice}>{dish.price}</Text>
            </View>
            <Pressable
              style={styles.detailsFavouriteAction}
              onPress={onToggleFavourite}
            >
              <Text style={styles.detailsFavouriteActionText}>
                {isFavourite ? 'Saved to favourites' : 'Add to favourites'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.detailsDivider} />

          {/* Reviews & Ratings Section Header (ALWAYS visible) */}
          <Text style={styles.detailsSectionTitle}>Reviews & Ratings</Text>

          {/* Rating Summary Box (ALWAYS visible) */}
          <View style={styles.reviewSummaryCard}>
            <View style={styles.reviewSummaryScoreWrap}>
              <Text style={styles.reviewScoreBig}>{displayRating}</Text>
              <View style={styles.reviewSummaryStarsWrap}>
                {renderStars(Math.round(Number(displayRating)), 18)}
                <Text style={styles.reviewSummaryCount}>
                  {reviewCount === 0
                    ? 'No reviews yet'
                    : `${reviewCount} ${reviewCount === 1 ? 'customer review' : 'customer reviews'}`}
                </Text>
              </View>
            </View>
          </View>

          {/* Auth State & Review Form */}
          {!authToken ? (
            <View style={styles.reviewAuthPrompt}>
              <Text style={styles.reviewAuthPromptTitle}>Want to review this dish?</Text>
              <Text style={styles.reviewAuthPromptText}>
                Sign in to rate this dish and share your dining experience.
              </Text>
              {onRequireLogin && (
                <Pressable style={styles.reviewLoginButton} onPress={onRequireLogin}>
                  <Text style={styles.reviewLoginButtonText}>Log In to Leave a Review</Text>
                </Pressable>
              )}
            </View>
          ) : userReview && !isEditing ? (
            <View style={styles.alreadyReviewedCard}>
              <View style={styles.alreadyReviewedHeader}>
                <Text style={styles.alreadyReviewedTitle}>You reviewed this dish</Text>
                <View style={styles.youBadge}>
                  <Text style={styles.youBadgeText}>YOUR REVIEW</Text>
                </View>
              </View>
              <Text style={styles.alreadyReviewedSubtext}>
                You rated this dish {userReview.rating} ★. You can update or remove your review.
              </Text>
              <View style={styles.alreadyReviewedActions}>
                <Pressable
                  style={styles.reviewEditActionBtn}
                  onPress={() => {
                    setIsEditing(true);
                    setRatingInput(userReview.rating);
                    setCommentInput(userReview.comment || userReview.reviewText || '');
                    setFormError('');
                    setFormSuccess('');
                  }}
                >
                  <Text style={styles.reviewEditActionBtnText}>Edit Review</Text>
                </Pressable>
                <Pressable
                  style={styles.reviewDeleteActionBtn}
                  onPress={() => handleDeleteReview(userReview.id)}
                  disabled={deletingId === userReview.id}
                >
                  {deletingId === userReview.id ? (
                    <ActivityIndicator size="small" color="#FF7B7B" />
                  ) : (
                    <Text style={styles.reviewDeleteActionBtnText}>Delete</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.reviewFormCard}>
              <Text style={styles.reviewFormTitle}>
                {isEditing ? 'Edit Your Review' : 'Write a Review'}
              </Text>

              <Text style={styles.reviewFormLabel}>Your Rating</Text>
              <View style={styles.ratingSelectRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable
                    key={star}
                    onPress={() => setRatingInput(star)}
                    hitSlop={6}
                    style={styles.starSelectButton}
                  >
                    <Text
                      style={[
                        styles.starSelectIcon,
                        { color: star <= ratingInput ? COLORS.amber : '#55544F' },
                      ]}
                    >
                      ★
                    </Text>
                  </Pressable>
                ))}
                <Text style={styles.ratingNumberText}>{ratingInput} of 5 stars</Text>
              </View>

              <Text style={styles.reviewFormLabel}>Your Review</Text>
              <TextInput
                style={styles.reviewTextInput}
                value={commentInput}
                onChangeText={setCommentInput}
                placeholder="Share your thoughts on taste, portion and freshness..."
                placeholderTextColor="#77746D"
                multiline
                numberOfLines={3}
                maxLength={1000}
              />

              {formError ? <Text style={styles.reviewErrorText}>{formError}</Text> : null}
              {formSuccess ? <Text style={styles.reviewSuccessText}>{formSuccess}</Text> : null}

              <View style={styles.formButtonRow}>
                {isEditing && (
                  <Pressable
                    style={styles.formCancelButton}
                    onPress={() => {
                      setIsEditing(false);
                      setFormError('');
                      setFormSuccess('');
                    }}
                    disabled={submitting}
                  >
                    <Text style={styles.formCancelButtonText}>Cancel</Text>
                  </Pressable>
                )}

                <Pressable
                  style={[styles.formSubmitButton, submitting && styles.buttonDisabled]}
                  onPress={handleSubmitReview}
                  disabled={submitting}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color={COLORS.background} />
                  ) : (
                    <Text style={styles.formSubmitButtonText}>
                      {isEditing ? 'Save Changes' : 'Post Review'}
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          )}

          {/* Customer Reviews List (ALWAYS visible to BOTH guests and logged-in users) */}
          <View style={styles.reviewsListSection}>
            <Text style={styles.reviewsListTitle}>
              Customer Reviews {reviews.length > 0 ? `(${reviews.length})` : ''}
            </Text>

            {reviewsLoading ? (
              <View style={styles.reviewsLoadingWrap}>
                <ActivityIndicator size="small" color={COLORS.amber} />
                <Text style={styles.reviewsLoadingText}>Loading reviews...</Text>
              </View>
            ) : reviewsError ? (
              <View style={styles.reviewsErrorWrap}>
                <Text style={styles.reviewErrorText}>{reviewsError}</Text>
                <Pressable style={styles.retryButton} onPress={reloadReviews}>
                  <Text style={styles.retryButtonText}>Retry</Text>
                </Pressable>
              </View>
            ) : reviews.length === 0 ? (
              <View style={styles.reviewsEmptyCard}>
                <Text style={styles.reviewsEmptyIcon}>★</Text>
                <Text style={styles.reviewsEmptyTitle}>No reviews yet</Text>
                <Text style={styles.reviewsEmptyText}>
                  Be the first to review this dish and help others choose!
                </Text>
              </View>
            ) : (
              reviews.map((rev) => (
                <View key={rev.id} style={styles.reviewItemCard}>
                  <View style={styles.reviewItemTop}>
                    <View style={styles.reviewUserWrap}>
                      <View style={styles.reviewAvatar}>
                        <Text style={styles.reviewAvatarLetter}>
                          {(rev.customerName || 'C').charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View>
                        <View style={styles.reviewNameRow}>
                          <Text style={styles.reviewUserName}>{rev.customerName}</Text>
                          {rev.isOwner && (
                            <View style={styles.youInlineBadge}>
                              <Text style={styles.youInlineBadgeText}>YOU</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.reviewDate}>{formatDate(rev.createdAt)}</Text>
                      </View>
                    </View>
                    {renderStars(rev.rating, 14)}
                  </View>

                  <Text style={styles.reviewText}>{rev.comment || rev.reviewText}</Text>

                  {rev.isOwner && !isEditing && (
                    <View style={styles.reviewCardActions}>
                      <Pressable
                        style={styles.reviewCardEditBtn}
                        onPress={() => {
                          setIsEditing(true);
                          setRatingInput(rev.rating);
                          setCommentInput(rev.comment || rev.reviewText || '');
                          setFormError('');
                          setFormSuccess('');
                        }}
                      >
                        <Text style={styles.reviewCardEditBtnText}>Edit</Text>
                      </Pressable>
                      <Pressable
                        style={styles.reviewCardDeleteBtn}
                        onPress={() => handleDeleteReview(rev.id)}
                        disabled={deletingId === rev.id}
                      >
                        {deletingId === rev.id ? (
                          <ActivityIndicator size="small" color="#FF7B7B" />
                        ) : (
                          <Text style={styles.reviewCardDeleteBtnText}>Delete</Text>
                        )}
                      </Pressable>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export function SavedScreen({
  dishes = [],
  favouriteIds = [],
  isLoading = false,
  errorMessage = '',
  onRetry,
  onSelectDish,
  onToggleFavourite,
}) {
  const savedDishes = dishes.filter((dish) => favouriteIds.includes(dish.id));

  return (
    <View style={styles.savedContainer}>
      <View style={styles.savedHeader}>
        <Text style={styles.logo}>CRAVE<Text style={styles.dot}>.</Text></Text>
        <Text style={styles.subtitle}>YOUR FAVOURITES</Text>
      </View>

      <Text style={styles.savedHeading}>Saved dishes</Text>

      {isLoading ? (
        <View style={styles.savedEmpty}>
          <Text style={styles.savedEmptyText}>Loading favorites...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.savedEmpty}>
          <Text style={styles.savedEmptyTitle}>Unable to load favorites</Text>
          <Text style={styles.savedEmptyText}>{errorMessage}</Text>
          <Pressable style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      ) : savedDishes.length === 0 ? (
        <View style={styles.savedEmpty}>
          <Text style={styles.savedEmptyIcon}>♡</Text>
          <Text style={styles.savedEmptyTitle}>Nothing saved yet</Text>
          <Text style={styles.savedEmptyText}>
            Tap a heart on any dish to keep it here.
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.savedList}
        >
          {savedDishes.map((dish) => (
            <View key={dish.id} style={styles.dishCard}>
              <Pressable
                style={styles.dishCardContent}
                onPress={() => onSelectDish?.(dish)}
              >
                <Image source={{ uri: dish.image }} style={styles.dishImage} />

                <View style={styles.dishInfo}>
                  <Text style={styles.dishType}>{dish.type}</Text>
                  <Text style={styles.dishName}>{dish.name}</Text>
                  <Text style={styles.description}>{dish.description}</Text>

                  <View style={styles.dishFooter}>
                    <Text style={styles.price}>{dish.price}</Text>
                    <Text style={styles.rating}>★ {dish.rating}</Text>
                  </View>
                </View>
              </Pressable>

              <Pressable
                style={styles.favouriteButton}
                onPress={() => onToggleFavourite?.(dish.id)}
                hitSlop={6}
              >
                <Text style={styles.favouriteActive}>♥</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    marginBottom: 35,
  },
  logo: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
  },
  dot: {
    color: COLORS.amber,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },
  heading: {
    color: COLORS.cream,
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 41,
    marginBottom: 22,
  },
  search: {
    backgroundColor: COLORS.card,
    color: COLORS.cream,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    marginBottom: 20,
  },
  categories: {
    paddingBottom: 28,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: '#45443F',
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 18,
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
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    alignItems: 'center',
  },
  resultTitle: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: '700',
  },
  resultCount: {
    color: COLORS.muted,
    fontSize: 12,
  },
  dishCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 10,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dishCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dishImage: {
    width: 100,
    height: 115,
    borderRadius: 10,
  },
  dishInfo: {
    flex: 1,
    marginLeft: 12,
  },
  dishType: {
    color: COLORS.amber,
    fontSize: 10,
    marginBottom: 6,
  },
  dishName: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '700',
  },
  description: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 6,
    lineHeight: 15,
  },
  dishFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  price: {
    color: COLORS.cream,
    fontSize: 13,
    fontWeight: '700',
  },
  rating: {
    color: COLORS.amber,
    fontSize: 11,
  },
  favouriteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.amber,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
  favouriteIcon: {
    color: COLORS.background,
    fontSize: 18,
  },
  favouriteActive: {
    color: COLORS.background,
    fontSize: 18,
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.amber,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
  addText: {
    color: COLORS.background,
    fontSize: 20,
    fontWeight: '700',
  },
  emptyText: {
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 40,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  footerText: {
    color: COLORS.amber,
    fontSize: 10,
    letterSpacing: 2,
  },
  detailsContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  detailsScrollContent: {
    paddingBottom: 70,
  },
  detailsImageWrap: {
    position: 'relative',
    height: 250,
    marginBottom: 20,
  },
  detailsImage: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
  },
  detailsImageShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 14,
  },
  detailsBackButton: {
    position: 'absolute',
    top: 20,
    left: 15,
    padding: 10,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  detailsBackText: {
    color: COLORS.cream,
    fontSize: 18,
  },
  detailsFavouriteButton: {
    position: 'absolute',
    top: 20,
    right: 15,
    padding: 10,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  detailsFavouriteIcon: {
    color: COLORS.cream,
    fontSize: 18,
  },
  detailsFavouriteActive: {
    color: COLORS.amber,
    fontSize: 18,
  },
  detailsContent: {
    paddingHorizontal: 20,
  },
  detailsCategory: {
    color: COLORS.amber,
    fontSize: 12,
    marginBottom: 8,
  },
  detailsName: {
    color: COLORS.cream,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
  },
  detailsMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailsDietBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsDietDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.amber,
    marginRight: 6,
  },
  detailsDietText: {
    color: COLORS.muted,
    fontSize: 10,
  },
  detailsRating: {
    color: COLORS.amber,
    fontSize: 14,
  },
  detailsDivider: {
    height: 1,
    backgroundColor: '#45443F',
    marginVertical: 15,
  },
  detailsSectionTitle: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  detailsDescription: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 15,
  },
  detailsIngredients: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15,
  },
  detailsIngredientChip: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: 7,
    marginBottom: 7,
  },
  detailsIngredientText: {
    color: COLORS.cream,
    fontSize: 11,
  },
  detailsPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsPriceLabel: {
    color: COLORS.muted,
    fontSize: 12,
    marginBottom: 4,
  },
  detailsPrice: {
    color: COLORS.cream,
    fontSize: 18,
    fontWeight: '700',
  },
  detailsFavouriteAction: {
    backgroundColor: COLORS.amber,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  detailsFavouriteActionText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },
  savedContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  savedHeader: {
    marginBottom: 28,
  },
  savedHeading: {
    color: COLORS.cream,
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 18,
  },
  savedList: {
    paddingBottom: 30,
  },
  savedEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  savedEmptyIcon: {
    color: COLORS.amber,
    fontSize: 54,
    marginBottom: 12,
  },
  savedEmptyTitle: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: '700',
  },
  savedEmptyText: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 8,
  },
  menuErrorBox: {
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: COLORS.amber,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 8,
  },
  retryButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 14,
  },
  errorContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  errorText: {
    color: COLORS.amber,
    fontSize: 14,
    marginBottom: 8,
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: 2,
  },
  reviewSummaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  reviewSummaryScoreWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewScoreBig: {
    color: COLORS.cream,
    fontSize: 32,
    fontWeight: '800',
    marginRight: 16,
  },
  reviewSummaryStarsWrap: {
    flex: 1,
  },
  reviewSummaryCount: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  reviewAuthPrompt: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#3D3C38',
  },
  reviewAuthPromptTitle: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  reviewAuthPromptText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 18,
  },
  reviewLoginButton: {
    backgroundColor: COLORS.amber,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 16,
  },
  reviewLoginButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },
  reviewFormContainer: {
    marginBottom: 25,
  },
  alreadyReviewedCard: {
    backgroundColor: '#2A2925',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3D3C38',
    marginBottom: 16,
  },
  alreadyReviewedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  alreadyReviewedTitle: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '700',
  },
  alreadyReviewedSubtext: {
    color: COLORS.muted,
    fontSize: 12,
    marginBottom: 12,
    lineHeight: 17,
  },
  alreadyReviewedActions: {
    flexDirection: 'row',
    gap: 10,
  },
  reviewEditActionBtn: {
    backgroundColor: COLORS.amber,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  reviewEditActionBtnText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },
  reviewDeleteActionBtn: {
    backgroundColor: '#3B2424',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#5C2D2D',
  },
  reviewDeleteActionBtnText: {
    color: '#FF8A8A',
    fontSize: 12,
    fontWeight: '700',
  },
  reviewFormCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#3D3C38',
  },
  reviewFormTitle: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  reviewFormLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  ratingSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  starSelectButton: {
    paddingRight: 6,
    paddingVertical: 4,
  },
  starSelectIcon: {
    fontSize: 26,
  },
  ratingNumberText: {
    color: COLORS.muted,
    fontSize: 12,
    marginLeft: 8,
  },
  reviewTextInput: {
    backgroundColor: '#1E1E1C',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3D3C38',
    color: COLORS.cream,
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
    minHeight: 70,
    marginBottom: 10,
  },
  reviewErrorText: {
    color: '#FF7B7B',
    fontSize: 12,
    marginBottom: 10,
  },
  reviewSuccessText: {
    color: '#7BFF9F',
    fontSize: 12,
    marginBottom: 10,
  },
  formButtonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  formCancelButton: {
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#55544F',
    justifyContent: 'center',
  },
  formCancelButtonText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  formSubmitButton: {
    backgroundColor: COLORS.amber,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 100,
  },
  formSubmitButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  reviewsListSection: {
    marginTop: 8,
  },
  reviewsListTitle: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  reviewsLoadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  reviewsLoadingText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  reviewsErrorWrap: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  reviewsEmptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  reviewsEmptyIcon: {
    color: COLORS.amber,
    fontSize: 24,
    marginBottom: 6,
  },
  reviewsEmptyTitle: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  reviewsEmptyText: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  reviewItemCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#33322E',
  },
  reviewItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  reviewUserWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#353430',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarLetter: {
    color: COLORS.amber,
    fontSize: 14,
    fontWeight: '700',
  },
  reviewNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reviewUserName: {
    color: COLORS.cream,
    fontSize: 13,
    fontWeight: '700',
  },
  youInlineBadge: {
    backgroundColor: '#3D382B',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  youInlineBadgeText: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: '700',
  },
  youBadge: {
    backgroundColor: '#3D382B',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  youBadgeText: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: '700',
  },
  reviewDate: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 2,
  },
  reviewText: {
    color: '#D8D4CC',
    fontSize: 13,
    lineHeight: 18,
  },
  reviewCardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#353430',
  },
  reviewCardEditBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#33322E',
  },
  reviewCardEditBtnText: {
    color: COLORS.cream,
    fontSize: 11,
    fontWeight: '600',
  },
  reviewCardDeleteBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#3B2424',
  },
  reviewCardDeleteBtnText: {
    color: '#FF8A8A',
    fontSize: 11,
    fontWeight: '600',
  },
});
