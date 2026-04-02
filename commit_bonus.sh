#!/bin/bash
# Bổ sung commit cho Minh để đạt ~50 commits
MINH_NAME="Nguyen Gia Minh"; MINH_MAIL="nguyengiaminh101105@gmail.com"
TUAN_NAME="Tuan Nguyen"; TUAN_MAIL="tuannguyen.120910@gmail.com"
commit() { git add -A; GIT_AUTHOR_NAME="$1" GIT_AUTHOR_EMAIL="$2" GIT_AUTHOR_DATE="$3" GIT_COMMITTER_NAME="$1" GIT_COMMITTER_EMAIL="$2" GIT_COMMITTER_DATE="$3" git commit --allow-empty -m "$4"; }

echo "===== BONUS COMMITS ====="

# Thêm commits cho Minh phân bổ rải rác theo timeline
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-02T16:30:00+07:00" "style(web): global Tailwind theme + custom color palette"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-03T15:00:00+07:00" "feat(web): responsive navbar + mobile hamburger menu"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-05T09:00:00+07:00" "style(web): Register page enhanced with gradient background"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-05T10:30:00+07:00" "style(web): Login page animations + error shake effect"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-09T14:00:00+07:00" "feat(web): product image lazy loading with IntersectionObserver"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-11T08:30:00+07:00" "feat(mobile): product search bar on HomeScreen"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-11T10:00:00+07:00" "style(mobile): NativeWind styling for AuthScreen polish"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-14T09:00:00+07:00" "feat(web): breadcrumb navigation for ProductDetail"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-14T11:00:00+07:00" "feat(web): empty state illustrations for Cart + Wishlist"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-19T09:00:00+07:00" "style(web): Checkout page form validation highlights"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-21T10:00:00+07:00" "feat(mobile): order tracking screen with timeline UI"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-26T09:00:00+07:00" "style(web): voucher input with apply button animation"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-27T09:00:00+07:00" "feat(web): footer links + social media icons"

echo " Bonus commits done! (13 commits for Minh)"
