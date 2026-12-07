const fs = require('fs');
const path = require('path');

try {
  // 1. Patch mongodb/lib/bson.js to re-export ByteUtils if missing
  const bsonPath = path.join(__dirname, '..', 'node_modules', 'mongodb', 'lib', 'bson.js');
  if (fs.existsSync(bsonPath)) {
    let content = fs.readFileSync(bsonPath, 'utf8');
    if (!content.includes('exports, "ByteUtils"')) {
      content = content.replace(
        'Object.defineProperty(exports, "UUID", { enumerable: true, get: function () { return bson_2.UUID; } });',
        'Object.defineProperty(exports, "UUID", { enumerable: true, get: function () { return bson_2.UUID; } });\nObject.defineProperty(exports, "ByteUtils", { enumerable: true, get: function () { return bson_2.ByteUtils; } });'
      );
      fs.writeFileSync(bsonPath, content, 'utf8');
      console.log('[patch-mongodb] Patched mongodb/lib/bson.js with ByteUtils export.');
    }
  }

  // 2. Patch mongodb/lib/mongo_client.js to handle makeClientMetadata promise correctly
  const clientPath = path.join(__dirname, '..', 'node_modules', 'mongodb', 'lib', 'mongo_client.js');
  if (fs.existsSync(clientPath)) {
    let content = fs.readFileSync(clientPath, 'utf8');
    const target = 'this.options.metadata = (0, client_metadata_1.makeClientMetadata)(this.driverInfoList, this.options)';
    if (content.includes(target)) {
      content = content.replace(
        target,
        'this.options.metadata = Promise.resolve((0, client_metadata_1.makeClientMetadata)(this.driverInfoList, this.options))'
      );
      fs.writeFileSync(clientPath, content, 'utf8');
      console.log('[patch-mongodb] Patched mongodb/lib/mongo_client.js with Promise.resolve.');
    }
  }
} catch (err) {
  console.warn('[patch-mongodb] Note: could not apply mongodb patch:', err.message);
}
