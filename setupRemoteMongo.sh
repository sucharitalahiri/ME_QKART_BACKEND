# Setup file template to upload data to MongoDB Atlas
mongoimport --uri "YOUR_ATLAS_CONNECTION_STRING" --drop --collection users --file data/export_qkart_users.json
mongoimport --uri "YOUR_ATLAS_CONNECTION_STRING" --drop --collection products --file data/export_qkart_products.json
