require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const server = require("./server");
const db = require("./db");

const port = process.env.PORT || 3000;

db.ensureSchema()
  .then(() => {
    server.listen(port, () => {
      console.log(`Server is listening on http://localhost:${port}`);
    });
  })
  .catch((e) => {
    console.error(`Failed to start server:`, e);
    process.exit(1);
  });
