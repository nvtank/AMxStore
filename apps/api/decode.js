const jwt = require('jsonwebtoken');
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFkbWluQGFteHN0b3JlLmNvbSIsInN1YiI6IjY5ZmEwNzcwMTVhNzEwNGYxZGMzNTY4MyIsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc3Nzk5MzgzNCwiZXhwIjoxNzc3OTk0NzM0fQ.IegM5wIqEyICaIPtk_tjF8TiJDIISgaEOym7FkWjjv0";

try {
  jwt.verify(token, 'secret');
  console.log("Verified with 'secret'");
} catch(e) {
  console.log("Failed with 'secret':", e.message);
}

try {
  jwt.verify(token, '7uPzJ6dFJfVJAiHn2IV2/1PvIQfhuOCk+liuzKypN5ySOvIVNVvz52zDRhq4pQxy5KvZEOMXL+TZe8PQ4kVcNA==');
  console.log("Verified with real secret");
} catch(e) {
  console.log("Failed with real secret:", e.message);
}
