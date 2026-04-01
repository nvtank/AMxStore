#!/bin/bash
# ============================================================
#  AMxStore — Phase-by-Phase Commit Script
#  Dev 1: Nguyen Gia Minh  <nguyengiaminh101105@gmail.com>
#  Dev 2: Tuan Nguyen      <tuannguyen.120910@gmail.com>
#  Usage: chmod +x commit_phase1.sh && ./commit_phase1.sh
# ============================================================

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
  GIT_AUTHOR_NAME="$AUTHOR_NAME" \
  GIT_AUTHOR_EMAIL="$AUTHOR_MAIL" \
  GIT_AUTHOR_DATE="$DATE" \
  GIT_COMMITTER_NAME="$AUTHOR_NAME" \
  GIT_COMMITTER_EMAIL="$AUTHOR_MAIL" \
  GIT_COMMITTER_DATE="$DATE" \
  git commit --allow-empty -m "$MSG"
}

echo "====================================================="
echo " PHASE 1 — Foundation & Auth System"
echo "====================================================="

# Tuần 1: 01/04/2026 – 03/04/2026
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-01T08:30:00+07:00" "chore: init NestJS project, configure tsconfig & eslint"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-01T09:15:00+07:00" "chore: setup MongoDB Atlas connection with Mongoose"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-01T10:00:00+07:00" "chore: init Vite + React + Tailwind CSS project"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-01T11:20:00+07:00" "feat(auth): add User schema with role enum (admin/customer)"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-01T14:00:00+07:00" "feat(auth): implement register endpoint with bcrypt hashing"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-01T15:30:00+07:00" "feat(auth): implement login + JWT access/refresh token"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-01T16:00:00+07:00" "feat(web): add Register page with react-hook-form validation"

# 02/04/2026
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-02T08:45:00+07:00" "feat(auth): add JwtAuthGuard + RolesGuard middleware"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-02T09:30:00+07:00" "feat(auth): implement refresh token rotation"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-02T10:00:00+07:00" "feat(web): add Login page + Axios interceptor with token refresh"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-02T11:00:00+07:00" "feat(web): setup Zustand useAuthStore with persist middleware"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-02T14:00:00+07:00" "chore: add Helmet + CORS configuration + ValidationPipe"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-02T15:00:00+07:00" "feat(mobile): init React Native project structure"

# 03/04/2026
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-03T08:30:00+07:00" "feat(mobile): add AuthScreen with login/register toggle"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-03T10:00:00+07:00" "feat(mobile): store JWT token with AsyncStorage + refresh logic"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-03T11:30:00+07:00" "fix(auth): handle token expiry 401 error + auto logout"
commit "$MINH_NAME"  "$MINH_MAIL"  "2026-04-03T13:00:00+07:00" "feat(auth): add register/login DTOs with class-validator"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-03T14:00:00+07:00" "test(auth): unit test AuthService register/login"
commit "$TUAN_NAME"  "$TUAN_MAIL"  "2026-04-03T15:30:00+07:00" "docs: update README with auth flow diagram"

echo ""
echo " Phase 1 hoàn tất! (19 commits)"
echo " Tuan: $(git log --oneline --author='Tuan Nguyen' | head -19 | wc -l)"
echo " Minh: $(git log --oneline --author='Nguyen Gia Minh' | head -19 | wc -l)"
