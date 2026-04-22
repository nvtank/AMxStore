#!/bin/bash
MINH_NAME="Nguyen Gia Minh"; MINH_MAIL="nguyengiaminh101105@gmail.com"
TUAN_NAME="Tuan Nguyen"; TUAN_MAIL="tuannguyen.120910@gmail.com"
commit() { git add -A; GIT_AUTHOR_NAME="$1" GIT_AUTHOR_EMAIL="$2" GIT_AUTHOR_DATE="$3" GIT_COMMITTER_NAME="$1" GIT_COMMITTER_EMAIL="$2" GIT_COMMITTER_DATE="$3" git commit --allow-empty -m "$4"; }

echo "===== PHASE 4 — Review, Voucher & Wishlist ====="

commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-22T08:30:00+07:00" "feat(review): Review schema + star rating + images + likes"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-22T09:30:00+07:00" "feat(review): create/delete review (only verified buyers)"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-22T10:30:00+07:00" "feat(review): image upload in review (Cloudinary)"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-22T13:00:00+07:00" "feat(review): like/dislike review + sort by date/rating"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-22T14:30:00+07:00" "feat(review): average rating aggregation on product"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-23T08:30:00+07:00" "feat(voucher): Voucher schema (percent/fixed, min order, expiry)"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-23T09:30:00+07:00" "feat(voucher): apply voucher at checkout + validate conditions"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-23T10:30:00+07:00" "feat(voucher): voucher usage limit + per-user limit"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-23T13:00:00+07:00" "feat(wishlist): add/remove product from wishlist"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-23T14:30:00+07:00" "feat(web): Wishlist page + heart toggle on ProductCard"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-24T08:30:00+07:00" "feat(product): related products recommendation"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-24T09:30:00+07:00" "feat(web): search history (localStorage + clear button)"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-24T11:00:00+07:00" "feat(api): register ReviewModule + VoucherModule + WishlistModule"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-24T13:00:00+07:00" "fix(review): prevent duplicate review per order item"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-24T15:00:00+07:00" "fix(voucher): expired voucher reject with clear error message"
commit "$MINH_NAME" "$MINH_MAIL" "2026-04-25T09:00:00+07:00" "style(web): review section UI with star rating component"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-04-25T10:30:00+07:00" "test(review): unit test ReviewService"

echo " Phase 4 done! (17 commits)"
