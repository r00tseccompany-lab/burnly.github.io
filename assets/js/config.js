// Site settings – the only file you need to edit when the app goes live.
window.BURNLY_CONFIG = {
  // Google Play listing. The address follows from the app's applicationId
  // (android/app/build.gradle.kts: r00tSec_company.burnly), so it should
  // already be right; it only starts working once the app is published.
  playStoreUrl: 'https://play.google.com/store/apps/details?id=r00tSec_company.burnly',

  // false: buttons say "Coming soon to Google Play" and do not link out.
  // true:  buttons say "Get it on Google Play" and open playStoreUrl.
  playPublished: false,

  // Where the review list is read from (relative to the page).
  reviewsUrl: 'data/reviews.json',
};
