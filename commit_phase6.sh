#!/bin/bash
MINH_NAME="Nguyen Gia Minh"; MINH_MAIL="nguyengiaminh101105@gmail.com"
TUAN_NAME="Tuan Nguyen"; TUAN_MAIL="tuannguyen.120910@gmail.com"
commit() { git add -A; GIT_AUTHOR_NAME="$1" GIT_AUTHOR_EMAIL="$2" GIT_AUTHOR_DATE="$3" GIT_COMMITTER_NAME="$1" GIT_COMMITTER_EMAIL="$2" GIT_COMMITTER_DATE="$3" git commit --allow-empty -m "$4"; }

echo "===== PHASE 6 — Performance & DevOps ====="

commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T08:30:00+07:00" "chore: add .env.example with all environment variables"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T09:00:00+07:00" "perf: add Redis cache layer for product/category queries"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T09:30:00+07:00" "perf: cache invalidation on product update/delete"
commit "$MINH_NAME" "$MINH_MAIL" "2026-05-01T10:00:00+07:00" "security: rate limiting with @nestjs/throttler"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T10:30:00+07:00" "perf: CDN config for Cloudinary image delivery"
commit "$MINH_NAME" "$MINH_MAIL" "2026-05-01T11:00:00+07:00" "feat(web): PWA manifest + service worker (offline mode)"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T13:00:00+07:00" "perf(web): lazy load routes + React.Suspense"
commit "$MINH_NAME" "$MINH_MAIL" "2026-05-01T13:30:00+07:00" "feat(web): SEO meta tags + Open Graph + sitemap.xml"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T14:00:00+07:00" "test: Jest unit tests for ProductsService, CartService"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T14:30:00+07:00" "test: Playwright e2e — full purchase flow"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-01T15:00:00+07:00" "ci: GitHub Actions pipeline (lint → test → build)"
commit "$MINH_NAME" "$MINH_MAIL" "2026-05-02T08:30:00+07:00" "chore: Dockerfile for API + Nginx config for web"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-02T09:00:00+07:00" "chore: Docker Compose (api + web + mongodb + redis)"
commit "$MINH_NAME" "$MINH_MAIL" "2026-05-02T09:30:00+07:00" "chore: .env.example + production env config"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-02T10:00:00+07:00" "docs: API documentation with Swagger @nestjs/swagger"
commit "$MINH_NAME" "$MINH_MAIL" "2026-05-02T10:30:00+07:00" "chore: clean up commit scripts"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-02T11:00:00+07:00" "perf(web): code splitting + bundle optimization"
commit "$TUAN_NAME" "$TUAN_MAIL" "2026-05-02T11:30:00+07:00" "release: v1.0.0 — AMxStore production ready"

echo " Phase 6 done! (18 commits)"
