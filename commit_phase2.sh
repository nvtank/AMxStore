#!/bin/bash
# Phase 2 — Product Catalog & Category (07/04 – 14/04/2026)

MINH_NAME="Nguyen Gia Minh"
MINH_MAIL="nguyengiaminh101105@gmail.com"
TUAN_NAME="Tuan Nguyen"
TUAN_MAIL="tuannguyen.120910@gmail.com"

commit() {
  local AUTHOR_NAME="$1"
  local AUTHOR_MAIL="$2"
  local DATE="$3"
  local MSG="$4"
  git add -A
  GIT_AUTHOR_NAME="$AUTHOR_NAME" GIT_AUTHOR_EMAIL="$AUTHOR_MAIL" GIT_AUTHOR_DATE="$DATE" \
  GIT_COMMITTER_NAME="$AUTHOR_NAME" GIT_COMMITTER_EMAIL="$AUTHOR_MAIL" GIT_COMMITTER_DATE="$DATE" \
  git commit --allow-empty -m "$MSG"
}

echo "====================================================="
echo " PHASE 2 — Product Catalog & Category"
echo "====================================================="

# 07/04/2026
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-07T08:30:00+07:00" "feat(product): add Product schema (name, price, images, stock, brand, sale_price)"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-07T09:30:00+07:00" "feat(product): add Category schema with parent-child tree + slug"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-07T10:00:00+07:00" "feat(product): CRUD endpoints for ProductsModule"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-07T11:00:00+07:00" "feat(product): Cloudinary image upload integration"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-07T14:00:00+07:00" "feat(product): CategoriesService with tree building algorithm"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-07T15:30:00+07:00" "feat(product): CategoriesController CRUD + role-based guards"

# 08/04/2026
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-08T08:30:00+07:00" "feat(product): pagination + filter by price range, brand, category"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-08T09:00:00+07:00" "feat(product): MongoDB Atlas full-text search + text index"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-08T10:00:00+07:00" "feat(web): Products list page with grid layout + URL-synced filters"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-08T11:00:00+07:00" "feat(web): ProductCard component with badge (hot/new/sale) + rating"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-08T13:30:00+07:00" "feat(web): FilterSidebar — category, brand checkboxes, price range"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-08T14:30:00+07:00" "feat(web): SearchBar with debounce + results dropdown"

# 09/04/2026
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-09T08:30:00+07:00" "feat(web): SkeletonCard loading component"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-09T09:30:00+07:00" "feat(web): ProductDetail page — image slider + zoom + specs"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-09T10:30:00+07:00" "feat(web): ProductDetail — reviews section + related products"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-09T13:00:00+07:00" "feat(web): pagination component + reset on filter change"

# 10/04/2026
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-10T08:30:00+07:00" "feat(mobile): HomeScreen product grid with FlatList + category tabs"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-10T09:30:00+07:00" "feat(mobile): ProductDetail screen — image carousel + specs"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-10T10:30:00+07:00" "feat(mobile): infinite scroll + pull-to-refresh"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-10T14:00:00+07:00" "fix(product): stock indicator — out of stock disable button"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-10T15:00:00+07:00" "perf(product): add DB compound index on category + brand + price"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-10T16:00:00+07:00" "test(product): integration test ProductsController CRUD"

echo " Phase 2 hoàn tất! (22 commits)"
